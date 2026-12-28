import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeSubnet,
  formatIpv4,
  parseCidr,
  parseIpv4,
  parsePrefix,
  planVlsm,
  prefixForHosts,
  rangesOverlap,
  type VlsmNeed,
  type VlsmPlan,
} from '../src/services/network/subnetCalculator.ts';

const ip = (text: string): number => {
  const value = parseIpv4(text);
  assert.notEqual(value, null, `${text} should parse`);
  return value as number;
};
const subnet = (address: string, prefix: number) => describeSubnet(ip(address), prefix);
const range = (address: string, prefix: number) => ({ ip: ip(address), prefix });
const plan = (cidr: string, needs: VlsmNeed[]): VlsmPlan => {
  const [address, prefix] = cidr.split('/');
  return planVlsm(ip(address), Number(prefix), needs);
};
const placed = (result: VlsmPlan) =>
  result.allocations.map((item) => [item.name, item.subnet && `${item.subnet.network}/${item.subnet.prefix}`]);

test('parses dotted addresses and formats them back', () => {
  assert.equal(parseIpv4('0.0.0.0'), 0);
  assert.equal(parseIpv4('192.168.10.37'), 3232238117);
  assert.equal(parseIpv4('255.255.255.255'), 4294967295);
  assert.equal(parseIpv4('  10.0.0.1 \n'), 167772161);
  for (const text of ['0.0.0.0', '8.8.8.8', '128.0.0.1', '255.255.255.254']) {
    assert.equal(formatIpv4(ip(text)), text);
  }
});

test('rejects bad octets, leading zeros, missing parts, and inner whitespace', () => {
  const bad = [
    '',
    '   ',
    '256.0.0.1',
    '1.2.3.999',
    '-1.0.0.0',
    '1e1.0.0.0',
    '0x10.0.0.1',
    'a.b.c.d',
    '010.0.0.1',
    '10.00.0.1',
    '10.0.0.01',
    '10.0.0',
    '10.0.0.0.1',
    '10..0.1',
    '10.0.0.',
    '10. 0.0.1',
    '10,0,0,1',
    '10.0.0.1/24',
  ];
  for (const text of bad) assert.equal(parseIpv4(text), null, JSON.stringify(text));
});

test('parses prefixes with or without the slash', () => {
  assert.equal(parsePrefix('0'), 0);
  assert.equal(parsePrefix('/32'), 32);
  assert.equal(parsePrefix(' /24 '), 24);
  for (const text of ['', '/', '33', '-1', '2.5', '100', '//24', 'abc']) {
    assert.equal(parsePrefix(text), null, JSON.stringify(text));
  }
});

test('parses CIDR notation and rejects a missing or extra part', () => {
  assert.deepEqual(parseCidr('10.0.0.5/20'), { ip: ip('10.0.0.5'), prefix: 20 });
  assert.deepEqual(parseCidr('  192.168.1.0/24\n'), { ip: ip('192.168.1.0'), prefix: 24 });
  for (const text of ['10.0.0.0', '10.0.0.0/', '/24', '10.0.0.0/33', '10.0.0.0/8/1', '10.0.0.0//8', '010.0.0.0/8']) {
    assert.equal(parseCidr(text), null, JSON.stringify(text));
  }
});

test('describes a /24', () => {
  const info = subnet('192.168.10.37', 24);
  assert.equal(info.address, '192.168.10.37');
  assert.equal(info.network, '192.168.10.0');
  assert.equal(info.broadcast, '192.168.10.255');
  assert.equal(info.mask, '255.255.255.0');
  assert.equal(info.wildcard, '0.0.0.255');
  assert.equal(info.firstHost, '192.168.10.1');
  assert.equal(info.lastHost, '192.168.10.254');
  assert.equal(info.totalAddresses, 256);
  assert.equal(info.usableHosts, 254);
});

test('describes a /26 and a /30 inside an octet', () => {
  const quarter = subnet('192.168.10.100', 26);
  assert.deepEqual(
    [quarter.network, quarter.firstHost, quarter.lastHost, quarter.broadcast, quarter.mask, quarter.wildcard],
    ['192.168.10.64', '192.168.10.65', '192.168.10.126', '192.168.10.127', '255.255.255.192', '0.0.0.63']
  );
  assert.equal(quarter.usableHosts, 62);

  const link = subnet('10.0.0.5', 30);
  assert.deepEqual(
    [link.network, link.firstHost, link.lastHost, link.broadcast, link.mask],
    ['10.0.0.4', '10.0.0.5', '10.0.0.6', '10.0.0.7', '255.255.255.252']
  );
  assert.equal(link.usableHosts, 2);
});

test('gives a /31 two hosts and a /32 one host, with no broadcast', () => {
  const pair = subnet('10.0.0.5', 31);
  assert.deepEqual([pair.network, pair.firstHost, pair.lastHost], ['10.0.0.4', '10.0.0.4', '10.0.0.5']);
  assert.equal(pair.broadcast, null);
  assert.equal(pair.totalAddresses, 2);
  assert.equal(pair.usableHosts, 2);

  const single = subnet('10.0.0.5', 32);
  assert.deepEqual([single.network, single.firstHost, single.lastHost], ['10.0.0.5', '10.0.0.5', '10.0.0.5']);
  assert.equal(single.broadcast, null);
  assert.equal(single.mask, '255.255.255.255');
  assert.equal(single.wildcard, '0.0.0.0');
  assert.equal(single.totalAddresses, 1);
  assert.equal(single.usableHosts, 1);
});

test('describes a /0 as the whole address space', () => {
  const info = subnet('192.168.10.37', 0);
  assert.equal(info.network, '0.0.0.0');
  assert.equal(info.broadcast, '255.255.255.255');
  assert.equal(info.mask, '0.0.0.0');
  assert.equal(info.wildcard, '255.255.255.255');
  assert.equal(info.firstHost, '0.0.0.1');
  assert.equal(info.lastHost, '255.255.255.254');
  assert.equal(info.totalAddresses, 4294967296);
  assert.equal(info.usableHosts, 4294967294);
});

test('stays unsigned at the top of the address space', () => {
  const info = subnet('255.255.255.254', 30);
  assert.deepEqual(
    [info.network, info.firstHost, info.lastHost, info.broadcast],
    ['255.255.255.252', '255.255.255.253', '255.255.255.254', '255.255.255.255']
  );
  assert.equal(subnet('255.255.255.255', 32).network, '255.255.255.255');
  assert.equal(subnet('255.255.255.255', 1).network, '128.0.0.0');
});

test('names the scope on both edges of every special range', () => {
  const cases: Array<[scope: string, addresses: string[]]> = [
    ['private', ['10.0.0.0', '10.255.255.255', '172.16.0.0', '172.31.255.255', '192.168.0.0', '192.168.255.255']],
    ['loopback', ['127.0.0.0', '127.0.0.1', '127.255.255.255']],
    ['link-local', ['169.254.0.0', '169.254.255.255']],
    ['shared', ['100.64.0.0', '100.127.255.255']],
    ['documentation', ['192.0.2.0', '198.51.100.255', '203.0.113.10']],
    ['multicast', ['224.0.0.0', '239.255.255.255']],
    ['reserved', ['0.0.0.0', '0.255.255.255', '192.0.0.0', '192.88.99.1', '198.18.0.0', '198.19.255.255', '240.0.0.0', '255.255.255.255']],
    [
      'public',
      [
        '1.0.0.0',
        '8.8.8.8',
        '9.255.255.255',
        '11.0.0.0',
        '172.15.255.255',
        '172.32.0.0',
        '192.167.255.255',
        '192.169.0.0',
        '100.63.255.255',
        '100.128.0.0',
        '169.253.255.255',
        '169.255.0.0',
        '128.0.0.0',
        '192.0.3.0',
        '198.17.255.255',
        '198.20.0.0',
        '223.255.255.255',
      ],
    ],
  ];
  for (const [scope, addresses] of cases) {
    for (const address of addresses) assert.equal(subnet(address, 24).scope, scope, address);
  }
});

test('names the historical class from the first octet', () => {
  const cases = { '0.0.0.0': 'A', '127.0.0.1': 'A', '128.0.0.0': 'B', '191.255.0.0': 'B', '192.0.0.0': 'C' };
  const rest = { '223.255.255.0': 'C', '224.0.0.1': 'D', '239.0.0.0': 'D', '240.0.0.0': 'E', '255.0.0.0': 'E' };
  for (const [address, expected] of Object.entries({ ...cases, ...rest })) {
    assert.equal(subnet(address, 8).addressClass, expected, address);
  }
});

test('writes the address and mask as dotted binary', () => {
  const info = subnet('192.168.10.37', 26);
  assert.equal(info.addressBinary, '11000000.10101000.00001010.00100101');
  assert.equal(info.maskBinary, '11111111.11111111.11111111.11000000');
  assert.equal(subnet('0.0.0.0', 0).maskBinary, '00000000.00000000.00000000.00000000');
  assert.equal(subnet('255.255.255.255', 32).maskBinary, '11111111.11111111.11111111.11111111');
});

test('detects overlapping ranges in either order', () => {
  const overlapping: Array<[string, number, string, number]> = [
    ['10.0.0.0', 24, '10.0.0.128', 25],
    ['10.0.0.1', 32, '10.0.0.1', 32],
    ['0.0.0.0', 0, '255.255.255.255', 32],
    ['192.168.10.77', 24, '192.168.10.0', 30],
  ];
  const apart: Array<[string, number, string, number]> = [
    ['10.0.0.0', 24, '10.0.1.0', 24],
    ['10.0.0.0', 25, '10.0.0.128', 25],
    ['10.0.0.1', 32, '10.0.0.2', 32],
    ['127.255.255.255', 1, '128.0.0.0', 1],
  ];
  for (const [first, firstPrefix, second, secondPrefix] of overlapping) {
    assert.equal(rangesOverlap(range(first, firstPrefix), range(second, secondPrefix)), true, first);
    assert.equal(rangesOverlap(range(second, secondPrefix), range(first, firstPrefix)), true, second);
  }
  for (const [first, firstPrefix, second, secondPrefix] of apart) {
    assert.equal(rangesOverlap(range(first, firstPrefix), range(second, secondPrefix)), false, first);
    assert.equal(rangesOverlap(range(second, secondPrefix), range(first, firstPrefix)), false, second);
  }
});

test('picks the smallest block for a host count, never below /30', () => {
  const cases: Array<[hosts: number, prefix: number | null]> = [
    [1, 30],
    [2, 30],
    [3, 29],
    [254, 24],
    [255, 23],
    [2 ** 32 - 2, 0],
    [2 ** 32 - 1, null],
    [2 ** 32, null],
  ];
  for (const [hosts, prefix] of cases) assert.equal(prefixForHosts(hosts), prefix, String(hosts));
});

test('VLSM places the largest need first in contiguous, aligned blocks', () => {
  const needs: VlsmNeed[] = [
    { name: 'Server', hosts: 10 },
    { name: 'Staff', hosts: 50 },
    { name: 'Lab', hosts: 25 },
  ];
  const before = structuredClone(needs);
  const result = plan('192.168.10.0/24', needs);

  assert.deepEqual(placed(result), [
    ['Staff', '192.168.10.0/26'],
    ['Lab', '192.168.10.64/27'],
    ['Server', '192.168.10.96/28'],
  ]);
  assert.equal(result.fits, true);
  assert.equal(result.usedAddresses, 112);
  assert.equal(result.totalAddresses, 256);

  let next = ip('192.168.10.0');
  for (const { subnet: block, hosts } of result.allocations) {
    assert.ok(block);
    assert.equal(ip(block.network), next);
    assert.equal(ip(block.network) % block.totalAddresses, 0);
    assert.ok(block.usableHosts >= hosts);
    next += block.totalAddresses;
  }
  assert.deepEqual(needs, before, 'the input keeps its order and values');
});

test('VLSM marks only the needs that have no room', () => {
  const late = plan('192.168.10.0/24', [
    { name: 'A', hosts: 100 },
    { name: 'B', hosts: 100 },
    { name: 'C', hosts: 50 },
  ]);
  assert.equal(late.fits, false);
  assert.deepEqual(placed(late), [
    ['A', '192.168.10.0/25'],
    ['B', '192.168.10.128/25'],
    ['C', null],
  ]);
  assert.equal(late.usedAddresses, 256);

  // A need that is too big is skipped, and the smaller ones after it still get blocks.
  const early = plan('192.168.10.0/25', [
    { name: 'Huge', hosts: 200 },
    { name: 'Lab', hosts: 50 },
    { name: 'Server', hosts: 10 },
  ]);
  assert.equal(early.fits, false);
  assert.deepEqual(placed(early), [
    ['Huge', null],
    ['Lab', '192.168.10.0/26'],
    ['Server', '192.168.10.64/28'],
  ]);
  assert.equal(early.usedAddresses, 80);

  const impossible = plan('10.0.0.0/0', [{ name: 'Everyone', hosts: 2 ** 32 }]);
  assert.equal(impossible.fits, false);
  assert.equal(impossible.allocations[0].subnet, null);
});

test('VLSM starts at the network address of a parent typed mid-block', () => {
  const result = plan('192.168.10.77/24', [{ name: 'Staff', hosts: 50 }]);
  assert.deepEqual(placed(result), [['Staff', '192.168.10.0/26']]);
  assert.equal(result.usedAddresses, 64);
});

test('VLSM has no room inside a /31 or /32 parent', () => {
  for (const [cidr, total] of [['10.0.0.0/31', 2], ['10.0.0.1/32', 1]] as const) {
    const result = plan(cidr, [{ name: 'Link', hosts: 1 }]);
    assert.equal(result.fits, false, cidr);
    assert.equal(result.allocations[0].subnet, null, cidr);
    assert.equal(result.usedAddresses, 0, cidr);
    assert.equal(result.totalAddresses, total, cidr);
  }
});

test('VLSM can fill a block that ends at the top of the address space', () => {
  const result = plan('255.255.255.0/24', [
    { name: 'A', hosts: 126 },
    { name: 'B', hosts: 126 },
    { name: 'C', hosts: 1 },
  ]);
  assert.deepEqual(placed(result), [
    ['A', '255.255.255.0/25'],
    ['B', '255.255.255.128/25'],
    ['C', null],
  ]);
  assert.equal(result.allocations[1].subnet?.broadcast, '255.255.255.255');
  assert.equal(result.usedAddresses, 256);
});
