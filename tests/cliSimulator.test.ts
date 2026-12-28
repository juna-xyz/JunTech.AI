import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {
  LAB_SCENARIOS,
  MAX_COMMAND_LENGTH,
  createSession,
  getScenario,
  gradeSession,
  runCommand,
  type LabSession,
} from '../src/services/network/cliSimulator.ts';
import { clearProgress, findUnsolved, loadProgress, saveSolved } from '../src/services/network/labProgress.ts';
import type { LabId } from '../src/services/network/labTypes.ts';
import { describeSubnet, parseIpv4 } from '../src/services/network/subnetCalculator.ts';

type Language = 'id' | 'en';

const LAB_IDS = LAB_SCENARIOS.map((lab) => lab.id);

const run = (session: LabSession, commands: string[], language: Language = 'id') =>
  commands.reduce((current, command) => runCommand(current, command, language), session);

const solve = (labId: LabId, commands: string[]) => gradeSession(run(createSession(labId), commands)).isSolved;

/** The lines printed for the latest command. */
function reply(session: LabSession): string[] {
  const inputAt = session.lines.map((line) => line.kind).lastIndexOf('input');
  return session.lines.slice(inputAt + 1).map((line) => line.text);
}

/** The last hint spells out the fix after a colon. Cisco lists one command per comma. */
function commandsFromHint(labId: LabId, language: Language): string[] {
  const { hints, vendor } = getScenario(labId);
  const text = hints[hints.length - 1][language];
  assert.ok(text.includes(': '), `${labId} last hint has no command`);
  const command = text.slice(text.indexOf(': ') + 2);
  return vendor === 'cisco' ? command.split(', ') : [command];
}

const ALTERNATIVES: Record<LabId, string[][]> = {
  'mikrotik-interface': [
    ['/interface/enable ether2'],
    ['/interface', 'enable 1'],
    ['/interface set [find name=ether2] disabled=no'],
    ['/int ena ether2'],
    ['/interface enable [find comment=LAN]'],
    ['/interface ethernet set [ find default-name=ether2 ] disabled=no'],
    ['/interface set 1 disabled=no'],
    ['/interface enable ether2;'],
  ],
  'mikrotik-route': [
    ['/ip/route/add gateway=198.51.100.1'],
    ['/ip', 'route', 'add dst-address=0.0.0.0/0 gateway=198.51.100.1'],
    ['/ip route add gat=198.51.100.1 distance=1 check-gateway=ping'],
    ['/ip route add gateway=198.51.100.9', '/ip route set 0 gateway=198.51.100.1'],
  ],
  'mikrotik-nat': [
    ['/ip/firewall/nat/add chain=srcnat action=masquerade out-interface=ether1'],
    ['/ip firewall nat add chain=srcnat action=masquerade src-address=192.168.10.0/24'],
    ['/ip firewall nat add chain=srcnat action=src-nat to-addresses=198.51.100.2 out-interface=ether1'],
    ['/ip firewall nat add chain=srcnat action=masquerade', '/ip firewall nat set 0 out-interface=ether1'],
    ['/ip', 'firewall', 'nat', 'add action=masquerade chain=srcnat out-interface=ether1 src-address=192.168.10.0/24'],
  ],
  'cisco-interface': [
    ['en', 'conf t', 'int g0/1', 'no shut'],
    ['conf t', 'interface GigabitEthernet 0/1', 'no shutdown', 'end'],
  ],
  'cisco-vlan': [
    ['conf t', 'int fa0/5', 'sw acc vl 20'],
    ['conf t', 'vlan 20', 'name KASIR', 'exit', 'int f0/5', 'switchport access vlan 20'],
    ['conf t', 'interface FastEthernet 0/5', 'switchport mode access', 'switchport access vlan 20', 'end'],
  ],
  'cisco-route': [
    ['conf t', 'ip ro 192.168.30.0 255.255.255.0 10.0.0.2'],
    ['conf t', 'ip route 192.168.30.0 255.255.255.0 g0/0 10.0.0.2'],
    ['conf t', 'ip route 192.168.30.0 255.255.255.0 10.0.0.2 name CABANG'],
    ['conf t', 'int g0/0', 'ip route 192.168.30.0 255.255.255.0 10.0.0.2', 'end'],
  ],
};

const WRONG_FIXES: Record<LabId, string[][]> = {
  'mikrotik-interface': [['/interface enable ether1'], ['/interface enable ether2', '/interface disable ether1']],
  'mikrotik-route': [
    ['/ip route add gateway=198.51.100.9'],
    ['/ip route add dst-address=203.0.113.0/24 gateway=198.51.100.1'],
    ['/ip route add gateway=198.51.100.1', '/ip route add gateway=198.51.100.9'],
    ['/ip route add gateway=198.51.100.1', '/interface disable ether1'],
    ['/ip route add gateway=198.51.100.1', '/ip route add dst-address=203.0.113.0/24 gateway=192.168.10.77'],
  ],
  'mikrotik-nat': [
    ['/ip firewall nat add chain=srcnat action=masquerade'],
    ['/ip firewall nat add chain=srcnat out-interface=ether2 action=masquerade'],
    ['/ip firewall nat add chain=srcnat out-interface=ether1'],
    [
      '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade',
      '/ip firewall nat add chain=srcnat action=masquerade',
    ],
    ['/ip firewall nat add chain=srcnat action=accept', '/ip firewall nat add chain=srcnat action=masquerade out-interface=ether1'],
    ['/ip firewall nat add chain=srcnat action=masquerade out-interface=ether1', '/ip address remove 0'],
  ],
  'cisco-interface': [
    ['conf t', 'int g0/0', 'shutdown'],
    ['conf t', 'int g0/1', 'no shut', 'int g0/0', 'shutdown'],
  ],
  'cisco-vlan': [
    ['conf t', 'int f0/5', 'switchport access vlan 30'],
    ['conf t', 'int f0/1', 'switchport access vlan 20'],
    ['conf t', 'int f0/5', 'switchport access vlan 20', 'shutdown'],
    ['conf t', 'int f0/5', 'switchport access vlan 20', 'int f0/1', 'shutdown'],
  ],
  'cisco-route': [
    ['conf t', 'ip route 192.168.30.0 255.255.255.0 10.0.0.1'],
    ['conf t', 'ip route 192.168.40.0 255.255.255.0 10.0.0.2'],
    ['conf t', 'ip route 192.168.30.0 255.255.255.0 10.0.0.2', 'int g0/0', 'shutdown'],
    ['conf t', 'ip route 192.168.30.0 255.255.255.0 10.0.0.2', 'ip route 192.168.30.0 255.255.255.128 10.0.0.1'],
  ],
};

/** Run right after the hinted fix, from the mode that fix leaves the device in. */
const UNDO: Record<LabId, string> = {
  'mikrotik-interface': '/interface disable ether2',
  'mikrotik-route': '/ip route remove 0',
  'mikrotik-nat': '/ip firewall nat remove 0',
  'cisco-interface': 'shutdown',
  'cisco-vlan': 'switchport access vlan 10',
  'cisco-route': 'no ip route 192.168.30.0 255.255.255.0 10.0.0.2',
};

test('there are three labs per vendor and every one starts unsolved', () => {
  assert.equal(new Set(LAB_IDS).size, 6);
  for (const vendor of ['mikrotik', 'cisco']) {
    assert.equal(LAB_SCENARIOS.filter((lab) => lab.vendor === vendor).length, 3);
  }
  for (const id of LAB_IDS) {
    const session = createSession(id);
    assert.equal(gradeSession(session).isSolved, false, id);
    assert.deepEqual(session.lines, []);
    assert.equal(session.hintsShown, 0);
  }
});

test('the command in the last hint solves its lab, in both languages', () => {
  for (const id of LAB_IDS) {
    for (const language of ['id', 'en'] as const) {
      assert.equal(solve(id, commandsFromHint(id, language)), true, `${id} ${language}`);
    }
  }
});

test('other correct ways to fix a lab are accepted too', () => {
  for (const id of LAB_IDS) {
    for (const commands of ALTERNATIVES[id]) assert.equal(solve(id, commands), true, `${id}: ${commands.join(' | ')}`);
  }
});

test('a wrong fix does not solve a lab', () => {
  for (const id of LAB_IDS) {
    for (const commands of WRONG_FIXES[id]) assert.equal(solve(id, commands), false, `${id}: ${commands.join(' | ')}`);
  }
});

test('undoing a fix makes the lab unsolved again', () => {
  for (const id of LAB_IDS) {
    const fixed = run(createSession(id), commandsFromHint(id, 'id'));
    assert.equal(gradeSession(runCommand(fixed, UNDO[id], 'id')).isSolved, false, id);
  }
});

test('unknown, incomplete, and invalid commands explain themselves and change nothing', () => {
  const cases: Array<{ labId: LabId; commands: string[]; expected: RegExp }> = [
    {
      labId: 'mikrotik-route',
      commands: ['/ip nothing', 'print', 'reboot', '/interface explode ether1'],
      expected: /^bad command name /,
    },
    { labId: 'mikrotik-route', commands: ['/ip route add', '/ip route add gateway=abc'], expected: /argument gateway/ },
    { labId: 'mikrotik-route', commands: ['/ip route remove 9', '/interface enable ether9'], expected: /no such item/ },
    { labId: 'mikrotik-nat', commands: ['/ip firewall nat add action=masquerade'], expected: /chain is not valid/ },
    { labId: 'cisco-route', commands: ['reboot', 'int g0/1', 'show running-config'], expected: /Invalid input/ },
    { labId: 'cisco-route', commands: ['show ip', 'configure', 'copy'], expected: /Incomplete command/ },
  ];
  for (const { labId, commands, expected } of cases) {
    for (const command of commands) {
      const before = createSession(labId);
      const after = runCommand(before, command, 'id');
      assert.match(reply(after).join('\n'), expected, command);
      assert.deepEqual(after.device, before.device, command);
    }
  }

  const configuring = run(createSession('cisco-interface'), ['conf t', 'int g0/1']);
  for (const command of ['ip address 10.0.0.9', 'ip address abc def', 'interface g0/9', 'ping 10.0.0.2']) {
    const after = runCommand(configuring, command, 'id');
    assert.match(reply(after).join('\n'), /Invalid input|Incomplete command/, command);
    assert.deepEqual(after.device, configuring.device, command);
  }
});

test('hints come in order, then say there are no more', () => {
  for (const id of LAB_IDS) {
    for (const language of ['id', 'en'] as const) {
      const { hints } = getScenario(id);
      let session = createSession(id);
      for (const hint of hints) {
        session = runCommand(session, 'hint', language);
        assert.deepEqual(reply(session), [hint[language]]);
        assert.equal(session.lines[session.lines.length - 1].kind, 'guide');
      }
      session = runCommand(session, 'hint', language);
      assert.equal(session.hintsShown, hints.length);
      assert.match(reply(session)[0], language === 'id' ? /^Semua petunjuk/ : /^All hints/);
      assert.deepEqual(session.device, createSession(id).device);
    }
  }
});

test('reset starts the scenario over', () => {
  for (const id of LAB_IDS) {
    const fixed = run(createSession(id), ['hint', ...commandsFromHint(id, 'id')]);
    assert.deepEqual(runCommand(fixed, 'reset', 'id'), createSession(id));
  }
});

test('clear empties the screen and keeps the work', () => {
  const session = run(createSession('mikrotik-interface'), ['hint', '/interface enable ether2']);
  const cleared = runCommand(session, 'clear', 'id');
  assert.deepEqual(cleared.lines, []);
  assert.deepEqual(cleared.device, session.device);
  assert.equal(cleared.hintsShown, 1);
  assert.ok(runCommand(cleared, 'help', 'id').lines[0].id >= session.nextLineId);
});

test('ping fails before the fix and succeeds after it', () => {
  const targets: Array<[LabId, string]> = [
    ['mikrotik-interface', '192.168.10.10'],
    ['mikrotik-route', '203.0.113.10'],
    ['cisco-interface', '192.168.10.10'],
    ['cisco-route', '192.168.30.10'],
  ];
  for (const [id, address] of targets) {
    const lost = /packet-loss=100%|0 percent \(0\/5\)/;
    const answered = /packet-loss=0%|100 percent \(5\/5\)/;
    const before = createSession(id);
    assert.match(reply(runCommand(before, `ping ${address}`, 'id')).join('\n'), lost, id);

    const fixed = run(before, commandsFromHint(id, 'id'));
    // Cisco knows ping only outside configuration mode.
    const ready = fixed.device.kind === 'cisco' ? runCommand(fixed, 'end', 'id') : fixed;
    assert.match(reply(runCommand(ready, `ping ${address}`, 'id')).join('\n'), answered, id);
  }
  // NAT does not affect traffic that starts on the router, so this lab's ping works from the start.
  assert.match(reply(runCommand(createSession('mikrotik-nat'), 'ping 203.0.113.10', 'id')).join('\n'), /packet-loss=0%/);
  assert.match(reply(runCommand(createSession('mikrotik-nat'), 'ping nowhere', 'id'))[0], /invalid value/);
});

test('the session passed in is never changed', () => {
  for (const id of LAB_IDS) {
    let session = createSession(id);
    for (const command of ['help', 'hint', ...commandsFromHint(id, 'id'), UNDO[id], 'nonsense', 'clear', 'reset']) {
      const snapshot = structuredClone(session);
      const next = runCommand(session, command, 'id');
      assert.deepStrictEqual(session, snapshot, `${id}: ${command}`);
      session = next;
    }
  }
});

test('empty input does nothing and very long input is refused', () => {
  const session = createSession('mikrotik-interface');
  assert.equal(runCommand(session, '   ', 'id'), session);

  const long = `/interface enable ether2 comment=${'x'.repeat(MAX_COMMAND_LENGTH)}`;
  const refused = runCommand(session, long, 'id');
  assert.deepEqual(reply(refused), ['Perintah terlalu panjang.']);
  assert.equal(refused.lines[0].text.length, MAX_COMMAND_LENGTH);
  assert.deepEqual(refused.device, session.device);

  const atLimit = `/interface enable ether2 comment=`.padEnd(MAX_COMMAND_LENGTH, 'x');
  assert.equal(solve('mikrotik-interface', [atLimit]), true);
});

test('the screen never keeps more than 200 lines and line ids stay unique', () => {
  const session = run(createSession('cisco-vlan'), Array<string>(80).fill('help'));
  assert.equal(session.lines.length, 200);
  assert.equal(new Set(session.lines.map((line) => line.id)).size, 200);
  assert.equal(session.lines[199].id, session.nextLineId - 1);
});

test('every scenario text exists in both languages', () => {
  for (const lab of LAB_SCENARIOS) {
    const texts = [lab.title, lab.symptom, lab.goal, ...lab.hints, ...lab.objectives.map((item) => item.label)];
    for (const text of texts) {
      assert.ok(text.id.trim(), `${lab.id} is missing Indonesian text`);
      assert.ok(text.en.trim(), `${lab.id} is missing English text`);
    }
    assert.ok(lab.brokenLink >= 0 && lab.brokenLink < lab.nodes.length - 1, lab.id);
  }
});

test('labs only use private and documentation addresses', () => {
  const found = LAB_SCENARIOS.flatMap(
    (lab) => JSON.stringify({ ...lab, device: lab.createDevice() }).match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) ?? []
  );
  const addresses = found.filter((text) => {
    const value = parseIpv4(text);
    assert.notEqual(value, null, text);
    const hostBits = ~(value ?? 0) >>> 0;
    const isMask = (hostBits & (hostBits + 1)) === 0;
    // Subnet masks and the default route are not addresses of anything.
    return !isMask && value !== 0;
  });
  assert.ok(addresses.length > 0);
  for (const address of addresses) {
    assert.match(describeSubnet(parseIpv4(address) ?? 0, 32).scope, /^(private|documentation)$/, address);
  }
});

const progressKey = 'juntech_network_progress';

function mockStorage(t: TestContext, storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
}

function mockMap(t: TestContext, values = new Map<string, string>()) {
  mockStorage(t, {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  });
  return values;
}

test('solved labs survive a round trip and can be cleared', (t) => {
  const values = mockMap(t);
  assert.deepEqual(loadProgress(), []);
  assert.deepEqual(saveSolved('cisco-vlan'), ['cisco-vlan']);
  assert.deepEqual(saveSolved('mikrotik-nat'), ['cisco-vlan', 'mikrotik-nat']);
  assert.deepEqual(loadProgress(), ['cisco-vlan', 'mikrotik-nat']);
  clearProgress();
  assert.equal(values.has(progressKey), false);
  assert.deepEqual(loadProgress(), []);
});

test('stored progress drops duplicates, unknown ids, and broken data', (t) => {
  const values = mockMap(t);
  values.set(progressKey, JSON.stringify(['cisco-vlan', 'cisco-vlan', 'nope', 7, null]));
  assert.deepEqual(loadProgress(), ['cisco-vlan']);
  assert.deepEqual(saveSolved('cisco-vlan'), ['cisco-vlan']);
  for (const bad of ['{oops', 'null', '42', '"cisco-vlan"', '{"a":1}']) {
    values.set(progressKey, bad);
    assert.deepEqual(loadProgress(), [], bad);
  }
});

test('blocked storage never crashes a lab', (t) => {
  const blocked = () => {
    throw new Error('Storage blocked');
  };
  mockStorage(t, { getItem: blocked, setItem: blocked, removeItem: blocked });
  assert.deepEqual(loadProgress(), []);
  assert.deepEqual(saveSolved('cisco-route'), ['cisco-route']);
  assert.doesNotThrow(() => clearProgress());
});

test('the next unsolved lab follows the list order and wraps around', () => {
  assert.equal(findUnsolved([])?.id, LAB_IDS[0]);
  assert.equal(findUnsolved([], LAB_IDS[0])?.id, LAB_IDS[1]);
  assert.equal(findUnsolved([], LAB_IDS[5])?.id, LAB_IDS[0]);
  assert.equal(findUnsolved(LAB_IDS.slice(1), LAB_IDS[0]), undefined);
  assert.equal(findUnsolved([...LAB_IDS]), undefined);
});

const lastReply = (labId: LabId, commands: string[]) => reply(run(createSession(labId), commands)).join('\n');

test('RouterOS accepts quoted comments and mixed menu separators, and rejects unknown actions', () => {
  const add = '/ip firewall/nat add chain=srcnat out-interface=ether1 action=masquerade comment="NAT LAN kantor"';
  assert.equal(solve('mikrotik-nat', [add]), true);
  const typo = '/ip firewall nat add chain=srcnat out-interface=ether1 action=masqerade';
  assert.equal(lastReply('mikrotik-nat', [typo]), 'input does not match any value of action');
  assert.equal(solve('mikrotik-nat', [typo]), false);
});

test('a router answers a ping on its own working ports', () => {
  assert.match(lastReply('mikrotik-nat', ['ping 192.168.10.1']), /received=1/);
  assert.match(lastReply('cisco-route', ['ping 10.0.0.1']), /100 percent/);
  assert.match(lastReply('cisco-interface', ['ping 192.168.10.1']), /0 percent/);
});

test('Cisco knows wr and do ping, and refuses an ambiguous word', () => {
  assert.match(lastReply('cisco-route', ['wr']), /\[OK\]/);
  assert.match(lastReply('cisco-route', ['conf t', 'do ping 10.0.0.2']), /100 percent/);
  assert.match(lastReply('cisco-route', ['conf t', 'int g0/0', 's']), /Ambiguous command/);
  assert.match(lastReply('cisco-route', ['conf t', 'ping 10.0.0.2']), /Invalid input/);
});

test('a ping follows the most specific route', () => {
  const routes = ['ip route 192.168.30.0 255.255.255.0 10.0.0.2', 'end'];
  const withRoute = (route: string) => lastReply('cisco-route', ['conf t', route, 'end', 'conf t', ...routes, 'ping 192.168.30.10']);
  assert.match(withRoute('ip route 192.168.30.128 255.255.255.128 10.0.0.1'), /100 percent/);
  assert.match(withRoute('ip route 192.168.30.8 255.255.255.248 10.0.0.1'), / 0 percent/);
});

test('a real command the simulation does not know says so, instead of only calling it wrong', () => {
  assert.match(lastReply('mikrotik-route', ['/export']), /simula/i);
  assert.match(lastReply('cisco-route', ['conf t', 'router ospf 1']), /simula/i);
});
