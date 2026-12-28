import type { LocalizedText } from '../../types/index.ts';
import { CISCO_LABS } from './ciscoLabs.ts';
import { getCiscoPrompt, runCisco } from './ciscoCli.ts';
import type { LabDevice, LabId, LabScenario } from './labTypes.ts';
import { MIKROTIK_LABS } from './mikrotikLabs.ts';
import { getMikrotikPrompt, runMikrotik } from './mikrotikCli.ts';
import { parseIpv4 } from './subnetCalculator.ts';

export const LAB_SCENARIOS: LabScenario[] = [...MIKROTIK_LABS, ...CISCO_LABS];
export const MAX_COMMAND_LENGTH = 200;
const MAX_LINES = 200;

export interface TerminalLine {
  id: number;
  kind: 'input' | 'output' | 'guide';
  /** Shown before typed commands. */
  prompt?: string;
  text: string;
}

export interface LabSession {
  labId: LabId;
  device: LabDevice;
  lines: TerminalLine[];
  hintsShown: number;
  nextLineId: number;
}

type Language = keyof LocalizedText;

const COPY = {
  id: {
    help: [
      'Perintah bantuan di simulasi ini:',
      '  hint   petunjuk berikutnya',
      '  reset  ulangi skenario dari awal',
      '  clear  bersihkan layar',
      '  ping   uji alamat, contoh: ping 10.0.0.2',
    ],
    mikrotik: [
      'Yang bisa dicoba di MikroTik:',
      '  /interface print | enable <nama> | disable <nama>',
      '  /ip address print | add | set <nomor> | remove <nomor>',
      '  /ip route print | add | set <nomor> | remove <nomor>',
      '  /ip firewall nat print | add | set <nomor> | remove <nomor>',
    ],
    cisco: [
      'Yang bisa dicoba di Cisco:',
      '  show ip interface brief, show vlan brief, show ip route',
      '  configure terminal, interface <nama>, exit, end',
      '  shutdown, no shutdown, ip address, switchport access vlan',
      '  vlan <id>, name <text>',
      '  ip route <jaringan> <mask> <next-hop>',
    ],
    noMoreHints: 'Semua petunjuk sudah ditampilkan. Perintah lengkapnya ada di petunjuk terakhir.',
    tooLong: 'Perintah terlalu panjang.',
    unknown: 'Simulasi ini hanya mengenal sebagian perintah asli. Ketik help untuk melihat daftarnya.',
  },
  en: {
    help: [
      'Helper commands in this simulation:',
      '  hint   the next hint',
      '  reset  restart the scenario',
      '  clear  clear the screen',
      '  ping   test an address, for example: ping 10.0.0.2',
    ],
    mikrotik: [
      'What you can try on MikroTik:',
      '  /interface print | enable <name> | disable <name>',
      '  /ip address print | add | set <number> | remove <number>',
      '  /ip route print | add | set <number> | remove <number>',
      '  /ip firewall nat print | add | set <number> | remove <number>',
    ],
    cisco: [
      'What you can try on Cisco:',
      '  show ip interface brief, show vlan brief, show ip route',
      '  configure terminal, interface <name>, exit, end',
      '  shutdown, no shutdown, ip address, switchport access vlan',
      '  vlan <id>, name <text>',
      '  ip route <network> <mask> <next-hop>',
    ],
    noMoreHints: 'All hints are shown. The last one contains the full command.',
    tooLong: 'The command is too long.',
    unknown: 'This simulation knows only some of the real commands. Type help to see the list.',
  },
} satisfies Record<Language, unknown>;

export function getScenario(id: LabId): LabScenario {
  const scenario = LAB_SCENARIOS.find((item) => item.id === id);
  if (!scenario) throw new Error(`Unknown lab: ${id}`);
  return scenario;
}

export function createSession(labId: LabId): LabSession {
  return { labId, device: getScenario(labId).createDevice(), lines: [], hintsShown: 0, nextLineId: 0 };
}

export function getPrompt(device: LabDevice): string {
  return device.kind === 'mikrotik' ? getMikrotikPrompt(device) : getCiscoPrompt(device);
}

export interface GradedObjective {
  id: string;
  label: LocalizedText;
  isMet: boolean;
}

/** Looks only at the resulting configuration, so any correct way to get there passes. */
export function gradeSession({ labId, device }: LabSession): { objectives: GradedObjective[]; isSolved: boolean } {
  const objectives = getScenario(labId).objectives.map((item) => ({
    id: item.id,
    label: item.label,
    isMet: item.isMet(device),
  }));
  return { objectives, isSolved: objectives.every((item) => item.isMet) };
}

function append(session: LabSession, lines: Array<Omit<TerminalLine, 'id'>>): LabSession {
  const added = lines.map((line, index) => ({ ...line, id: session.nextLineId + index }));
  return {
    ...session,
    lines: [...session.lines, ...added].slice(-MAX_LINES),
    nextLineId: session.nextLineId + added.length,
  };
}

/** A router always answers on its own working ports. */
function ownsAddress(device: LabDevice, address: string): boolean {
  if (device.kind === 'cisco') return device.interfaces.some((item) => item.address === address && !item.shutdown);
  return device.addresses.some(
    (item) =>
      item.address.split('/')[0] === address &&
      device.interfaces.some((port) => port.name === item.interface && !port.disabled)
  );
}

function ping(session: LabSession, address: string): string[] {
  if (parseIpv4(address) === null) {
    return [session.device.kind === 'cisco' ? '% Unrecognized host or address, or protocol not running.' : 'invalid value for argument address'];
  }
  const isReachable =
    ownsAddress(session.device, address) || getScenario(session.labId).canReach(session.device, address);
  if (session.device.kind === 'cisco') {
    return [
      `Sending 5, 100-byte ICMP Echos to ${address}, timeout is 2 seconds:`,
      isReachable ? '!!!!!' : '.....',
      `Success rate is ${isReachable ? '100 percent (5/5)' : '0 percent (0/5)'}`,
    ];
  }
  return isReachable
    ? [`${address}  56  64  3ms`, 'sent=1 received=1 packet-loss=0%']
    : [`${address}  timeout`, 'sent=1 received=0 packet-loss=100%'];
}

export function runCommand(session: LabSession, rawInput: string, language: Language): LabSession {
  const input = rawInput.trim();
  if (!input) return session;
  const copy = COPY[language];
  const prompt = getPrompt(session.device);
  const reply = (texts: string[], kind: 'output' | 'guide' = 'output', next: LabSession = session) =>
    append(next, [{ kind: 'input', prompt, text: input.slice(0, MAX_COMMAND_LENGTH) }, ...texts.map((text) => ({ kind, text }))]);

  if (input.length > MAX_COMMAND_LENGTH) return reply([copy.tooLong], 'guide');

  const words = input.toLowerCase().split(/\s+/);
  const isDoPing = session.device.kind === 'cisco' && words[0] === 'do' && words[1] === 'ping';
  const [word, ...rest] = isDoPing ? words.slice(1) : words;
  switch (word) {
    case 'help':
    case '?':
      return reply([...copy.help, ...copy[session.device.kind]], 'guide');
    case 'hint': {
      const hint = getScenario(session.labId).hints[session.hintsShown];
      return hint
        ? reply([hint[language]], 'guide', { ...session, hintsShown: session.hintsShown + 1 })
        : reply([copy.noMoreHints], 'guide');
    }
    case 'reset':
      return createSession(session.labId);
    case 'clear':
      return { ...session, lines: [] };
    case 'ping':
    case '/ping':
      // Cisco configuration modes only know "do ping", so the interpreter below reports the error.
      if (session.device.kind === 'mikrotik' || session.device.mode === 'exec' || isDoPing) {
        const values = rest.map((value) => value.replace(/^address=/, ''));
        return reply(ping(session, values.find((value) => parseIpv4(value) !== null) ?? rest[0] ?? ''));
      }
  }

  const { device, output } =
    session.device.kind === 'mikrotik' ? runMikrotik(session.device, input) : runCisco(session.device, input);
  const answered = reply(output, 'output', { ...session, device });
  // The command may be right on a real router, so say that the limit is on this side.
  const isUnknown = /^(?:bad command name|expected end of command|% Invalid input)/.test(output[0] ?? '');
  return isUnknown ? append(answered, [{ kind: 'guide', text: copy.unknown }]) : answered;
}
