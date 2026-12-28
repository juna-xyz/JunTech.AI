import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reviewConfig, type RuleId, type Severity } from '../src/services/network/configHeuristic.ts';
import { detectVendor, parseConfig } from '../src/services/network/configParser.ts';
import { redactConfig } from '../src/services/network/configRedaction.ts';

const lines = (...rows: string[]) => rows.join('\n');
const ids = (config: string) => reviewConfig(config).findings.map((finding) => finding.id);
const evidenceOf = (config: string, id: RuleId) =>
  reviewConfig(config).findings.find((finding) => finding.id === id)?.evidence;

const filter = (...rules: string[]) => lines('/ip firewall filter', ...rules);
const service = (...rules: string[]) => lines('/ip service', ...rules);
const vty = (command: string) => lines('line vty 0 4', ` ${command}`);
const iface = (name: string, ...rows: string[]) => lines(`interface ${name}`, ...rows.map((row) => ` ${row}`), '!');

const DNS_OPEN = lines('/ip dns', 'set allow-remote-requests=yes servers=9.9.9.9');
const LAN = lines('/ip address', 'add address=192.168.88.1/24 interface=bridge1');
const UPLINK = lines('/ip dhcp-client', 'add interface=ether1');
const CISCO_LAN = iface('GigabitEthernet0/0', 'ip address 192.168.10.1 255.255.255.0');
const CISCO_ROUTE = 'ip route 0.0.0.0 0.0.0.0 203.0.113.1';

const RULES: Record<RuleId, { severity: Severity; bad: string[]; safe: string[] }> = {
  'plain-secret': {
    severity: 'high',
    bad: [
      'enable password sekolah123',
      'enable password level 15 0 sekolah123',
      'username tamu password 0 tamu123',
      'username tamu secret 0 tamu123',
      vty('password kantor'),
      lines('/ppp secret', 'add name=budi password=warungkopi'),
      lines('/interface wireless security-profiles', 'set [ find default=yes ] wpa2-pre-shared-key="kopi warung"'),
    ],
    safe: [
      'enable secret 9 $9$abc',
      'enable password 7 0822455D0A16',
      'username admin secret 9 $9$abc',
      'service password-encryption',
      vty('login local'),
      lines('/ppp secret', 'add name=budi password=""'),
      'no enable password sekolah123',
    ],
  },
  'weak-hash': {
    severity: 'high',
    bad: [
      'enable password 7 0822455D0A16',
      vty('password 7 0822455D0A16'),
      'tacacs-server key 7 0822455D0A16',
      lines('key chain RIP', ' key 1', '  key-string 7 0822455D0A16'),
    ],
    safe: [
      'enable secret 9 $9$abc',
      'enable secret 5 $1$abc',
      'username admin secret 8 $8$abc',
      'no enable password 7 0822455D0A16',
    ],
  },
  'snmp-default': {
    severity: 'high',
    bad: [
      'snmp-server community public RO',
      'snmp-server community PRIVATE RW',
      'rocommunity public',
      lines('/snmp community', 'set [ find default=yes ] name=public'),
      lines('/snmp community', 'add name="private"'),
    ],
    safe: [
      'snmp-server community K4ntor9x RO',
      'snmp-server community public123 RO',
      'no snmp-server community public',
      'rocommunity K4ntor9x',
      lines('/snmp community', 'add name=public disabled=yes'),
      lines('/user', 'add name=public group=read'),
    ],
  },
  telnet: {
    severity: 'high',
    bad: [
      vty('transport input telnet'),
      vty('transport input telnet ssh'),
      vty('transport input all'),
      service('set telnet disabled=no'),
      '/ip service enable telnet',
      'iptables -A INPUT -p tcp --dport 23 -j ACCEPT',
      'ufw allow 23/tcp',
    ],
    safe: [
      vty('transport input ssh'),
      vty('transport input none'),
      service('set telnet disabled=yes'),
      '/ip service disable telnet',
      'iptables -A INPUT -p tcp --dport 23 -j DROP',
      'iptables -A INPUT -p tcp --dport 2323 -j ACCEPT',
      'ufw deny 23',
    ],
  },
  'http-admin': {
    severity: 'medium',
    bad: ['ip http server', service('set www disabled=no'), '/ip service enable www'],
    safe: ['no ip http server', 'ip http secure-server', service('set www disabled=yes')],
  },
  'dns-open': {
    severity: 'medium',
    bad: [
      DNS_OPEN,
      lines(DNS_OPEN, filter('add action=drop chain=input in-interface=ether1 disabled=yes')),
      lines(DNS_OPEN, filter('add action=drop chain=input connection-state=invalid')),
      lines(DNS_OPEN, filter('add action=drop chain=forward in-interface=ether1')),
    ],
    safe: [
      lines('/ip dns', 'set allow-remote-requests=no'),
      lines(DNS_OPEN, filter('add action=drop chain=input in-interface=ether1')),
      lines(DNS_OPEN, filter('add chain=input action=reject in-interface-list=!LAN')),
      lines(UPLINK, DNS_OPEN, filter('add action=drop chain=input dst-port=53 in-interface=ether1 protocol=udp')),
    ],
  },
  'management-open': {
    severity: 'high',
    bad: [
      filter('add action=accept chain=input dst-port=8291 protocol=tcp'),
      filter('add chain=input action=accept protocol=tcp dst-port=22,80'),
      service('set winbox address=0.0.0.0/0'),
      lines(UPLINK, filter('add action=accept chain=input dst-port=8291 in-interface=ether1 protocol=tcp')),
      ...['connection-state=new', 'in-interface-list=!LAN', 'src-address=0.0.0.0/0'].map((limit) =>
        filter(`add action=accept chain=input dst-port=8291 protocol=tcp ${limit}`)
      ),
      filter('add chain=input dst-port=8291 protocol=tcp'),
      filter('add action=accept chain=input dst-port=1-65535 protocol=tcp'),
      filter('add action=accept chain=input protocol=tcp'),
    ],
    safe: [
      ...[
        'src-address=192.168.88.0/24',
        'src-address-list=admin',
        'in-interface=ether2',
        'in-interface-list=LAN',
        'connection-state=established,related',
        'disabled=yes',
      ].map((limit) => filter(`add action=accept chain=input dst-port=8291 protocol=tcp ${limit}`)),
      filter('add action=accept chain=input dst-port=2222 protocol=tcp'),
      filter('add action=accept chain=input dst-port=53 protocol=udp'),
      filter('add action=accept chain=forward dst-port=22 protocol=tcp'),
      filter('add action=drop chain=input dst-port=22 protocol=tcp'),
      service('set winbox address=192.168.88.0/24'),
    ],
  },
  'default-accept': {
    severity: 'high',
    bad: [
      'iptables -P INPUT ACCEPT',
      'sudo iptables -P FORWARD ACCEPT',
      ':INPUT ACCEPT [0:0]',
      'ufw disable',
      'sudo ufw default allow incoming',
    ],
    safe: [
      'iptables -P INPUT DROP',
      'iptables -P OUTPUT ACCEPT',
      ':INPUT DROP [0:0]',
      ':OUTPUT ACCEPT [0:0]',
      'ufw enable',
      'ufw default deny incoming',
      'ufw default allow outgoing',
      lines('*nat', ':INPUT ACCEPT [0:0]', ':POSTROUTING ACCEPT [0:0]', 'COMMIT'),
      lines('*filter', ':INPUT ACCEPT [0:0]', '-A INPUT -p icmp -j ACCEPT', '-A INPUT -j REJECT', 'COMMIT'),
    ],
  },
  'permit-any': {
    severity: 'medium',
    bad: [
      'access-list 101 permit ip any any',
      lines('ip access-list extended LAN', ' permit ip any any'),
      lines('ip access-list extended LAN', ' 10 permit ip any any log'),
      filter('add action=accept chain=input'),
      filter('add action=accept chain=input comment="semua boleh" disabled=no'),
      'iptables -A INPUT -j ACCEPT',
    ],
    safe: [
      'access-list 101 permit ip 192.168.1.0 0.0.0.255 any',
      'access-list 101 permit tcp any any eq 443',
      'access-list 101 deny ip any any',
      filter('add action=accept chain=input protocol=icmp'),
      filter('add action=accept chain=input disabled=yes'),
      filter('add action=drop chain=input'),
    ],
  },
  overlap: {
    severity: 'high',
    bad: [
      lines(CISCO_LAN, iface('GigabitEthernet0/1', 'ip address 192.168.10.129 255.255.255.128')),
      lines(LAN, 'add address=192.168.88.129/25 interface=ether5'),
      lines('ip addr add 10.0.0.1/24 dev eth0', 'sudo ip address add 10.0.0.2/24 dev eth1'),
    ],
    safe: [
      iface('Gi0/0', 'ip address 10.0.0.1 255.255.255.0', 'ip address 10.0.0.2 255.255.255.0 secondary'),
      lines(LAN, 'add address=192.168.88.2/24 interface=bridge1'),
      lines('ip addr add 10.0.0.1/24 dev eth0', 'ip addr add 10.0.0.2/24 dev eth0'),
      lines(LAN, 'add address=192.168.89.1/24 interface=ether5'),
      lines(LAN, 'add address=192.168.88.129/25 interface=ether5 disabled=yes'),
      lines(
        iface('Gi0/0', 'vrf forwarding A', 'ip address 10.0.0.1 255.255.255.0'),
        iface('Gi0/1', 'vrf forwarding B', 'ip address 10.0.0.1 255.255.255.0')
      ),
    ],
  },
  'nat-missing': {
    severity: 'medium',
    bad: [
      lines(LAN, UPLINK),
      lines(LAN, '/ip route', 'add gateway=203.0.113.1'),
      lines(LAN, '/interface pppoe-client', 'add add-default-route=yes interface=ether1 name=pppoe-out1'),
      lines(LAN, '/ip route', 'add dst-address=0.0.0.0/0 gateway=203.0.113.1'),
      lines(CISCO_LAN, CISCO_ROUTE),
      lines(LAN, UPLINK, '/ip firewall nat', 'add action=masquerade chain=srcnat disabled=yes'),
    ],
    safe: [
      lines(LAN, UPLINK, '/ip firewall nat', 'add action=masquerade chain=srcnat out-interface=ether1'),
      lines(LAN, UPLINK, '/ip firewall nat', 'add action=src-nat chain=srcnat to-addresses=203.0.113.2'),
      lines(CISCO_LAN, CISCO_ROUTE, 'ip nat inside source list 1 interface GigabitEthernet0/1 overload'),
      lines(iface('Gi0/0', 'ip address 203.0.113.2 255.255.255.0'), CISCO_ROUTE),
      CISCO_LAN,
      lines(LAN, '/ip route', 'add dst-address=10.5.0.0/16 gateway=192.168.88.2'),
    ],
  },
  'ssh-weak': {
    severity: 'medium',
    bad: ['ip ssh version 1', 'PermitRootLogin yes', 'PasswordAuthentication yes'],
    safe: [
      'ip ssh version 2',
      'PermitRootLogin no',
      'PermitRootLogin prohibit-password',
      'PasswordAuthentication no',
      '# PermitRootLogin yes',
    ],
  },
  'interface-down': {
    severity: 'low',
    bad: [iface('GigabitEthernet0/0', 'ip address 10.0.0.1 255.255.255.0', 'shutdown')],
    safe: [
      iface('GigabitEthernet0/0', 'ip address 10.0.0.1 255.255.255.0', 'no shutdown'),
      iface('GigabitEthernet0/2', 'shutdown'),
    ],
  },
};

test('the rule table covers every RuleId in the source', () => {
  const source = readFileSync(new URL('../src/services/network/configHeuristic.ts', import.meta.url), 'utf8');
  const union = source.match(/export type RuleId =([^;]+);/)?.[1] ?? '';
  const declared = [...union.matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.ok(declared.length > 0);
  assert.deepEqual(Object.keys(RULES).sort(), declared.sort());
});

for (const [name, { severity, bad, safe }] of Object.entries(RULES)) {
  const id = name as RuleId;
  test(`rule ${id}: triggers on the mistake and stays quiet on the safe variant`, () => {
    for (const config of bad) {
      const finding = reviewConfig(config).findings.find((item) => item.id === id);
      assert.ok(finding, `expected ${id} for:\n${config}`);
      assert.equal(finding.severity, severity);
      assert.equal(finding.evidence.length === 0, id === 'nat-missing', config);
    }
    for (const config of safe) assert.ok(!ids(config).includes(id), `unexpected ${id} for:\n${config}`);
  });
}

test('detects the vendor, and calls prose unknown', () => {
  const cases = {
    mikrotik: [lines('# 2026-12-20 by RouterOS 7.16', LAN), '/ip/address/add address=10.0.0.1/24 interface=ether2'],
    cisco: [lines('hostname R1', CISCO_LAN, vty('transport input ssh'))],
    linux: [
      lines('*filter', ':INPUT DROP [0:0]', '-A INPUT -i lo -j ACCEPT', 'COMMIT'),
      lines('PermitRootLogin no', 'PasswordAuthentication no'),
      'ip addr add 10.0.0.1/24 dev eth0',
    ],
    unknown: ['', 'Halo, tolong jelaskan kenapa internet di rumah saya lambat sekali.'],
  };
  for (const [vendor, configs] of Object.entries(cases)) {
    for (const config of configs) {
      assert.equal(detectVendor(config), vendor, config);
      assert.equal(reviewConfig(config).vendor, vendor, config);
    }
  }
});

test('words inside comments, description, and remark never trigger a rule', () => {
  const configs = [
    lines(
      'hostname R1',
      '! enable password sekolah123',
      '! snmp-server community public RO',
      'interface GigabitEthernet0/0',
      ' description enable password 7 0822455D0A16 transport input telnet',
      ' ip address 10.0.0.1 255.255.255.0',
      ' no shutdown',
      '!',
      'ip access-list extended LAN',
      ' remark permit ip any any and password=abc'
    ),
    lines(
      '# set telnet disabled=no password=abc',
      '/ip address',
      'add address=10.0.0.1/24 comment="telnet password=abc" interface=ether2',
      service('set ssh comment="telnet password=abc" disabled=no', 'set telnet comment=www disabled=yes'),
      filter('add action=drop chain=input comment="action=accept dst-port=8291" in-interface=ether1')
    ),
    lines(
      '# iptables -P INPUT ACCEPT',
      '  # PermitRootLogin yes',
      '; password=abc',
      'iptables -P INPUT DROP'
    ),
  ];
  for (const config of configs) assert.deepEqual(reviewConfig(config).findings, [], config);
});

test('keeps the RouterOS menu for each command, in every way of writing a path', () => {
  const expected = [
    { scope: 'ip address', text: 'add address=10.0.0.1/24 interface=ether2' },
    { scope: 'ip service', text: 'set telnet disabled=no' },
  ];
  const forms = [
    lines('/ip address', expected[0].text, '/ip service', expected[1].text),
    lines(`/ip address ${expected[0].text}`, `/ip service ${expected[1].text}`),
    lines(`/ip/address/${expected[0].text}`, `/ip/service/${expected[1].text}`),
    lines('/ip/address', expected[0].text, '/ip/service', expected[1].text),
  ];
  for (const config of forms) {
    const { vendor, statements } = parseConfig(config);
    assert.equal(vendor, 'mikrotik', config);
    assert.deepEqual(statements.map(({ scope, text }) => ({ scope, text })), expected, config);
    assert.deepEqual(ids(config), ['telnet'], config);
  }
  // The same command means something else in another menu.
  assert.ok(!ids(lines('/ip dns', 'set telnet disabled=no')).includes('telnet'));
  assert.ok(
    !ids(lines(LAN, '/ip firewall address-list', 'add address=192.168.88.5/24 list=admin')).includes('overlap')
  );
});

test('joins wrapped lines and reports the line each command starts on', () => {
  const config = lines(
    '/ip firewall filter',
    'add action=accept chain=input dst-port=8291 \\',
    '    protocol=tcp \\',
    '    src-address=192.168.88.0/24',
    'add action=accept chain=input dst-port=\\',
    '    22 protocol=tcp',
    '/ip service',
    'set telnet \\',
    '    disabled=no'
  );
  assert.deepEqual(
    parseConfig(config).statements.map(({ line, text }) => [line, text]),
    [
      [2, 'add action=accept chain=input dst-port=8291 protocol=tcp src-address=192.168.88.0/24'],
      [5, 'add action=accept chain=input dst-port=22 protocol=tcp'],
      [8, 'set telnet disabled=no'],
    ]
  );
  // The source limit sits on the fourth line and still belongs to the first rule.
  assert.deepEqual(evidenceOf(config, 'management-open')?.map((item) => item.line), [5]);
  assert.deepEqual(evidenceOf(config, 'telnet'), [{ line: 8, text: 'set telnet' }]);
});

test('text that only quotes a config, and rules for outgoing traffic, never trigger a rule', () => {
  const quiet = [
    lines('hostname R1', 'banner motd ^C', 'enable password bukanpassword', 'transport input telnet', '^C'),
    '-A OUTPUT -p tcp --dport 23 -j ACCEPT',
    'ufw allow from 192.168.1.0/24 to any port 23',
    lines('enable password 8Ry2YjIyt7RRXU24 encrypted', 'interface GigabitEthernet0/0', ' nameif outside'),
  ];
  for (const config of quiet) assert.deepEqual(ids(config), [], config);
});

test('another vendor is called unknown instead of being judged by Cisco rules', () => {
  const huawei = lines('interface GigabitEthernet0/0/1', ' undo shutdown', '#', 'user-interface vty 0 4', ' protocol inbound telnet');
  assert.equal(detectVendor(huawei), 'unknown');
});

test('evidence line numbers match the pasted text, with CRLF and a private key above', () => {
  const rows = [
    'hostname R1',
    '-----BEGIN RSA PRIVATE KEY-----',
    'MIIEowIBAAKCAQEA0RAHASIA',
    'c2VrdWxhaC1yYWhhc2lh',
    '-----END RSA PRIVATE KEY-----',
    'username tamu password 0 \\',
    'interface GigabitEthernet0/0',
    ' ip address 10.0.0.1 255.255.255.0',
    ' shutdown',
    '!',
    'ip http server',
  ];
  const report = reviewConfig(rows.join('\n'));
  assert.deepEqual(reviewConfig(rows.join('\r\n')), report);
  assert.deepEqual(evidenceOf(rows.join('\r\n'), 'http-admin'), [{ line: 11, text: 'ip http server' }]);
  assert.deepEqual(evidenceOf(rows.join('\r\n'), 'interface-down'), [{ line: 9, text: 'shutdown' }]);

  const wrapped = [
    '/ppp secret',
    'add name=budi password=\\',
    '    "kopi\\',
    '    warung"',
    '/ip service',
    'set telnet disabled=no',
  ];
  for (const config of [wrapped.join('\n'), wrapped.join('\r\n')]) {
    assert.deepEqual(evidenceOf(config, 'plain-secret'), [{ line: 2, text: 'add name=budi password=***' }]);
    assert.deepEqual(evidenceOf(config, 'telnet'), [{ line: 6, text: 'set telnet disabled=no' }]);
  }
});

test('evidence never contains a secret, and lists five lines at most', () => {
  const config = lines(
    'hostname R1',
    'enable password RAHASIA1',
    'username tamu password 0 RAHASIA2',
    'enable secret 0 RAHASIA3',
    'tacacs-server key 7 RAHASIA4',
    'snmp-server community public RO',
    'snmp-server community RAHASIA5 RW',
    'line vty 0 4',
    ' password RAHASIA6',
    ' password 7 RAHASIA7',
    ' transport input telnet',
    ...Array.from({ length: 7 }, (_, index) => `username user${index} password 0 RAHASIA${index}`)
  );
  const report = reviewConfig(config);
  assert.ok(report.findings.length >= 4);
  assert.doesNotMatch(JSON.stringify(report), /RAHASIA/);
  assert.equal(evidenceOf(config, 'plain-secret')?.length, 5);
});

test('sorts findings from high to low', () => {
  const config = lines(
    'ip http server',
    iface('Gi0/0', 'ip address 10.0.0.1 255.255.255.0', 'shutdown'),
    'access-list 101 permit ip any any',
    vty('transport input telnet'),
    'snmp-server community public RO'
  );
  const severities = reviewConfig(config).findings.map((finding) => finding.severity);
  assert.deepEqual(severities, ['high', 'high', 'medium', 'medium', 'low']);
});

test('clean configurations give no findings', () => {
  const cisco = lines(
    'hostname R1',
    'service password-encryption',
    'enable secret 9 $9$abc',
    'username admin privilege 15 secret 9 $9$def',
    'ip ssh version 2',
    'no ip http server',
    'ip http secure-server',
    'snmp-server community K4ntor9x RO 10',
    iface('GigabitEthernet0/0', 'ip address 192.168.10.1 255.255.255.0', 'ip nat inside', 'no shutdown'),
    iface('GigabitEthernet0/1', 'ip address 203.0.113.2 255.255.255.252', 'ip nat outside', 'no shutdown'),
    'ip nat inside source list 1 interface GigabitEthernet0/1 overload',
    CISCO_ROUTE,
    'access-list 1 permit 192.168.10.0 0.0.0.255',
    lines('line vty 0 4', ' login local', ' transport input ssh'),
    'end'
  );
  const mikrotik = lines(
    '# 2026-12-20 10:00:00 by RouterOS 7.16',
    LAN,
    UPLINK,
    DNS_OPEN,
    filter(
      'add action=accept chain=input connection-state=established,related',
      'add action=accept chain=input src-address=192.168.88.0/24 dst-port=8291 protocol=tcp',
      'add action=drop chain=input in-interface-list=!LAN'
    ),
    lines('/ip firewall nat', 'add action=masquerade chain=srcnat out-interface=ether1'),
    service('set telnet disabled=yes', 'set www disabled=yes', 'set winbox address=192.168.88.0/24'),
    lines('/snmp community', 'set [ find default=yes ] disabled=yes name=public')
  );
  const linux = lines(
    '*filter',
    ':INPUT DROP [0:0]',
    ':FORWARD DROP [0:0]',
    ':OUTPUT ACCEPT [0:0]',
    '-A INPUT -i lo -j ACCEPT',
    '-A INPUT -p tcp -s 192.168.1.0/24 --dport 22 -j ACCEPT',
    'COMMIT',
    'PermitRootLogin no',
    'PasswordAuthentication no',
    'ip addr add 192.168.1.10/24 dev eth0'
  );
  for (const config of [cisco, mikrotik, linux, '', 'halo ini bukan konfigurasi']) {
    assert.deepEqual(reviewConfig(config).findings, [], config);
  }
});

test('long and hostile input finishes well under one second', () => {
  const inputs: Record<string, string> = {
    'repeated tokens': 'a=b password '.repeat(923),
    'repeated keywords': 'password '.repeat(1333),
    'hyphen chain': 'a-'.repeat(6000),
    'key entries': 'key 1 '.repeat(2000),
    'port options': '--dport 23 '.repeat(1090),
    'only quotes': '"'.repeat(12_000),
    'quote and backslashes': `password="${'\\'.repeat(11_990)}`,
    'backslash-newline pairs': '\\\n'.repeat(6000),
    'wrapped RouterOS': `/ip address\n${'add \\\n'.repeat(1997)}`,
    'key markers': '-----BEGIN A-----'.repeat(700),
    'many addresses': 'ip addr add 10.0.0.1/8 dev a\n'.repeat(413),
    'blank lines': '\n'.repeat(12_000),
    'blank lines with spaces': ' \r\n'.repeat(4000),
    'one long word': 'a'.repeat(12_000),
    'one long line of spaces': ' '.repeat(12_000),
    'link markers': '://a:'.repeat(2400),
    'escaped quotes': `password=${'\\"'.repeat(5990)}`,
    'secret keywords': 'secret key '.repeat(1090),
    'standby words': 'standby '.repeat(1500),
    'snmp menus': '/snmp community\n'.repeat(750),
    'names without a value': 'password-key_'.repeat(920),
    'inline notes': `iptables ${' #'.repeat(5990)}`,
  };
  for (const [name, input] of Object.entries(inputs)) {
    assert.ok(input.length <= 12_000, name);
    const start = performance.now();
    reviewConfig(input);
    const elapsed = performance.now() - start;
    assert.ok(elapsed < 750, `${name} took ${Math.round(elapsed)}ms`);
  }
});

// Every value that must disappear holds "RAHASIA1", sometimes split by a wrapped line.
const SECRET_MARKER = /RAHA|SIA1/;
const HIDDEN_SECRETS: string[] = [
  // MikroTik
  '/ppp secret\nadd name=budi password=RAHASIA1',
  '/ip ipsec identity\nadd peer=p1 secret="RAHASIA1 dua"',
  '/interface wireless security-profiles\nset [ find default=yes ] wpa2-pre-shared-key=RAHASIA1',
  'set wpa-pre-shared-key=\\\n    "RAHASIA1 dua"',
  'set wpa2-pre-shared-key="RAHA\\\n    SIA1"',
  'add password=RAHA\\\n  SIA1 name=budi',
  'add password="a\\"RAHASIA1"',
  '/interface wireguard\nadd name=wg0 private-key="RAHASIA1="',
  '/interface wireguard peers\nadd preshared-key="RAHASIA1=" public-key="abc="',
  '/radius\nadd address=10.0.0.1 secret=RAHASIA1',
  '/snmp community\nadd name=RAHASIA1',
  '/snmp/community/add name="RAHASIA1 dua"',
  '/snmp community add authentication-password=RAHASIA1 encryption-password=RAHASIA1',
  '/routing ospf interface-template\nadd auth=md5 auth-key=RAHASIA1',
  '/interface wifi security\nadd passphrase=RAHASIA1',
  '/system script\nadd source="/user set admin password=\\"RAHASIA1\\""',
  // Cisco
  'enable password RAHASIA1',
  'enable secret 5 RAHASIA1',
  'enable secret level 15 5 RAHASIA1',
  'enable algorithm-type scrypt secret RAHASIA1',
  'username a privilege 15 password 7 RAHASIA1',
  'username a secret 9 RAHASIA1',
  'line vty 0 4\n password RAHASIA1',
  'tacacs-server key RAHASIA1',
  'radius server AAA\n key 7 RAHASIA1',
  'radius-server host 10.0.0.5 auth-port 1812 key RAHASIA1',
  'crypto isakmp key RAHASIA1 address 10.1.1.1',
  'crypto isakmp key 6 RAHASIA1 address 10.1.1.1',
  ' pre-shared-key address 0.0.0.0 0.0.0.0 key RAHASIA1',
  'key chain RIP\n key 1\n  key-string 7 RAHASIA1',
  ' neighbor 10.1.1.1 password 7 RAHASIA1',
  ' ip ospf authentication-key 7 RAHASIA1',
  ' ip ospf message-digest-key 1 md5 7 RAHASIA1',
  'ntp authentication-key 1 md5 RAHASIA1 7',
  ' ppp chap password 0 RAHASIA1',
  ' ppp pap sent-username budi password 0 RAHASIA1',
  'ip ftp password RAHASIA1',
  ' isis password RAHASIA1',
  'snmp-server community RAHASIA1 RW',
  'snmp-server community "RAHASIA1 dua" RO',
  'snmp-server host 10.0.0.5 RAHASIA1',
  'snmp-server host 10.0.0.5 version 2c RAHASIA1',
  'snmp-server host 10.0.0.5 traps version 2c RAHASIA1',
  // SNMPv3
  'snmp-server user u g v3 auth md5 RAHASIA1 priv des RAHASIA1',
  'snmp-server user u g v3 auth sha RAHASIA1 priv aes 128 RAHASIA1',
  'snmp-server user u g v3 auth sha-256 RAHASIA1 priv 3des RAHASIA1',
  // WireGuard, wpa_supplicant, hostapd, and other files
  '[Interface]\nPrivateKey = RAHASIA1=\nAddress = 10.8.0.1/24',
  '[Peer]\nPresharedKey = RAHASIA1=',
  'network={\n  ssid="warung"\n  psk="RAHASIA1 dua"\n}',
  'psk=RAHASIA1',
  'password="RAHASIA1"',
  'private_key_passwd="RAHASIA1"',
  'sae_password="RAHASIA1"',
  'wpa_passphrase=RAHASIA1',
  '"password": "RAHASIA1"',
  'Password: RAHASIA1',
  'PASSWORD=RAHASIA1',
  // Key blocks and whole-line notes
  '-----BEGIN RSA PRIVATE KEY-----\nRAHASIA1\nRAHASIA1\n-----END RSA PRIVATE KEY-----\nhostname R1',
  '-----BEGIN RSA PRIVATE KEY-----\nRAHASIA1\nRAHASIA1',
  '-----BEGIN OpenVPN Static key V1-----\nRAHASIA1\n-----END OpenVPN Static key V1-----',
  '# catatan RAHASIA1',
  ' ! catatan RAHASIA1',
  '; catatan RAHASIA1',
];

test('hides every known secret format, keeps the line count, and changes nothing the second time', () => {
  for (const input of HIDDEN_SECRETS) {
    for (const config of [input, input.replaceAll('\n', '\r\n')]) {
      const once = redactConfig(config);
      assert.doesNotMatch(once.text, SECRET_MARKER, JSON.stringify(config));
      assert.equal(once.text.split('\n').length, config.split('\n').length, JSON.stringify(config));
      assert.deepEqual(redactConfig(once.text), { text: once.text, secrets: 0, addresses: 0 }, JSON.stringify(config));
    }
  }
});

test('leaves alone what is not a secret or a public address', () => {
  const kept = [
    'key chain RIP\n key 1\n  accept-lifetime 00:00:00 Jan 1 2026 infinite',
    'crypto key generate rsa modulus 2048',
    'crypto key zeroize rsa',
    'service password-encryption\nno service password-recovery',
    'security passwords min-length 8',
    'ip address 10.0.0.1 255.255.255.0\nip address 172.16.1.1 255.255.255.252 secondary',
    'network 192.168.1.0 0.0.0.255 area 0\nip route 0.0.0.0 0.0.0.0 203.0.113.1',
    '100.64.0.1 127.0.0.1 169.254.1.1 192.0.2.10 198.51.100.7 224.0.0.5 0.0.0.3 255.255.255.128',
    'ipv6 address 2001:db8::1/64\nipv6 address fe80::1 link-local\nipv6 address fd00::1/64',
    'mac-address=2C:C8:1B:AA:BB:CC',
    'snmp-server community public RO\nsnmp-server community private RW\nrocommunity public',
    'snmp-server host 10.0.0.5 version 2c public',
    '/snmp community\nset [ find default=yes ] name=public\nadd name="private"',
    'PublicKey = abc123=\npublic-key="abc123="',
  ];
  for (const config of kept) assert.deepEqual(redactConfig(config), { text: config, secrets: 0, addresses: 0 });
});

test('replaces each public address with one stable label and counts it', () => {
  const config = lines(
    'ip address 45.77.10.2 255.255.255.252',
    'ip route 0.0.0.0 0.0.0.0 45.77.10.1',
    'ntp server 8.8.8.8',
    'logging host 45.77.10.2',
    'ipv6 route ::/0 2404:6800:4003::200E',
    'ipv6 address 2404:6800:4003::200e/64'
  );
  const once = redactConfig(config);
  assert.deepEqual(once, {
    text: lines(
      'ip address PUBLIC-IP-1 255.255.255.252',
      'ip route 0.0.0.0 0.0.0.0 PUBLIC-IP-2',
      'ntp server PUBLIC-IP-3',
      'logging host PUBLIC-IP-1',
      'ipv6 route ::/0 PUBLIC-IP-4',
      'ipv6 address PUBLIC-IP-4/64'
    ),
    secrets: 0,
    addresses: 4,
  });
  assert.deepEqual(redactConfig(once.text), { text: once.text, secrets: 0, addresses: 0 });
});

const COMMAND_FORMS: Array<[name: string, input: string]> = [
  ['community starting with "private-"', 'snmp-server community private-RAHASIA1 RW'],
  ['community starting with "public@"', 'snmp-server community public@RAHASIA1 RO'],
  ['net-snmp community starting with "private."', 'rocommunity private.RAHASIA1'],
  ['RouterOS community starting with "private-"', '/snmp community add name=private-RAHASIA1'],
  ['trap host community starting with "public-"', 'snmp-server host 10.0.0.5 version 2c public-RAHASIA1'],
  ['trap host behind a VRF', 'snmp-server host 10.0.0.5 vrf MGMT version 2c RAHASIA1'],
  ['RouterOS trap-community', '/snmp set enabled=yes trap-community=RAHASIA1'],
  ['RouterOS community wrapped after name=', '/snmp community\nadd name=\\\n    RAHASIA1'],
  ['RouterOS quoted community wrapped inside', '/snmp community\nadd name="kantor \\\n    RAHASIA1"'],
  ['RouterOS management-protection-key', 'add management-protection-key="RAHASIA1"'],
  ['RouterOS tcp-md5-key', '/routing bgp connection add tcp-md5-key=RAHASIA1'],
  ['RouterOS script with a spaced password', 'add source="/user set a password=\\"kopi RAHASIA1\\""'],
  ['IKEv2 pre-shared-key', 'crypto ikev2 keyring KR\n peer P\n  pre-shared-key RAHASIA1'],
  ['IKEv2 pre-shared-key local', '  pre-shared-key local RAHASIA1'],
  ['Cisco master key', 'key config-key password-encrypt RAHASIA1'],
  ['Cisco wpa-psk', ' wpa-psk ascii 7 RAHASIA1'],
  ['HSRP plain authentication', ' standby 1 authentication RAHASIA1'],
  ['EIGRP hmac authentication', '  authentication mode hmac-sha-256 RAHASIA1'],
  ['NTP sha1 key', 'ntp authentication-key 1 sha1 RAHASIA1'],
  ['SNMPv3 aes-128', 'snmp-server user u g v3 auth sha a priv aes-128 RAHASIA1'],
  ['net-snmp createUser', 'createUser admin SHA "RAHASIA1" AES "RAHASIA1"'],
  ['net-snmp com2sec', 'com2sec notConfigUser default RAHASIA1'],
  ['wpa_supplicant WEP key', 'wep_key0="RAHASIA1"'],
  ['password inside a URL', 'archive\n path ftp://admin:RAHASIA1@10.0.0.9/cfg'],
  ['net-snmp trapsink', 'trapsink 10.0.0.1 RAHASIA1'],
  ['ASA passwd', 'passwd RAHASIA1 encrypted'],
  ['NetworkManager psk', 'nmcli con modify kantor wifi-sec.psk RAHASIA1'],
  ['Arista sha512', 'username a secret sha512 RAHASIA1'],
  ['community with a type number', 'snmp-server community 7 RAHASIA1 RO'],
  ['SNMPv3 des56', 'snmp-server user u g v3 auth sha a priv des56 RAHASIA1'],
  ['secret_key', 'secret_key=RAHASIA1'],
  ['SIM pin', 'pin="RAHASIA1"'],
  ['NHRP authentication', ' ip nhrp authentication RAHASIA1'],
  ['FortiGate psksecret', 'set psksecret ENC RAHASIA1=='],
  ['YAML password with spaces', '      password: kopi RAHASIA1'],
  ['hostapd passphrase with spaces', 'wpa_passphrase=kopi RAHASIA1'],
  ['description that mentions a password', ' description password kopi RAHASIA1'],
  ['Junos community', 'set snmp community RAHASIA1 authorization read-only'],
  ['Junos community block', 'snmp {\n    community RAHASIA1 {\n        authorization read-only;\n    }\n}'],
  ['FortiOS community', 'config system snmp community\n    edit 1\n        set name "RAHASIA1"\n    next\nend'],
  ['FortiOS SNMPv3 password', 'set auth-pwd ENC RAHASIA1'],
  ['FortiOS IS-IS password', 'set auth-password-l1 RAHASIA1'],
  ['NX-OS HSRP text authentication', '  authentication text RAHASIA1'],
  ['Huawei community', 'snmp-agent community read cipher RAHASIA1'],
  ['Huawei plain community', 'snmp-agent community write RAHASIA1'],
  ['LDAP bind password', 'bindpw RAHASIA1'],
  ['XML element', '<pre-shared-key>RAHASIA1</pre-shared-key>'],
  ['user password hash', 'username budi hash RAHASIA1'],
  ['Aruba mgmt-user', 'mgmt-user admin root RAHASIA1hash'],
  ['Huawei SNMPv3', 'snmp-agent usm-user v3 u1 g1 authentication-mode sha cipher RAHASIA1 privacy-mode aes128 cipher RAHASIA1'],
  ['Huawei routing password', ' rip authentication-mode simple RAHASIA1'],
  ['pfSense hash element', '<bcrypt-hash>$2b$RAHASIA1</bcrypt-hash>'],
  ['XML secret on its own line', '<password>\n  RAHASIA1\n</password>'],
  ['OpenVPN inline login', '<auth-user-pass>\nbudi\nRAHASIA1\n</auth-user-pass>'],
  ['netplan tunnel keys', '      key:\n        private: RAHASIA1=\n        shared: RAHASIA1='],
  ['hostapd roaming key', 'r0kh=02:01:02:03:04:05 r0kh-1.example.com RAHASIA1000102'],
  ['hostapd user file', '"budi"  MD5  "RAHASIA1"  [2]'],
  ['FreeRADIUS user', 'budi Cleartext-Password := "RAHASIA1"'],
  ['RouterOS script variable', ':global ddnspass "RAHASIA1"'],
  ['Telegram bot address', '/tool fetch url="https://api.telegram.org/bot123456:RAHASIA1abc/sendMessage" keep-result=no'],
  ['token in a query string', '/tool fetch url="https://x.example/update\\?token=RAHASIA1&host=a"'],
  ['Authorization header', 'http-header-field="Authorization: Bearer RAHASIA1"'],
  ['container variable', '/container envs add key=DB_PASSWORD value=RAHASIA1 name=e'],
  ['MACsec keys', '/interface macsec add cak=RAHASIA1 ckn=RAHASIA1'],
  ['banner with a password', 'banner motd ^C\nWifi tamu pass RAHASIA1\n^C'],
  ['single quotes with a space', "set interfaces pppoe pppoe0 authentication password 'RAHASIA1 dua'"],
  ['OpenWrt key', "\toption key 'RAHASIA1 dua'"],
  ['strongSwan secret', '10.0.0.1 10.0.0.2 : PSK "RAHASIA1 dua"'],
  ['chap-secrets line', 'budi pppd RAHASIA1 *'],
  ['htpasswd line', 'budi:$apr1$RAHASIA1/abc'],
  ['curl login', 'curl -u admin:RAHASIA1 http://10.0.0.1/'],
  ['sshpass', 'sshpass -p RAHASIA1 ssh a@10.0.0.1'],
  ['camelCase JSON', '{"apiKey":"RAHASIA1","adminPassword":"RAHASIA1"}'],
  ['YAML block value', 'password: |\n  RAHASIA1'],
  ['Indonesian label', 'kata sandi: RAHASIA1'],
  ['value on the next line', 'Password:\nRAHASIA1'],
  ['no-break space', 'password\u00a0RAHASIA1'],
  ['PuTTY key', 'PuTTY-User-Key-File-3: ssh-ed25519\nPrivate-Lines: 1\nRAHASIA1abc\nPrivate-MAC: RAHASIA1'],
];
for (const [name, input] of COMMAND_FORMS) {
  test(`hides the secret in: ${name}`, () => {
    const once = redactConfig(input);
    assert.doesNotMatch(once.text, SECRET_MARKER);
    assert.equal(once.text.split('\n').length, input.split('\n').length);
    assert.deepEqual(redactConfig(once.text), { text: once.text, secrets: 0, addresses: 0 });
  });
}

test('keeps lines that only look like the newer secret forms', () => {
  const harmless = [
    'set snmp community public authorization read-only',
    'snmp-agent community read public',
    'set policy-options community PELANGGAN members 65000:100',
    'set community 65000:100',
    'crypto isakmp policy 1\n hash sha256',
    'config system interface\n    edit "wan"\n        set name "wan-utama"\n    next\nend',
    '<interface><name>wan</name></interface>',
  ];
  for (const config of harmless) assert.deepEqual(redactConfig(config), { text: config, secrets: 0, addresses: 0 });
});

test('hides the secret for every keyword, type, and position', () => {
  const keywords = [
    'enable password', 'enable secret', 'username budi privilege 15 password', 'username budi secret', 'tacacs-server key',
    'radius-server host 10.0.0.5 key', 'crypto isakmp key', 'key-string', 'neighbor 10.0.0.1 password', 'ppp chap password',
    'ip ospf authentication-key', 'ip ospf message-digest-key 1 md5', 'ntp authentication-key 5 md5', 'pre-shared-key',
    'wpa-psk ascii', 'snmp-server community', 'standby 2 authentication', 'ip nhrp authentication', 'server 10.0.0.9 key',
  ];
  const secrets = ['RAHASIA1', '"RAHASIA1 dua"', 'RAHASIA1=', 'a.RAHASIA1', 'public-RAHASIA1', '$1$RAHASIA1/x', '7RAHASIA1'];
  for (const keyword of keywords) {
    for (const type of ['', '0 ', '5 ', '7 ', '15 ']) {
      for (const secret of secrets) {
        for (const suffix of ['', ' ', ' RO 10', ' address 10.0.0.7', ' privilege 15']) {
          const input = ` ${keyword} ${type}${secret}${suffix}`;
          const once = redactConfig(input);
          assert.doesNotMatch(once.text, SECRET_MARKER, input);
          assert.equal(redactConfig(once.text).text, once.text, input);
        }
      }
    }
  }
});

test('hides a secret that is itself a number or a command word', () => {
  const cases: Array<[input: string, expected: string]> = [
    ['enable password 123', 'enable password ***'],
    ['enable password 0 123', 'enable password ***'],
    ['enable password secret', 'enable password ***'],
    ['username budi password level privilege 15', 'username budi password *** privilege 15'],
    ['crypto isakmp key 123 address 10.0.0.7', 'crypto isakmp key *** address 10.0.0.7'],
    ['snmp-server community 7 RO', 'snmp-server community *** RO'],
  ];
  for (const [input, expected] of cases) assert.equal(redactConfig(input).text, expected);
});

const EDGE_CASES: Array<[name: string, check: () => void]> = [
  ['www-ssl is HTTPS, not plain HTTP', () => {
    assert.ok(!ids(service('set www-ssl disabled=no')).includes('http-admin'));
  }],
  ['community "public-kantor" is not a default name', () => {
    assert.ok(!ids('snmp-server community public-kantor RO').includes('snmp-default'));
    assert.ok(!ids(lines('/snmp community', 'add name=public-monitor')).includes('snmp-default'));
  }],
  ['a numbered ACL remark triggers nothing', () => {
    assert.deepEqual(ids('access-list 10 remark password 7 lama sudah diganti'), []);
    assert.deepEqual(ids(lines('ip access-list extended LAN', ' 10 remark password=lama')), []);
  }],
  ['a BGP neighbor description triggers nothing', () => {
    assert.deepEqual(ids(' neighbor 10.0.0.1 description password 7 lama'), []);
  }],
  ['a Linux inline comment triggers nothing', () => {
    assert.deepEqual(ids('iptables -A INPUT -p tcp --dport 22 -j ACCEPT # bukan --dport 23 -j ACCEPT'), []);
    assert.deepEqual(ids('iptables -A INPUT -i lo -j ACCEPT # password=lama'), []);
  }],
  ['a RouterOS comment with escaped quotes triggers nothing', () => {
    assert.deepEqual(ids(lines('/ip address', 'add comment="ganti \\"password=lama\\" nanti" interface=ether1')), []);
  }],
  ['a disabled service is not open', () => {
    assert.ok(!ids(service('set telnet address=0.0.0.0/0 disabled=yes')).includes('management-open'));
  }],
  ['a disabled DHCP client is not an uplink', () => {
    assert.ok(!ids(lines(LAN, UPLINK.replace('ether1', 'ether1 disabled=yes'))).includes('nat-missing'));
  }],
  ['a shutdown interface with two addresses is listed once', () => {
    const config = iface(
      'Gi0/0',
      'ip address 10.0.0.1 255.255.255.0',
      'ip address 10.0.1.1 255.255.255.0 secondary',
      'shutdown'
    );
    assert.equal(evidenceOf(config, 'interface-down')?.length, 1);
  }],
  ['sudo ufw allow 23 opens telnet', () => {
    assert.ok(ids('sudo ufw allow 23').includes('telnet'));
  }],
  ['a multiport rule can open telnet', () => {
    assert.ok(ids('iptables -A INPUT -p tcp -m multiport --dports 22,23 -j ACCEPT').includes('telnet'));
  }],
  ['accept-all with a log-prefix is still accept-all', () => {
    assert.ok(ids(filter('add action=accept chain=input log=yes log-prefix=masuk')).includes('permit-any'));
  }],
  ['"/ppp secret add" keeps its verb', () => {
    assert.equal(redactConfig('/ppp secret add name=a password=x').text, '/ppp secret add name=a password=***');
  }],
  ['"password encryption aes" holds no secret', () => {
    assert.equal(redactConfig('password encryption aes').text, 'password encryption aes');
  }],
  ['an accept rule for the internet side is open, not limited', () => {
    assert.deepEqual(ids(filter('add action=accept chain=input in-interface-list=WAN dst-port=8291 protocol=tcp')), ['management-open']);
    assert.deepEqual(ids(filter('add action=accept chain=input in-interface-list=WAN')), ['permit-any']);
  }],
];
for (const [name, check] of EDGE_CASES) test(name, check);
