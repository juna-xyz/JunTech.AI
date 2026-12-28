export type ConfigVendor = 'mikrotik' | 'cisco' | 'linux' | 'unknown';

/** One command, with the menu or section it belongs to. */
export interface ConfigStatement {
  /** 1-based line the command starts on. */
  line: number;
  scope: string;
  text: string;
}

// The endpoint accepts 16KB, and JSON escaping needs some of that room.
export const MAX_CONFIG_LENGTH = 12_000;

const VENDOR_SIGNS: Record<Exclude<ConfigVendor, 'unknown'>, RegExp[]> = {
  mikrotik: [
    /^\/(ip|interface|system|routing|user|snmp|tool|queue|ppp|ipv6|certificate)\b/m,
    /\bRouterOS\b/,
    /\b(chain|action|dst-address|out-interface)=/,
    /^[ \t]*(add|set) .*\w=/m,
  ],
  cisco: [
    /^[ \t]*interface (Gig|Fast|Ten|Vlan|Serial|Loopback|Ethernet|Port-channel)/im,
    /^[ \t]*(no )?(ip routing|switchport|shutdown)\b/m,
    /^[ \t]*(enable (secret|password)|line (vty|con)|router (ospf|eigrp|bgp)|version \d)/m,
    /\bip address (\d+\.){3}\d+ (\d+\.){3}\d+/,
    /^[ \t]*(access-list|ip access-list|snmp-server|hostname) /m,
  ],
  linux: [
    /\b(iptables|nft|ufw|sysctl|netplan|systemctl)\b/,
    /^:(INPUT|FORWARD|OUTPUT) /m,
    /^-A \w+/m,
    /^[ \t]*(PermitRootLogin|PasswordAuthentication|auto |iface )/m,
    /\bip (addr|address|route|link) (add|set)\b/,
  ],
};

/** Huawei and H3C look like Cisco, but the Cisco commands in the advice do not work there. */
const OTHER_VENDOR = /^[ \t]*(?:sysname |undo |user-interface |port link-type )/m;

export function detectVendor(text: string): ConfigVendor {
  if (OTHER_VENDOR.test(text)) return 'unknown';
  const scores = Object.entries(VENDOR_SIGNS).map(([vendor, signs]) => ({
    vendor: vendor as ConfigVendor,
    score: signs.filter((sign) => sign.test(text)).length,
  }));
  const best = scores.reduce((top, item) => (item.score > top.score ? item : top));
  return best.score > 0 ? best.vendor : 'unknown';
}

const ROUTEROS_VERB = /^(add|set|remove|enable|disable|print|export|move|comment)$/;
const NOTE = /^(!|#|;|banner |description |neighbor \S+ description |(access-list \S+ )?(\d+ )?remark )/;
const CISCO_SECTION = /^(interface|line|router|vlan|ip access-list|ip dhcp pool|key chain)\b/;

function parseMikrotik(lines: string[]): ConfigStatement[] {
  const statements: ConfigStatement[] = [];
  let scope = '';
  for (let index = 0; index < lines.length; index += 1) {
    const line = index + 1;
    let text = lines[index].trim();
    // An export wraps long commands with a trailing backslash.
    while (text.endsWith('\\') && index + 1 < lines.length) {
      index += 1;
      text = `${text.slice(0, -1)}${lines[index].trim()}`;
    }
    if (!text || text.startsWith('#')) continue;
    if (text.startsWith('/')) {
      const words = text.slice(1).split(/\s+/);
      // RouterOS 7 also writes /ip/address/add
      const path = words[0].split('/').concat(words.slice(1));
      const verbIndex = path.findIndex((word) => ROUTEROS_VERB.test(word));
      scope = path.slice(0, verbIndex < 0 ? undefined : verbIndex).join(' ');
      if (verbIndex < 0) continue;
      text = path.slice(verbIndex).join(' ');
    }
    // Free text can hold any word, so it never takes part in a check.
    statements.push({ line, scope, text: text.replace(/\bcomment=("(?:\\.|[^"\\])*"|\S+)/g, '').trim() });
  }
  return statements;
}

function parseLines(lines: string[], vendor: ConfigVendor): ConfigStatement[] {
  const statements: ConfigStatement[] = [];
  let scope = '';
  let bannerEnd = '';
  lines.forEach((raw, index) => {
    // Text between the banner marks is for people, even when it looks like a command.
    if (bannerEnd) {
      if (raw.includes(bannerEnd)) bannerEnd = '';
      return;
    }
    const banner = vendor === 'linux' ? null : /^\s*banner \S+\s+(\^C|[^\s\w])(.*)$/.exec(raw);
    if (banner && !banner[2].includes(banner[1]) && lines.slice(index + 1).some((line) => line.includes(banner[1]))) {
      bannerEnd = banner[1];
    }
    // Cisco text may hold a "#", so only shell commands lose a trailing note.
    const text = (vendor === 'linux' ? raw.replace(/\s#.*$/, '') : raw).trim().replace(/^sudo\s+/, '');
    if (/^(!|exit$|end$|COMMIT$)/.test(text)) scope = '';
    if (!text || NOTE.test(text)) return;
    // iptables-save starts each table with a line such as *filter
    if (CISCO_SECTION.test(text) || /^\*[a-z]+$/.test(text)) scope = text;
    statements.push({ line: index + 1, scope, text });
  });
  return statements;
}

export function parseConfig(text: string): { vendor: ConfigVendor; statements: ConfigStatement[] } {
  const vendor = detectVendor(text);
  const lines = text.split(/\r?\n/);
  return { vendor, statements: vendor === 'mikrotik' ? parseMikrotik(lines) : parseLines(lines, vendor) };
}
