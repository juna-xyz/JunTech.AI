import { parseConfig, type ConfigStatement, type ConfigVendor } from './configParser.ts';
import { redactConfig } from './configRedaction.ts';
import { describeSubnet, parseCidr, parseIpv4, rangesOverlap } from './subnetCalculator.ts';

export type Severity = 'high' | 'medium' | 'low';

export type RuleId =
  | 'plain-secret'
  | 'weak-hash'
  | 'snmp-default'
  | 'telnet'
  | 'http-admin'
  | 'dns-open'
  | 'management-open'
  | 'default-accept'
  | 'permit-any'
  | 'overlap'
  | 'nat-missing'
  | 'ssh-weak'
  | 'interface-down';

export interface ConfigFinding {
  id: RuleId;
  severity: Severity;
  /** 1-based lines with their secrets hidden. Empty when the problem is something missing. */
  evidence: Array<{ line: number; text: string }>;
}

export interface ConfigReport {
  vendor: ConfigVendor;
  findings: ConfigFinding[];
  lineCount: number;
}

type Match = (statement: ConfigStatement) => boolean;

const SEVERITY_ORDER: Severity[] = ['high', 'medium', 'low'];
const MAX_EVIDENCE = 5;

const isNegated = (text: string) => /^(no|undo)\s/.test(text);
const isDisabled = (text: string) => /\bdisabled=yes\b/.test(text);
const getValue = (text: string, name: string) => text.match(new RegExp(`(?:^|\\s)${name}=("[^"]*"|\\S+)`))?.[1];
/** The interface list that RouterOS uses for the internet side in its default setup. */
const FROM_INTERNET = /\bin-interface-list="?WAN\b"?/;

/** Matches a service that `/ip service` turns on. */
const enablesService = (name: string): Match => ({ scope, text }) =>
  scope === 'ip service' &&
  new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(text) &&
  (text.startsWith('enable') || /\bdisabled=no\b/.test(text));

const isInputAccept = ({ scope, text }: ConfigStatement) =>
  scope === 'ip firewall filter' && getValue(text, 'chain') === 'input' && getValue(text, 'action') === 'accept';
/** A closing rule that keeps strangers away from the router itself. */
const isInputDrop = ({ scope, text }: ConfigStatement) =>
  scope === 'ip firewall filter' &&
  getValue(text, 'chain') === 'input' &&
  /^(drop|reject)$/.test(getValue(text, 'action') ?? '') &&
  !isDisabled(text) &&
  !/\b(connection-state|src-address|src-address-list|dst-port|protocol)=/.test(text);
const hasSourceLimit = (text: string) =>
  !FROM_INTERNET.test(text) &&
  /\b(src-address|src-address-list|in-interface|in-interface-list|connection-state|connection-nat-state)=/.test(text);

const LINE_RULES: Array<{ id: RuleId; severity: Severity; match: Match }> = [
  {
    id: 'plain-secret',
    severity: 'high',
    match: ({ scope, text }) =>
      /^enable password (level \d+ )?(0 )?(?!\d )\S/.test(text) ||
      /^username \S+ .*\bpassword (0 )?(?!\d )\S/.test(text) ||
      /^username \S+ .*\bsecret 0 \S/.test(text) ||
      (scope.startsWith('line ') && /^password (0 )?(?!\d )\S/.test(text)) ||
      /(?:^|\s)[\w-]*(password|secret|pre-shared-key|passphrase|psk)\s*=\s*(?!"")\S/i.test(text),
  },
  {
    id: 'weak-hash',
    severity: 'high',
    match: ({ text }) => !isNegated(text) && /\b(password|key|key-string) 7 \S/.test(text),
  },
  {
    id: 'snmp-default',
    severity: 'high',
    match: ({ scope, text }) =>
      /^(snmp-server community|r[ow]community6?) (public|private)(\s|$)/i.test(text) ||
      (scope === 'snmp community' && /^"?(public|private)"?$/.test(getValue(text, 'name') ?? '') && !isDisabled(text)),
  },
  {
    id: 'telnet',
    severity: 'high',
    match: (statement) =>
      /^transport input .*\b(telnet|all)\b/.test(statement.text) ||
      enablesService('telnet')(statement) ||
      /--dports? (?:[\d:]+,)*23(?![\d:]).*-j ACCEPT/.test(statement.text) ||
      /^ufw allow (23|telnet)\b/.test(statement.text),
  },
  {
    id: 'http-admin',
    severity: 'medium',
    match: (statement) => /^ip http server\b/.test(statement.text) || enablesService('www')(statement),
  },
  {
    id: 'dns-open',
    severity: 'medium',
    match: ({ scope, text }) => scope === 'ip dns' && /\ballow-remote-requests=yes\b/.test(text),
  },
  {
    id: 'management-open',
    severity: 'high',
    match: (statement) =>
      (isInputAccept(statement) &&
        !isDisabled(statement.text) &&
        !hasSourceLimit(statement.text) &&
        /\bdst-port="?[\d,-]*\b(22|23|80|443|8291|8728|8729)\b/.test(statement.text)) ||
      (statement.scope === 'ip service' && !isDisabled(statement.text) && /\baddress="?0\.0\.0\.0\/0/.test(statement.text)),
  },
  {
    id: 'default-accept',
    severity: 'high',
    match: ({ text }) =>
      /^iptables .*-P (INPUT|FORWARD) ACCEPT/.test(text) ||
      /^:(INPUT|FORWARD) ACCEPT/.test(text) ||
      /^ufw (disable|default allow incoming)/.test(text),
  },
  {
    id: 'permit-any',
    severity: 'medium',
    match: (statement) =>
      /^(access-list \S+ )?(\d+ )?permit (ip )?any( any)?\s*(log)?$/.test(statement.text) ||
      (isInputAccept(statement) &&
        !isDisabled(statement.text) &&
        !/\s(?!(?:chain|action|disabled|log|log-prefix)=)[\w-]+=/.test(statement.text.replace(FROM_INTERNET, ''))),
  },
  {
    id: 'ssh-weak',
    severity: 'medium',
    match: ({ text }) =>
      /^ip ssh version 1\b/.test(text) || /^(PermitRootLogin|PasswordAuthentication) yes\b/i.test(text),
  },
];

interface InterfaceAddress {
  statement: ConfigStatement;
  ip: number;
  prefix: number;
  owner: string;
}

const maskToPrefix = (mask: string) => {
  const value = parseIpv4(mask);
  if (value === null) return null;
  const bits = value.toString(2).padStart(32, '0');
  return /^1*0*$/.test(bits) ? bits.replace(/0/g, '').length : null;
};

function findAddresses(statements: ConfigStatement[]): InterfaceAddress[] {
  return statements.flatMap((statement) => {
    const { scope, text } = statement;
    if (scope === 'ip address' && text.startsWith('add') && !isDisabled(text)) {
      const parsed = parseCidr(getValue(text, 'address') ?? '');
      return parsed ? [{ statement, ...parsed, owner: getValue(text, 'interface') ?? '' }] : [];
    }
    const cisco = text.match(/^ip address (\S+) (\S+)( secondary)?$/);
    if (cisco && scope.startsWith('interface')) {
      const [ip, prefix] = [parseIpv4(cisco[1]), maskToPrefix(cisco[2])];
      return ip === null || prefix === null ? [] : [{ statement, ip, prefix, owner: scope }];
    }
    const linux = text.match(/^ip addr(?:ess)? add (\S+) dev (\S+)/);
    const parsed = linux && parseCidr(linux[1]);
    return linux && parsed ? [{ statement, ...parsed, owner: linux[2] }] : [];
  });
}

/** Two interfaces in one subnet. Two addresses on the same interface are allowed. */
function findOverlaps(addresses: InterfaceAddress[]): ConfigStatement[] {
  const clashing = addresses.filter((item) =>
    addresses.some((other) => other.owner !== item.owner && rangesOverlap(item, other))
  );
  return clashing.map(({ statement }) => statement);
}

function isMissingNat(statements: ConfigStatement[], addresses: InterfaceAddress[]): boolean {
  const hasPrivateLan = addresses.some(({ ip }) => describeSubnet(ip, 32).scope === 'private');
  const hasInternet = statements.some(
    ({ scope, text }) =>
      /^ip route 0\.0\.0\.0 0\.0\.0\.0 /.test(text) ||
      (scope === 'ip dhcp-client' && text.startsWith('add') && !isDisabled(text)) ||
      (scope === 'ip route' && text.startsWith('add') && !isDisabled(text) && ['0.0.0.0/0', undefined].includes(getValue(text, 'dst-address')))
  );
  const hasNat = statements.some(
    ({ scope, text }) =>
      /^ip nat inside source\b/.test(text) ||
      (scope === 'ip firewall nat' && /\baction=(masquerade|src-nat)\b/.test(text) && !isDisabled(text))
  );
  return hasPrivateLan && hasInternet && !hasNat;
}

export function reviewConfig(config: string): ConfigReport {
  const { vendor, statements } = parseConfig(config);
  const shownLines = redactConfig(config).text.split('\n');
  const addresses = findAddresses(statements);
  const toFinding = (id: RuleId, severity: Severity, matches: ConfigStatement[]): ConfigFinding => ({
    id,
    severity,
    evidence: matches.slice(0, MAX_EVIDENCE).map(({ line }) => ({ line, text: (shownLines[line - 1] ?? '').replace(/\\$/, '').trim() })),
  });

  const addressed = new Set(addresses.map(({ owner }) => owner));
  const downInterfaces = statements.filter(
    ({ scope, text }) => scope.startsWith('interface ') && addressed.has(scope) && text === 'shutdown'
  );

  const hasClosedInput = statements.some(isInputDrop);
  const findings = [
    ...LINE_RULES.filter(({ id }) => id !== 'dns-open' || !hasClosedInput).map(({ id, severity, match }) =>
      toFinding(id, severity, statements.filter((item) => !isNegated(item.text) && match(item)))
    ),
    toFinding('overlap', 'high', findOverlaps(addresses)),
    toFinding('interface-down', 'low', downInterfaces),
  ].filter(({ evidence }) => evidence.length > 0);
  if (isMissingNat(statements, addresses)) findings.push({ id: 'nat-missing', severity: 'medium', evidence: [] });

  return {
    vendor,
    lineCount: statements.length,
    findings: findings.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)),
  };
}
