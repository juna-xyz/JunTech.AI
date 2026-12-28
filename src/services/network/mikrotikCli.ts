import { describeSubnet, parseCidr, parseIpv4 } from './subnetCalculator.ts';

export interface MikrotikDevice {
  kind: 'mikrotik';
  /** The menu the user is in, such as ['ip', 'route']. */
  path: string[];
  interfaces: Array<{ name: string; comment: string; disabled: boolean }>;
  addresses: Array<{ address: string; interface: string }>;
  routes: Array<{ dst: string; gateway: string }>;
  nat: Array<{ chain: string; action: string; outInterface: string; srcAddress: string }>;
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

const hasOnly = ({ named, loose }: Args, allowed: string[]) =>
  loose.length === 0 && Object.keys(named).every((name) => name === 'comment' || allowed.includes(name));

const table = (rows: string[][]) => {
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => row[column].length)));
  return rows.map((row) => row.map((cell, column) => cell.padEnd(widths[column])).join('  ').trimEnd());
};

/** Accepts an index as shown by print, and removes that entry. */
function removeByIndex(list: unknown[], { named, loose }: Args): string[] | void {
  const index = Number(named.numbers ?? loose[0] ?? NaN);
  if (!Number.isInteger(index) || index < 0 || index >= list.length) return NO_ITEM;
  list.splice(index, 1);
}

function setInterface(device: MikrotikDevice, args: Args, disabled: boolean): string[] | void {
  const names = args.loose.concat(args.named.numbers ?? []).flatMap((item) => item.split(','));
  const targets = names.map((name) => device.interfaces.find((item, index) => item.name === name || String(index) === name));
  if (targets.length === 0 || targets.includes(undefined)) return NO_ITEM;
  for (const target of targets) if (target) target.disabled = disabled;
}

const MENU: Menu = {
  menus: {
    interface: {
      commands: {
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
      },
    },
    ip: {
      menus: {
        address: {
          commands: {
            print: ({ addresses }) =>
              table([
                ['#', 'ADDRESS', 'INTERFACE'],
                ...addresses.map((item, index) => [String(index), item.address, item.interface]),
              ]),
            add: (device, args) => {
              const { named } = args;
              if (!hasOnly(args, ['address', 'interface'])) return UNKNOWN_ARGUMENT;
              if (!named.address || !parseCidr(named.address)) return ['invalid value for argument address'];
              if (!device.interfaces.some((item) => item.name === named.interface)) return BAD_INTERFACE;
              device.addresses.push({ address: named.address, interface: named.interface });
            },
            remove: (device, args) => removeByIndex(device.addresses, args),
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
            add: (device, args) => {
              const { named } = args;
              if (!hasOnly(args, ['dst-address', 'gateway', 'distance'])) return UNKNOWN_ARGUMENT;
              const dst = named['dst-address'] ?? '0.0.0.0/0';
              if (!parseCidr(dst)) return ['invalid value for argument dst-address'];
              if (!named.gateway || parseIpv4(named.gateway) === null) return ['invalid value for argument gateway'];
              device.routes.push({ dst, gateway: named.gateway });
            },
            remove: (device, args) => removeByIndex(device.routes, args),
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
                          `${index}  chain=${rule.chain} action=${rule.action}${rule.srcAddress ? ` src-address=${rule.srcAddress}` : ''}${rule.outInterface ? ` out-interface=${rule.outInterface}` : ''}`
                      ),
                add: (device, args) => {
                  const { named } = args;
                  if (!hasOnly(args, ['chain', 'action', 'out-interface', 'src-address'])) return UNKNOWN_ARGUMENT;
                  if (named.chain !== 'srcnat' && named.chain !== 'dstnat') return ['value of chain is not valid'];
                  const outInterface = named['out-interface'] ?? '';
                  if (outInterface && !device.interfaces.some((item) => item.name === outInterface)) return BAD_INTERFACE;
                  // RouterOS falls back to accept, which leaves the source address untouched.
                  const action = named.action ?? 'accept';
                  if (!NAT_ACTIONS.includes(action)) return ['input does not match any value of action'];
                  const srcAddress = named['src-address'] ?? '';
                  if (srcAddress && !parseCidr(srcAddress)) return ['invalid value for argument src-address'];
                  device.nat.push({ chain: named.chain, action, outInterface, srcAddress });
                },
                remove: (device, args) => removeByIndex(device.nat, args),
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

function parseArgs(tokens: string[]): Args {
  const args: Args = { named: {}, loose: [] };
  for (const token of tokens) {
    const split = token.indexOf('=');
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
    .replace(/\[\s*find\s+name="?([\w-]+)"?\s*\]/g, '$1')
    .replace(/^\/+/, '')
    .replace(/^[a-z/ -]+/, (menus) => menus.replace(/\//g, ' '));
  // A quoted value such as comment="NAT LAN" stays in one piece.
  const tokens: string[] = text.match(/(?:"[^"]*"?|[^\s"])+/g) ?? [];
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
