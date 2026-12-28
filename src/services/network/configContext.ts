import type { ConfigStatement } from './configParser.ts';

/** What the rest of the config says, for lines that are only a problem in some settings. */
export interface Context {
  /** Ports that face the internet, as far as the config shows. */
  wanPorts: Set<string>;
  /** Admin ports whose service is off or limited to some addresses. */
  guardedPorts: Set<number>;
  /** "*filter INPUT" when that chain ends by refusing everything else. */
  closedChains: Set<string>;
  isDnsClosed: boolean;
}

export const isDisabled = (text: string) => /\bdisabled=yes\b/.test(text);
export const getValue = (text: string, name: string) =>
  text.match(new RegExp(`(?:^|\\s)${name}=("[^"]*"|\\S+)`))?.[1].replace(/^"|"$/g, '');

export const SERVICE_PORTS: Record<string, number> = { ssh: 22, telnet: 23, www: 80, 'www-ssl': 443, winbox: 8291, api: 8728, 'api-ssl': 8729 };
const namesService = (text: string, name: string) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(text);

/** Matches a service that `/ip service` turns on. */
export const enablesService = (name: string) => ({ scope, text }: ConfigStatement) =>
  scope === 'ip service' && namesService(text, name) && (text.startsWith('enable') || /\bdisabled=no\b/.test(text));

/** A rule without an action accepts, because that is what RouterOS falls back to. */
export const isInputAccept = ({ scope, text }: ConfigStatement) =>
  scope === 'ip firewall filter' &&
  getValue(text, 'chain') === 'input' &&
  (getValue(text, 'action') ?? (text.startsWith('add') ? 'accept' : '')) === 'accept' &&
  !isDisabled(text);

const getConditions = (text: string) =>
  Array.from(text.matchAll(/(?:^|\s)([\w-]+)=/g), ([, name]) => name).filter(
    (name) => !/^(chain|action|disabled|log|log-prefix|reject-with|place-before)$/.test(name)
  );

export const coversPort = (ports: string | undefined, port: number) =>
  ports === undefined ||
  ports.split(',').some((part) => {
    const [from, to = from] = part.split('-').map(Number);
    return port >= from && port <= to;
  });

/** Whether a stranger's first packet fits every condition of a rule, apart from its port and protocol. */
export function fitsInternet(text: string, wanPorts: Set<string>): boolean {
  return getConditions(text).every((name) => {
    const value = getValue(text, name) ?? '';
    switch (name) {
      case 'dst-port':
      case 'protocol':
        return true;
      case 'in-interface':
        return value.startsWith('!') ? !wanPorts.has(value.slice(1)) : wanPorts.has(value);
      case 'in-interface-list':
        return value === 'WAN' || value === '!LAN';
      case 'src-address':
        return value === '0.0.0.0/0';
      case 'connection-state':
        return value.split(',').includes('new');
      default:
        return false;
    }
  });
}

/** Rules that refuse strangers who ask the router itself for DNS, which travels over UDP port 53. */
const isDnsDrop = ({ scope, text }: ConfigStatement, wanPorts: Set<string>) =>
  scope === 'ip firewall filter' &&
  getValue(text, 'chain') === 'input' &&
  /^(drop|reject|tarpit)$/.test(getValue(text, 'action') ?? '') &&
  !isDisabled(text) &&
  ['udp', '17', undefined].includes(getValue(text, 'protocol')) &&
  coversPort(getValue(text, 'dst-port'), 53) &&
  // The rule may be the only place that names the internet port, so it is believed when nothing else does.
  fitsInternet(text, wanPorts.size > 0 ? wanPorts : new Set([getValue(text, 'in-interface') ?? '']));

function findWanPorts(statements: ConfigStatement[]): Set<string> {
  const names = statements.flatMap(({ scope, text }) => {
    if (isDisabled(text)) return [];
    if (scope === 'ip dhcp-client') return [getValue(text, 'interface')];
    if (/^interface [\w-]+-client$/.test(scope)) return [getValue(text, 'name')];
    if (scope === 'interface list member' && getValue(text, 'list') === 'WAN') return [getValue(text, 'interface')];
    if (scope === 'ip firewall nat' && /\baction=(masquerade|src-nat)\b/.test(text)) return [getValue(text, 'out-interface')];
    return [];
  });
  return new Set(names.filter((name): name is string => name !== undefined));
}

export function readContext(statements: ConfigStatement[]): Context {
  const wanPorts = findWanPorts(statements);
  const guarded = statements.filter(({ scope, text }) => {
    if (scope !== 'ip service') return false;
    const from = getValue(text, 'address');
    return text.startsWith('disable') || isDisabled(text) || (from !== undefined && from !== '' && !from.includes('0.0.0.0/0'));
  });
  return {
    wanPorts,
    guardedPorts: new Set(
      Object.entries(SERVICE_PORTS)
        .filter(([name]) => guarded.some(({ text }) => namesService(text, name)))
        .map(([, port]) => port)
    ),
    closedChains: new Set(
      statements.flatMap(({ scope, text }) => {
        const chain = text.match(/^(?:ip6?tables )?-A (INPUT|FORWARD) -j (?:DROP|REJECT)\b/)?.[1];
        return chain ? [`${scope} ${chain}`] : [];
      })
    ),
    isDnsClosed: statements.some((item) => isDnsDrop(item, wanPorts)),
  };
}
