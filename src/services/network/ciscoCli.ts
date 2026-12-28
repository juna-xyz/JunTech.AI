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
  mode: 'exec' | 'config' | 'interface';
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

function toNetwork(address: string, mask: string): string {
  return formatIpv4(((parseIpv4(address) ?? 0) & (parseIpv4(mask) ?? 0)) >>> 0);
}

function selectInterface(device: CiscoDevice, args: string[]): string[] | void {
  const target = findInterface(device, args.join(''));
  if (!target) return [INVALID];
  device.mode = 'interface';
  device.selected = target.name;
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
  {
    modes: ['exec'],
    pattern: 'show vlan brief',
    run: ({ vlans, interfaces }) => {
      if (vlans.length === 0) return [INVALID];
      const widths = [4, 16, 9];
      return [
        row(['VLAN', 'Name', 'Status', 'Ports'], widths),
        ...vlans.map(({ id, name }) =>
          row(
            [
              String(id),
              name,
              'active',
              interfaces.filter((item) => item.vlan === id).map((item) => item.name.replace('FastEthernet', 'Fa')).join(', '),
            ],
            widths
          )
        ),
      ];
    },
  },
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

const COMMANDS: Command[] = [
  ...EXEC_COMMANDS,
  {
    modes: ['interface'],
    pattern: 'exit',
    run: (device) => {
      device.mode = 'config';
      device.selected = null;
    },
  },
  { modes: ['config'], pattern: 'exit', run: (device) => void (device.mode = 'exec') },
  {
    modes: ['config', 'interface'],
    pattern: 'end',
    run: (device) => {
      device.mode = 'exec';
      device.selected = null;
    },
  },
  { modes: ['config', 'interface'], pattern: 'interface <type> <number>', run: selectInterface },
  { modes: ['config', 'interface'], pattern: 'interface <name>', run: selectInterface },
  {
    modes: ['config', 'interface'],
    pattern: 'ip route <network> <mask> <next-hop>',
    run: (device, [network, mask, nextHop]) => {
      if ([network, mask, nextHop].some((value) => parseIpv4(value) === null)) return [INVALID];
      if (toNetwork(network, mask) !== network) return ['%Inconsistent address and mask'];
      device.routes = device.routes.filter((item) => item.network !== network || item.mask !== mask || item.nextHop !== nextHop);
      device.routes.push({ network, mask, nextHop });
    },
  },
  {
    modes: ['config', 'interface'],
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
      if (target?.vlan === undefined || !/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 4094) return [INVALID];
      const vlan = Number(id);
      const isNew = !device.vlans.some((item) => item.id === vlan);
      if (isNew) {
        device.vlans.push({ id: vlan, name: `VLAN${id.padStart(4, '0')}` });
        device.vlans.sort((a, b) => a.id - b.id);
      }
      target.vlan = vlan;
      return isNew ? [`% Access VLAN does not exist. Creating vlan ${vlan}`] : [];
    },
  },
  {
    modes: ['interface'],
    pattern: 'ip address <address> <mask>',
    run: (device, [address, mask]) => {
      const target = selected(device);
      if (!target || target.vlan !== undefined || parseIpv4(address) === null || parseIpv4(mask) === null) return [INVALID];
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
  return `${hostname}${{ exec: '#', config: '(config)#', interface: '(config-if)#' }[mode]}`;
}

export function runCisco(current: CiscoDevice, input: string): CliResult<CiscoDevice> {
  const device = structuredClone(current);
  let tokens = input.split(/\s+/).filter(Boolean);
  let commands = COMMANDS.filter((command) => command.modes.includes(device.mode));
  // "do" runs a show command without leaving configuration mode.
  if (tokens[0]?.toLowerCase() === 'do' && device.mode !== 'exec') {
    tokens = tokens.slice(1);
    commands = EXEC_COMMANDS.filter((command) => command.pattern.startsWith('show'));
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
