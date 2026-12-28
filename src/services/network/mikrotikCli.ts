import { describeSubnet, parseCidr, parseIpv4 } from './subnetCalculator.ts';

export interface MikrotikDevice {
  kind: 'mikrotik';
  /** The menu the user is in, such as ['ip', 'route']. */
  path: string[];
  interfaces: Array<{ name: string; comment: string; disabled: boolean }>;
  addresses: Array<{ address: string; interface: string }>;
  routes: Array<{ dst: string; gateway: string }>;
  nat: Array<{ chain: string; action: string; outInterface: string; srcAddress: string; toAddresses: string }>;
}

export interface CliResult<Device> {
  device: Device;
  output: string[];
}

type Args = { named: Record<string, string>; loose: string[] };
type Command = (device: MikrotikDevice, args: Args) => string[] | void;
type Menu = { menus?: Record<string, Menu>; commands?: Record<string, Command> };

const NO_ITEM = ['no such item'];
const BAD_INTERFACE = ['input does not match any value of interface'];
const UNKNOWN_ARGUMENT = ['expected end of command'];
const NAT_ACTIONS = ['accept', 'dst-nat', 'log', 'masquerade', 'netmap', 'redirect', 'src-nat'];

/** Options that are valid in RouterOS and change nothing in these labs. */
const NEUTRAL =
  /^(?:comment=.*|disabled=no|log=(?:yes|no)|log-prefix=.*|check-gateway=(?:none|ping|arp|bfd)|distance=[1-9]\d*|scope=\d+|target-scope=\d+|routing-table=main|place-before=.*|ipsec-policy=out,none)$/;

/** Reads the options that a command knows, also when shortened. Null means there is one it does not know. */
function readOptions({ named, loose }: Args, known: string[]): Record<string, string> | null {
  const options: Record<string, string> = {};
  for (const [name, value] of Object.entries(named)) {
    const full = complete(name, known);
    if (full) options[full] = value;
    else if (!NEUTRAL.test(`${name}=${value}`)) return null;
  }
  return loose.length === 0 ? options : null;
}

const table = (rows: string[][]) => {
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => row[column].length)));
  return rows.map((row) => row.map((cell, column) => cell.padEnd(widths[column])).join('  ').trimEnd());
};

type Fields<Item> = (item: Item) => Record<string, string>;

/** The entries that a command names by number, by name, or with [find field=value]. */
function pick<Item>(list: Item[], { named, loose }: Args, fieldsOf: Fields<Item>): Item[] {
  const found = loose.concat(named.numbers ?? []).flatMap((token) => {
    const query = /^\[\s*find\b\s*(?:where\b)?(.*)\]$/.exec(token);
    if (!query) {
      const names = token.replace(/^"(.*)"$/, '$1').split(',');
      return names.map((name) => list.find((item, index) => String(index) === name || fieldsOf(item).name === name));
    }
    const wanted = parseArgs(tokenize(query[1]));
    // "[find disabled]" is short for disabled=yes
    const fields = Object.entries({ ...wanted.named, ...Object.fromEntries(wanted.loose.map((name) => [name, 'yes'])) });
    return list.filter((item) => fields.every(([name, value]) => fieldsOf(item)[name] === value));
  });
  return found.every((item) => item !== undefined) ? (found as Item[]) : [];
}

/** The add, set, and remove commands of one list. `read` checks the options and returns the entry or an error. */
function listCommands<Item extends object>(
  listOf: (device: MikrotikDevice) => Item[],
  fieldsOf: Fields<Item>,
  read: (device: MikrotikDevice, args: Args, base?: Item) => Item | string[]
): Record<string, Command> {
  return {
    add: (device, args) => {
      const entry = read(device, args);
      if (Array.isArray(entry)) return entry;
      listOf(device).push(entry);
    },
    set: (device, args) => {
      const targets = pick(listOf(device), args, fieldsOf);
      if (targets.length === 0) return NO_ITEM;
      const { numbers: _numbers, ...named } = args.named;
      for (const target of targets) {
        const entry = read(device, { named, loose: [] }, target);
        if (Array.isArray(entry)) return entry;
        Object.assign(target, entry);
      }
    },
    remove: (device, args) => {
      const list = listOf(device);
      const targets = pick(list, args, fieldsOf);
      if (targets.length === 0) return NO_ITEM;
      for (const target of targets) list.splice(list.indexOf(target), 1);
    },
  };
}

function setInterface(device: MikrotikDevice, args: Args, disabled: boolean): string[] | void {
  const targets = pick(device.interfaces, args, (item) => ({
    name: item.name,
    'default-name': item.name,
    comment: item.comment,
    disabled: item.disabled ? 'yes' : 'no',
  }));
  if (targets.length === 0) return NO_ITEM;
  for (const target of targets) target.disabled = disabled;
}

const INTERFACE_COMMANDS: Record<string, Command> = {
  print: ({ interfaces }) => [
    'Flags: R - RUNNING; X - DISABLED',
    ...table([
      ['#', '', 'NAME', 'TYPE', 'COMMENT'],
      ...interfaces.map((item, index) => [String(index), item.disabled ? 'X' : 'R', item.name, 'ether', item.comment]),
    ]),
  ],
  enable: (device, args) => setInterface(device, args, false),
  disable: (device, args) => setInterface(device, args, true),
  set: (device, args) => {
    if (args.named.disabled !== 'yes' && args.named.disabled !== 'no') return UNKNOWN_ARGUMENT;
    return setInterface(device, args, args.named.disabled === 'yes');
  },
};

function readNatRule(device: MikrotikDevice, args: Args, base?: MikrotikDevice['nat'][number]) {
  const options = readOptions(args, ['chain', 'action', 'out-interface', 'src-address', 'to-addresses']);
  if (!options) return UNKNOWN_ARGUMENT;
  const chain = options.chain ?? base?.chain ?? '';
  if (chain !== 'srcnat' && chain !== 'dstnat') return ['value of chain is not valid'];
  const outInterface = options['out-interface'] ?? base?.outInterface ?? '';
  if (outInterface && !device.interfaces.some((item) => item.name === outInterface)) return BAD_INTERFACE;
  // RouterOS falls back to accept, which leaves the source address untouched.
  const action = options.action ?? base?.action ?? 'accept';
  if (!NAT_ACTIONS.includes(action)) return ['input does not match any value of action'];
  const srcAddress = options['src-address'] ?? base?.srcAddress ?? '';
  if (srcAddress && !parseCidr(srcAddress)) return ['invalid value for argument src-address'];
  const toAddresses = options['to-addresses'] ?? base?.toAddresses ?? '';
  if (toAddresses && parseIpv4(toAddresses) === null) return ['invalid value for argument to-addresses'];
  return { chain, action, outInterface, srcAddress: srcAddress && toNetwork(srcAddress), toAddresses };
}

const MENU: Menu = {
  menus: {
    interface: { commands: INTERFACE_COMMANDS, menus: { ethernet: { commands: INTERFACE_COMMANDS } } },
    ip: {
      menus: {
        address: {
          commands: {
            print: ({ addresses }) =>
              table([
                ['#', 'ADDRESS', 'INTERFACE'],
                ...addresses.map((item, index) => [String(index), item.address, item.interface]),
              ]),
            ...listCommands(
              ({ addresses }) => addresses,
              (item) => ({ address: item.address, interface: item.interface }),
              (device, args, base) => {
                const options = readOptions(args, ['address', 'interface']);
                if (!options) return UNKNOWN_ARGUMENT;
                const entry = { address: '', interface: '', ...base, ...options };
                if (!parseCidr(entry.address)) return ['invalid value for argument address'];
                if (!device.interfaces.some((item) => item.name === entry.interface)) return BAD_INTERFACE;
                return entry;
              }
            ),
          },
        },
        route: {
          commands: {
            print: ({ routes, addresses, interfaces }) => [
              'Flags: D - DYNAMIC; A - ACTIVE; c - CONNECT; s - STATIC',
              ...table([
                ['#', '', 'DST-ADDRESS', 'GATEWAY'],
                ...routes.map((item, index) => [String(index), 'As', item.dst, item.gateway]),
                ...addresses
                  .filter((item) => !interfaces.find(({ name }) => name === item.interface)?.disabled)
                  .map((item) => ['', 'DAc', toNetwork(item.address), item.interface]),
              ]),
            ],
            ...listCommands(
              ({ routes }) => routes,
              (item) => ({ 'dst-address': item.dst, gateway: item.gateway }),
              (_device, args, base) => {
                const options = readOptions(args, ['dst-address', 'gateway']);
                if (!options) return UNKNOWN_ARGUMENT;
                const dst = options['dst-address'] ?? base?.dst ?? '0.0.0.0/0';
                if (!parseCidr(dst)) return ['invalid value for argument dst-address'];
                // "198.51.100.1%ether1" also names the port
                const gateway = (options.gateway ?? base?.gateway ?? '').split('%')[0];
                if (parseIpv4(gateway) === null) return ['invalid value for argument gateway'];
                return { dst: toNetwork(dst), gateway };
              }
            ),
          },
        },
        firewall: {
          menus: {
            nat: {
              commands: {
                print: ({ nat }) =>
                  nat.length === 0
                    ? ['Flags: X - DISABLED, I - INVALID; D - DYNAMIC']
                    : nat.map(
                        (rule, index) =>
                          `${index}  chain=${rule.chain} action=${rule.action}${rule.srcAddress ? ` src-address=${rule.srcAddress}` : ''}${rule.outInterface ? ` out-interface=${rule.outInterface}` : ''}${rule.toAddresses ? ` to-addresses=${rule.toAddresses}` : ''}`
                      ),
                ...listCommands(
                  ({ nat }) => nat,
                  (rule) => ({
                    chain: rule.chain,
                    action: rule.action,
                    'out-interface': rule.outInterface,
                    'src-address': rule.srcAddress,
                  }),
                  readNatRule
                ),
              },
            },
          },
        },
      },
    },
  },
};

function toNetwork(cidr: string): string {
  const parsed = parseCidr(cidr);
  return parsed ? `${describeSubnet(parsed.ip, parsed.prefix).network}/${parsed.prefix}` : cidr;
}

/** RouterOS accepts any unique beginning of a word. */
function complete(token: string, options: string[]): string | undefined {
  if (options.includes(token)) return token;
  const matches = options.filter((option) => option.startsWith(token));
  return matches.length === 1 ? matches[0] : undefined;
}

/** Keeps a quoted value such as comment="NAT LAN" and a [find ...] query in one piece. */
const tokenize = (text: string): string[] => text.match(/(?:\[[^\]]*\]|"[^"]*"?|[^\s"[])+/g) ?? [];

function parseArgs(tokens: string[]): Args {
  const args: Args = { named: {}, loose: [] };
  for (const token of tokens) {
    const split = token.startsWith('[') ? -1 : token.indexOf('=');
    if (split > 0) args.named[token.slice(0, split)] = token.slice(split + 1).replace(/^"(.*)"$/, '$1');
    else args.loose.push(token);
  }
  return args;
}

export function getMikrotikPrompt(device: MikrotikDevice): string {
  return `[admin@MikroTik] ${device.path.length ? `/${device.path.join('/')}` : ''}>`;
}

export function runMikrotik(current: MikrotikDevice, input: string): CliResult<MikrotikDevice> {
  const device = structuredClone(current);
  const isAbsolute = input.startsWith('/');
  // Menus may be separated by spaces or slashes. Slashes inside values such as 10.0.0.0/8 stay.
  const text = input
    .replace(/;+$/, '')
    .replace(/^\/+/, '')
    .replace(/^[a-z/ -]+/, (menus) => menus.replace(/\//g, ' '));
  const tokens = tokenize(text);
  const path = isAbsolute ? [] : [...device.path];
  if (tokens[0] === '..') {
    device.path = device.path.slice(0, -1);
    return { device, output: [] };
  }

  let menu = path.reduce<Menu>((node, name) => node.menus?.[name] ?? node, MENU);
  while (tokens.length > 0) {
    const name = complete(tokens[0], Object.keys(menu.menus ?? {}));
    if (!name || !menu.menus) break;
    menu = menu.menus[name];
    path.push(name);
    tokens.shift();
  }
  if (tokens.length === 0) {
    device.path = path;
    return { device, output: [] };
  }

  const commandName = complete(tokens[0], Object.keys(menu.commands ?? {}));
  const command = commandName ? menu.commands?.[commandName] : undefined;
  if (!command) return { device: current, output: [`bad command name ${tokens[0]} (line 1 column 1)`] };
  const output = command(device, parseArgs(tokens.slice(1))) ?? [];
  return { device, output };
}
