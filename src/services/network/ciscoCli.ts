import { formatIpv4, parseIpv4 } from './subnetCalculator.ts';
import type { CliResult } from './mikrotikCli.ts';

export interface CiscoInterface {
  name: string;
  /** Address and mask of a routed port. */
  address?: string;
  mask?: string;
  shutdown: boolean;
  /** Set on switch ports only. */
  vlan?: number;
}

export interface CiscoDevice {
  kind: 'cisco';
  hostname: string;
  mode: 'exec' | 'config' | 'interface' | 'vlan';
  /** The interface or VLAN number that the next commands change. */
  selected: string | null;
  interfaces: CiscoInterface[];
  vlans: Array<{ id: number; name: string }>;
  routes: Array<{ network: string; mask: string; nextHop: string }>;
}

interface Command {
  modes: Array<CiscoDevice['mode']>;
  /** Words may be shortened. A word in <brackets> captures an argument. */
  pattern: string;
  run: (device: CiscoDevice, args: string[]) => string[] | void;
}

const INVALID = "% Invalid input detected at '^' marker.";
const INCOMPLETE = '% Incomplete command.';
const INTERFACE_TYPES = ['GigabitEthernet', 'FastEthernet', 'Vlan'];

const row = (cells: string[], widths: number[]) =>
  cells.map((cell, index) => cell.padEnd(widths[index] ?? 0)).join(' ').trimEnd();

const isUp = (item: CiscoInterface) => !item.shutdown;

/** Accepts g0/1, gi0/1, and "GigabitEthernet 0/1". */
function findInterface(device: CiscoDevice, text: string): CiscoInterface | undefined {
  const match = /^([a-z]+)\s*([\d/]+)$/i.exec(text);
  if (!match) return undefined;
  const type = INTERFACE_TYPES.find((name) => name.toLowerCase().startsWith(match[1].toLowerCase()));
  return device.interfaces.find((item) => item.name === `${type}${match[2]}`);
}

const selected = (device: CiscoDevice) => device.interfaces.find((item) => item.name === device.selected);

function toPrefix(mask: string): number {
  const value = parseIpv4(mask) ?? 0;
  return value.toString(2).replace(/0+$/, '').length;
}

export const toCidr = (address: string, mask: string) => `${address}/${toPrefix(mask)}`;

/** A mask is a row of ones followed by zeros. */
const isMask = (mask: string) => /^1*0*$/.test(parseIpv4(mask)?.toString(2).padStart(32, '0') ?? '-');

function toNetwork(address: string, mask: string): string {
  return formatIpv4(((parseIpv4(address) ?? 0) & (parseIpv4(mask) ?? 0)) >>> 0);
}

function selectInterface(device: CiscoDevice, args: string[]): string[] | void {
  const target = findInterface(device, args.join(''));
  if (!target) return [INVALID];
  device.mode = 'interface';
  device.selected = target.name;
}

function showVlans({ vlans, interfaces }: CiscoDevice): string[] {
  if (vlans.length === 0) return [INVALID];
  const widths = [4, 16, 9];
  return [
    row(['VLAN', 'Name', 'Status', 'Ports'], widths),
    ...vlans.map(({ id, name }) => {
      const ports = interfaces.filter((item) => item.vlan === id).map((item) => item.name.replace('FastEthernet', 'Fa'));
      return row([String(id), name, 'active', ports.join(', ')], widths);
    }),
  ];
}

const parseVlan = (text: string) => (/^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= 4094 ? Number(text) : null);

/** Returns whether the VLAN is new. */
function addVlan(device: CiscoDevice, id: number): boolean {
  if (device.vlans.some((item) => item.id === id)) return false;
  device.vlans.push({ id, name: `VLAN${String(id).padStart(4, '0')}` });
  device.vlans.sort((a, b) => a.id - b.id);
  return true;
}

/** The next hop may come after the outgoing port, and before a distance from 1 to 255. */
function addRoute(device: CiscoDevice, [network, mask, ...rest]: string[]): string[] | void {
  const nextHop = rest.find((value) => parseIpv4(value) !== null);
  const others = rest.filter((value) => value !== nextHop);
  const isKnown = (value: string) =>
    findInterface(device, value) !== undefined || value === 'permanent' || (/^[1-9]\d{0,2}$/.test(value) && Number(value) <= 255);
  if (!nextHop || parseIpv4(network) === null || !others.every(isKnown)) return [INVALID];
  if (!isMask(mask) || toNetwork(network, mask) !== network) return ['%Inconsistent address and mask'];
  device.routes = device.routes.filter((item) => item.network !== network || item.mask !== mask || item.nextHop !== nextHop);
  device.routes.push({ network, mask, nextHop });
}

const EXEC_COMMANDS: Command[] = [
  { modes: ['exec'], pattern: 'enable', run: () => undefined },
  {
    modes: ['exec'],
    pattern: 'configure terminal',
    run: (device) => {
      device.mode = 'config';
      return ['Enter configuration commands, one per line.  End with CNTL/Z.'];
    },
  },
  {
    modes: ['exec'],
    pattern: 'show ip interface brief',
    run: ({ interfaces }) => {
      const widths = [20, 15, 21];
      return [
        row(['Interface', 'IP-Address', 'Status', 'Protocol'], widths),
        ...interfaces.map((item) =>
          row([item.name, item.address ?? 'unassigned', isUp(item) ? 'up' : 'administratively down', isUp(item) ? 'up' : 'down'], widths)
        ),
      ];
    },
  },
  { modes: ['exec'], pattern: 'show vlan', run: showVlans },
  { modes: ['exec'], pattern: 'show vlan brief', run: showVlans },
  {
    modes: ['exec'],
    pattern: 'show ip route',
    run: ({ interfaces, routes }) => [
      'Codes: C - connected, S - static, * - candidate default',
      ...interfaces.flatMap((item) =>
        item.address && item.mask && isUp(item)
          ? [`C    ${toNetwork(item.address, item.mask)}/${toPrefix(item.mask)} is directly connected, ${item.name}`]
          : []
      ),
      ...routes.map(({ network, mask, nextHop }) => `S${network === '0.0.0.0' ? '*' : ' '}   ${network}/${toPrefix(mask)} [1/0] via ${nextHop}`),
    ],
  },
  { modes: ['exec'], pattern: 'write', run: () => ['Building configuration...', '[OK]'] },
  { modes: ['exec'], pattern: 'write memory', run: () => ['Building configuration...', '[OK]'] },
  { modes: ['exec'], pattern: 'copy running-config startup-config', run: () => ['Building configuration...', '[OK]'] },
];

const CONFIG: Command['modes'] = ['config', 'interface', 'vlan'];

const COMMANDS: Command[] = [
  ...EXEC_COMMANDS,
  {
    modes: ['interface', 'vlan'],
    pattern: 'exit',
    run: (device) => {
      device.mode = 'config';
      device.selected = null;
    },
  },
  { modes: ['config'], pattern: 'exit', run: (device) => void (device.mode = 'exec') },
  {
    modes: CONFIG,
    pattern: 'end',
    run: (device) => {
      device.mode = 'exec';
      device.selected = null;
    },
  },
  { modes: CONFIG, pattern: 'interface <type> <number>', run: selectInterface },
  { modes: CONFIG, pattern: 'interface <name>', run: selectInterface },
  { modes: CONFIG, pattern: 'ip route <network> <mask> <next-hop>', run: addRoute },
  { modes: CONFIG, pattern: 'ip route <network> <mask> <port-or-next-hop> <next-hop-or-distance>', run: addRoute },
  {
    modes: CONFIG,
    pattern: 'ip route <network> <mask> <next-hop> name <text>',
    run: (device, args) => addRoute(device, args.slice(0, 3)),
  },
  {
    modes: CONFIG,
    pattern: 'no ip route <network> <mask> <next-hop>',
    run: (device, [network, mask, nextHop]) => {
      const kept = device.routes.filter((item) => item.network !== network || item.mask !== mask || item.nextHop !== nextHop);
      if (kept.length === device.routes.length) return ['%No matching route to delete'];
      device.routes = kept;
    },
  },
  {
    modes: ['interface'],
    pattern: 'no shutdown',
    run: (device) => {
      const target = selected(device);
      if (!target?.shutdown) return [];
      target.shutdown = false;
      return [`%LINK-3-UPDOWN: Interface ${target.name}, changed state to up`];
    },
  },
  {
    modes: ['interface'],
    pattern: 'shutdown',
    run: (device) => {
      const target = selected(device);
      if (!target || target.shutdown) return [];
      target.shutdown = true;
      return [`%LINK-5-CHANGED: Interface ${target.name}, changed state to administratively down`];
    },
  },
  { modes: ['interface'], pattern: 'switchport mode access', run: (device) => (selected(device)?.vlan === undefined ? [INVALID] : []) },
  {
    modes: ['interface'],
    pattern: 'switchport access vlan <id>',
    run: (device, [id]) => {
      const target = selected(device);
      const vlan = parseVlan(id);
      if (target?.vlan === undefined || vlan === null) return [INVALID];
      const isNew = addVlan(device, vlan);
      target.vlan = vlan;
      return isNew ? [`% Access VLAN does not exist. Creating vlan ${vlan}`] : [];
    },
  },
  {
    modes: CONFIG,
    pattern: 'vlan <id>',
    run: (device, [id]) => {
      const vlan = parseVlan(id);
      if (vlan === null || device.vlans.length === 0) return [INVALID];
      addVlan(device, vlan);
      device.mode = 'vlan';
      device.selected = String(vlan);
    },
  },
  {
    modes: ['vlan'],
    pattern: 'name <text>',
    run: (device, [name]) => {
      const target = device.vlans.find((item) => String(item.id) === device.selected);
      if (target) target.name = name;
    },
  },
  {
    modes: ['interface'],
    pattern: 'ip address <address> <mask>',
    run: (device, [address, mask]) => {
      const target = selected(device);
      if (!target || target.vlan !== undefined || parseIpv4(address) === null || !isMask(mask)) return [INVALID];
      Object.assign(target, { address, mask });
    },
  },
];

type Match = { args: string[] } | 'incomplete' | null;

function matchPattern(tokens: string[], pattern: string): Match {
  const words = pattern.split(' ');
  if (tokens.length > words.length) return null;
  const args: string[] = [];
  for (const [index, token] of tokens.entries()) {
    if (words[index].startsWith('<')) args.push(token);
    else if (!words[index].startsWith(token.toLowerCase())) return null;
  }
  return tokens.length < words.length ? 'incomplete' : { args };
}

export function getCiscoPrompt({ hostname, mode }: CiscoDevice): string {
  return `${hostname}${{ exec: '#', config: '(config)#', interface: '(config-if)#', vlan: '(config-vlan)#' }[mode]}`;
}

export function runCisco(current: CiscoDevice, input: string): CliResult<CiscoDevice> {
  const device = structuredClone(current);
  let tokens = input.split(/\s+/).filter(Boolean);
  let commands = COMMANDS.filter((command) => command.modes.includes(device.mode));
  // "do" runs a show or save command without leaving configuration mode.
  if (tokens[0]?.toLowerCase() === 'do' && device.mode !== 'exec') {
    tokens = tokens.slice(1);
    commands = EXEC_COMMANDS.filter((command) => /^(show|write|copy)/.test(command.pattern));
  }

  const first = tokens[0]?.toLowerCase() ?? '';
  const candidates = new Set(commands.map(({ pattern }) => pattern.split(' ')[0]).filter((word) => word.startsWith(first)));
  if (candidates.size > 1 && !candidates.has(first)) {
    return { device: current, output: [`% Ambiguous command:  "${input}"`] };
  }

  let isIncomplete = false;
  for (const command of commands) {
    const match = matchPattern(tokens, command.pattern);
    if (match === 'incomplete') isIncomplete = true;
    else if (match) return { device, output: command.run(device, match.args) ?? [] };
  }
  return { device: current, output: [isIncomplete ? INCOMPLETE : INVALID] };
}
