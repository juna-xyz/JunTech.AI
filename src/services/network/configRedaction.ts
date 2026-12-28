import { describeSubnet, parseIpv4 } from './subnetCalculator.ts';

export const HIDDEN = '***';

// RouterOS exports may break a line right after "password=" or inside the value, so a value can span lines.
const WRAP = String.raw`\\\r?\n[ \t]*`;
/** A quoted value, a value quoted inside a script (\"...\"), or everything up to the next space. */
const VALUE = String.raw`(?:${WRAP})?(\\"(?:[^"\\\r\n]|\\\r?\n|\\[^"\r\n])*(?:\\")?|"(?:\\\r?\n|\\.|[^"\\\r\n])*"?|(?:${WRAP}|\S)+)`;
const NAME = String.raw`(?<![\w-])(?![\w-]*public)(?:[\w-]*(?:password|passwd|passphrase|secret|psk|token|community|key|sandi)s?|(?:[\w-]*[-_])?(?:pass|pwd|pin|cak|ckn))[-_]?\d*["']?`;
// The factory names are no secret, and hiding them would hide the problem.
const NOT_FACTORY_NAME = String.raw`(?!"?(?:public|private)"?(?:\s|$))`;

// Compact JSON has no spaces, so a value that is already hidden must not swallow the names after it.
const NOT_HIDDEN_YET = String.raw`(?!\*{3}[,;}\]])`;
const ASSIGNMENT = new RegExp(String.raw`(${NAME}[ \t]*[=:][ \t]*)${NOT_FACTORY_NAME}${NOT_HIDDEN_YET}${VALUE}`, 'gim');
/** Plain config files allow spaces in an unquoted value, so the rest of such a line belongs to it. */
const ASSIGNMENT_REST = new RegExp(
  String.raw`^([ \t]*(?:- )?["']?${NAME}[ \t]*[=:][ \t]*\*{3})(?![^\r\n]*[ \t][\w-]+=)[ \t]+(?!\\?[ \t]*\r?$)[^\r\n]+`,
  'gim'
);
const SNMP_MENU = /^[ \t]*\/snmp[ \t/]+community\b[^]*?(?=^[ \t]*\/|$(?![^]))/gm;
const COMMUNITY_NAME = new RegExp(String.raw`(\bname=)${NOT_FACTORY_NAME}${VALUE}`, 'gim');
/** FortiOS keeps the community name in a "set name" line of its own block. */
const FORTI_SNMP_BLOCK = /^[ \t]*config system snmp community\b[^]*?(?=^end\b|$(?![^]))/gm;
const FORTI_COMMUNITY = new RegExp(String.raw`(^[ \t]*set name )${NOT_FACTORY_NAME}${VALUE}`, 'gim');
const KEY_BLOCK = /-----BEGIN [^-\n]+-----[\s\S]*?(?:-----END [^-\n]+-----|$(?![\s\S]))/g;

/** Secrets that sit in a place of their own. The first group stays, and the second is hidden. */
const PLACED_SECRETS = [
  // <password>, OpenVPN's inline <auth-user-pass>, and pfSense's <prv>, also over several lines.
  /(<([\w-]*(?:password|passwd|passphrase|secret|psk|token|key|hash|community|bindpw|user-pass)|prv|tls|tls-crypt-v2|pkcs12)>)([^]*?)(?=<\/\2>)/gi,
  // Hashes such as $6$salt$hash, tokens with a known prefix, and Telegram bot tokens.
  /()(\$(?:\d{1,2}|2[abxy]|y|apr1|sha1|scrypt|argon2\w*)\$[^\s"',;:]+)/gi,
  /()(\b(?:AKIA|ASIA|AIza|gh[pousr]_|github_pat_|glpat-|xox[abprs]-|sk-|eyJ)[\w.-]{10,})/g,
  /(\bbot)(\d{6,}:[\w-]+)/gi,
  /(\b(?:Bearer|Authorization:[ \t]*Basic)[ \t]+)([^\s"'\\]+)/gi,
  // Command line tools
  /(\bcurl\b[^\r\n]*?[ \t](?:-u|--user)[ \t]*["']?[^\s:]+:)([^\s"']+)/gi,
  /(\bsshpass[ \t]+-p[ \t]*)(\S+)/gi,
  /(\bmysql\w*\b[^\r\n]*?[ \t]-p)([^\s-]\S*)/gi,
  /(\blogin=[^\s:]+:)(\S+)/gi,
  // RouterOS: script variables, container variables, ZeroTier, and "/user set admin password X"
  new RegExp(String.raw`(:(?:global|local|set)[ \t]+["']?[\w-]*(?:pass|pwd|token|secret|key|psk)[\w-]*["']?[ \t]+)${VALUE}`, 'gi'),
  new RegExp(String.raw`(\bkey=\S+[ \t]+(?:name=\S+[ \t]+)?value=)${VALUE}`, 'gi'),
  /(\bidentity="?[\da-f]+:0:)([^\s"]+)/gi,
  /(^[ \t]*\/user[ \t]+set[ \t]+\S+[ \t]+password[ \t]+)(\S+)/gim,
  // YAML: a value on the lines below its name, and the netplan names "private" and "shared"
  new RegExp(String.raw`(${NAME}[ \t]*:[ \t]*(?:[|>][+-]?)?)([ \t]*\r?\n(?:(?:[ \t]+\S[^\r\n]*(?:\r?\n|$(?![^])))+|[^\s:]+(?=[ \t]*(?:\r?\n|$(?![^])))))`, 'gi'),
  /(\b(?:private|shared)["']?[ \t]*:[ \t]*)((?!(?:true|false|yes|no)\b)[^\s,}]+)/gi,
  /()(PuTTY-User-Key-File-\d[^]*?Private-MAC:[ \t]*\S+)/g,
];
/** The body of a key file pasted without its first line. */
const LONG_CODE = /(?<![\w+/])(?=[A-Za-z+/]*\d)(?=[a-z\d+/]*[A-Z])(?=[A-Z\d+/]*[a-z])[A-Za-z\d+/]{32,}={0,2}/g;
const BANNER = /^([ \t]*banner \S+[ \t]+)(\^C|[^\s\w])[^]*?\2/gm;

/** Commands whose secret follows without a keyword of its own. The match ends where the secret may begin. */
const SECRET_COMMANDS = [
  /\bsnmp[\w-]*\b.*? community(?: read| write)?(?: cipher| simple)?(?= )/i,
  /\bsnmp-server community(?= )/i,
  /\bsnmp-agent community(?: read| write)?(?: cipher| simple)?(?= )/i,
  /\bsnmp-server user \S+ \S+(?: remote \S+)? v3(?= )/i,
  /\bsecurityname(?= )/i,
  /\bsnmp-server host \S+(?= )/i,
  /^\s*(?:r[ow]community6?|createuser(?: -e \S+)? \S+|(?:trap2?|inform)sink \S+|com2sec6?(?: -Cn \S+)? \S+ \S+)(?= )/i,
  /^\s*community(?= \S+ \{)/i,
  /^\s*authentication text(?= )/i,
  /^\s*bindpw(?= )/i,
  /\busername \S+ hash(?= )/i,
  /\b(?:standby|vrrp|glbp|nhrp)\b.*? authentication(?= )/i,
  /\bauthentication mode hmac-sha-256(?= )/i,
  /\bauth (?:md5|sha[\d-]*)(?= )/i,
  /\bauthentication-mode(?= (?:md5|sha|hmac|simple|cipher|plain)\S* )/i,
  /^\s*mgmt-user \S+ \S+(?= )/i,
  /\baccount \S+ encrypted(?= )/i,
  /(?:^|\s): ?(?:EAP|XAUTH|NTLM|PPK)(?= )/i,
  /^\s*"[^"]+"\s+(?:MD5|GTC|PEAP|TTLS|\S*MSCHAPV2)(?= )/,
  /\br[01]kh=\S+ \S+(?= )/i,
  // chap-secrets and pap-secrets: client, server, secret, address
  /^\s*(?:"[^"]+"|\S+)\s+(?:"?\*"?|\w*pppd|\w*l2tpd|pptpd)(?=\s+\S+\s+(?:"?\*"?|\d[\d.]*)\s*$)/,
];
const SECRET_WORD =
  /^(?:[\w.-]*(?:password|passwd|passphrase|secret|psk)(?:-l\d|-value)?|(?:[\w.-]*[-_.])?(?:key|key-string|key-octet-string|token|pwd)|auth_pass|seed)$/i;
const PUBLIC_WORD = /public-?key$/i;
/** Commands that only sound like they carry a secret. */
const HARMLESS = /^\s*(?:no )?(?:crypto key (?:generate|zeroize)|key chain|password encryption)\b/i;

const ALGORITHM =
  /^(?:[hc]mac-)?(?:md5|sha(?:2?-?\d{1,3})?(?:-\d{3})?|aes(?:-?\d{3})?(?:-cmac)?|3?des(?:-?\d{2,3})?|scrypt)$/i;
const TYPE_WORD = /^(?:level|encrypted|encryption|ascii|hex|text|local|remote|config-key|password-encrypt|cipher|simple|plain|\d{1,3}|2c|v3)$/i;
/** Options that come after a secret, or that separate it from the next one. */
const OPTION_WORD =
  /^(?:address|hostname|host|ipv6|vrf|ro|rw|view|auth|noauth|priv|privilege|version|traps|informs|udp-port|access|privacy-mode|cryptographic-algorithm|name|user|authorization|read-only|read-write)$/i;
const ADDRESS = /^(?:(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+)?|PUBLIC-IP-\d+(?:\/\d+)?)$/;

const IPV4 = /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g;
const IPV6_GLOBAL = /(?<![\w:])[23][0-9a-f]{3}:(?:[0-9a-f]{0,4}:){1,6}[0-9a-f]{0,4}(?![\w:])/gi;

export interface RedactedConfig {
  text: string;
  secrets: number;
  addresses: number;
}

const isSecretWord = (token: string) => SECRET_WORD.test(token) && !PUBLIC_WORD.test(token);

/** Finds where the possible secret starts, or -1 when the line has none. */
function findSecretStart(line: string): number {
  if (HARMLESS.test(line)) return -1;
  // In a RouterOS menu line, "/ppp secret add" is only a path. Values start after the first "=".
  const from = /^\s*\//.test(line) ? line.indexOf('=') + 1 || line.length : 0;
  const starts = SECRET_COMMANDS.map((command) => command.exec(line)).flatMap((match) =>
    match && match.index >= from ? [match.index + match[0].length] : []
  );
  for (const { 0: token, index } of line.matchAll(/\S+/g)) {
    if (index >= from && isSecretWord(token)) {
      starts.push(index + token.length);
      break;
    }
  }
  return starts.length > 0 ? Math.min(...starts) : -1;
}

/**
 * Cisco style commands separate a secret by spaces only, in too many forms to list. So everything
 * after the keyword is hidden, except for the words that are known to be part of the command.
 */
function hideArguments(line: string, onHide: () => void): string {
  const start = findSecretStart(line);
  if (start < 0) return line;
  const head = line.slice(0, start);
  const tokens = Array.from(line.slice(start).matchAll(/(\s+)("(?:\\.|[^"\\])*"?|\S+)/g), ([, space, text]) => ({ space, text }));
  if (tokens.length === 0) return line;
  // "key 1" only numbers an entry of a key chain.
  if (/(?:^|\s)key$/i.test(head) && tokens.length === 1 && /^\d{1,3}$/.test(tokens[0].text)) return line;

  const isCommunity = /(?:community6?(?: read| write)?(?: cipher| simple)?|\bhost \S+|sink \S+|com2sec6?\b.*)$/i.test(head);
  const isFactoryName = (text: string) => isCommunity && /^"?(?:public|private)"?$/i.test(text);
  const isKnown = (text: string) =>
    [ALGORITHM, TYPE_WORD, OPTION_WORD, ADDRESS].some((words) => words.test(text)) || isSecretWord(text) || /^[=:{}[\]\\]+$/.test(text);

  let hidden = tokens.map(({ text }) => text !== HIDDEN && !isFactoryName(text) && !isKnown(text));
  const isSettled = tokens.some(({ text }, index) => hidden[index] || text === HIDDEN || isFactoryName(text));
  if (!isSettled) {
    // Only known words are left, so one of them is the secret itself, as in "password 123".
    const option = tokens.findIndex(({ text }) => OPTION_WORD.test(text));
    hidden = tokens.map((_, index) => option <= 0 || index < option);
  }
  return tokens.reduce((result, { space, text }, index) => {
    if (!hidden[index]) return `${result}${space}${text}`;
    if (hidden[index - 1]) return result;
    onHide();
    return `${result}${space}${HIDDEN}`;
  }, head);
}

/** Hides the password in ftp://name:password@host. */
function hideUrlPassword(token: string, onHide: () => void): string {
  const user = token.indexOf('://') + 3;
  const at = token.lastIndexOf('@');
  const colon = token.indexOf(':', user);
  if (user < 3 || colon < 0 || colon > at || token.slice(colon + 1, at) === HIDDEN) return token;
  onHide();
  return `${token.slice(0, colon + 1)}${HIDDEN}${token.slice(at)}`;
}

/** Hides credentials and public addresses. The same address always gets the same label. */
export function redactConfig(text: string): RedactedConfig {
  let secrets = 0;
  const labels = new Map<string, string>();
  const count = () => {
    secrets += 1;
  };
  // Line breaks stay, so line numbers still match what the user pasted.
  const keepBreaks = (match: string) => '\n'.repeat(match.split('\n').length - 1);
  const hide = (match: string, name: string, value: string) => {
    if (/^\*{3}[,;"')}\]\\]*$/.test(value.trim())) return match;
    count();
    return `${name}${HIDDEN}${keepBreaks(match)}`;
  };
  const label = (address: string) => {
    const known = labels.get(address) ?? `PUBLIC-IP-${labels.size + 1}`;
    labels.set(address, known);
    return known;
  };

  const withoutNotes = text
    .replace(KEY_BLOCK, (match) => {
      count();
      return `${HIDDEN}${keepBreaks(match)}`;
    })
    .replace(BANNER, (match, head: string) => `${head}${keepBreaks(match)}`)
    // Whole-line notes can say anything and are never needed for a review.
    .replace(/^([ \t]*[#!;])[^\r\n]+$/gm, '$1');

  const lines = PLACED_SECRETS.reduce(
    (result, pattern) => result.replace(pattern, (match, head: string) => hide(match, head, match.slice(head.length))),
    withoutNotes
  )
    .replace(ASSIGNMENT, hide)
    .replace(ASSIGNMENT_REST, '$1')
    .replace(LONG_CODE, (code, offset: number, all: string) =>
      /public[-_ ]?key["']?[ \t]*[=:]?[ \t]*["']?$/i.test(all.slice(Math.max(0, offset - 24), offset)) ? code : hide(code, '', code)
    )
    .replace(SNMP_MENU, (menu) => menu.replace(COMMUNITY_NAME, hide))
    .replace(FORTI_SNMP_BLOCK, (block) => block.replace(FORTI_COMMUNITY, hide))
    .split(/\r?\n/)
    .map((line) =>
      hideArguments(line, count)
        .replace(/\S+/g, (token) => (token.includes('://') ? hideUrlPassword(token, count) : token))
        .replace(IPV4, (address) => {
          const ip = parseIpv4(address);
          return ip !== null && describeSubnet(ip, 32).scope === 'public' ? label(address) : address;
        })
        .replace(IPV6_GLOBAL, (address) => (/^2001:0?db8:/i.test(address) ? address : label(address.toLowerCase())))
    );
  return { text: lines.join('\n'), secrets, addresses: labels.size };
}
