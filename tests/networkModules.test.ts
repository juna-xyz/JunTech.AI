import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { LocalizedText } from '../src/types/index.ts';
import type { LabId } from '../src/services/network/labTypes.ts';
import { LEARN_COPY } from '../src/i18n/network/learn.ts';
import { filterModules, NETWORK_MODULES } from '../src/services/network/networkModules.ts';
import { describeSubnet, parseIpv4 } from '../src/services/network/subnetCalculator.ts';

const LAB_IDS: LabId[] = [
  'mikrotik-interface',
  'mikrotik-route',
  'mikrotik-nat',
  'cisco-interface',
  'cisco-vlan',
  'cisco-route',
];

const SOURCES = [
  '../src/services/network/networkModules.ts',
  '../src/i18n/network/learn.ts',
  '../src/components/features/network/NetworkLearnTab.tsx',
  '../src/components/features/network/NetworkModuleView.tsx',
];

const commandLines = NETWORK_MODULES.flatMap((item) => item.commands.flatMap((block) => block.lines));

function assertBothLanguages(text: LocalizedText, where: string) {
  for (const language of ['id', 'en'] as const) {
    assert.ok(text[language]?.trim(), `${where} is empty in ${language}`);
  }
}

test('has the six modules in teaching order, three per level', () => {
  assert.deepEqual(
    NETWORK_MODULES.map((item) => item.id),
    ['ipv4-subnetting', 'vlan-trunking', 'static-routing', 'mikrotik-routeros', 'cisco-ios', 'troubleshooting'],
  );
  assert.equal(filterModules('basic', 'all').length, 3);
  assert.equal(filterModules('intermediate', 'all').length, 3);
});

test('writes every text in both languages', () => {
  for (const item of NETWORK_MODULES) {
    assertBothLanguages(item.title, `${item.id} title`);
    assertBothLanguages(item.summary, `${item.id} summary`);
    for (const point of item.points) {
      assertBothLanguages(point.heading, `${item.id} heading`);
      assertBothLanguages(point.body, `${item.id} body`);
    }
    for (const block of item.commands) assertBothLanguages(block.label, `${item.id} command label`);
  }
});

test('keeps each module within its limits and linked to a real lab', () => {
  for (const item of NETWORK_MODULES) {
    assert.ok(item.points.length >= 3 && item.points.length <= 4, `${item.id} points`);
    assert.ok(item.nodes.length >= 2 && item.nodes.length <= 4, `${item.id} nodes`);
    // TopologyRow uses the node name as its key.
    assert.equal(new Set(item.nodes.map((node) => node.name)).size, item.nodes.length, `${item.id} node names`);
    assert.ok(item.commands.length >= 1 && item.commands.length <= 3, `${item.id} command blocks`);
    for (const block of item.commands) {
      assert.ok(block.lines.length > 0 && block.lines.every((line) => line.trim()), `${item.id} empty line`);
    }
    assert.ok(LAB_IDS.includes(item.labId), `${item.id} lab`);
  }
});

test('filters by level and vendor, keeps modules for any vendor, and can come up empty', () => {
  const getIds = (...filters: Parameters<typeof filterModules>) => filterModules(...filters).map((item) => item.id);
  assert.deepEqual(getIds('all', 'any'), ['ipv4-subnetting', 'static-routing']);
  assert.deepEqual(getIds('intermediate', 'cisco'), ['cisco-ios']);
  assert.deepEqual(getIds('basic', 'mikrotik'), ['ipv4-subnetting', 'static-routing']);
  assert.deepEqual(getIds('intermediate', 'any'), []);
});

test('uses only private or documentation addresses', () => {
  const texts = [
    ...commandLines,
    ...NETWORK_MODULES.flatMap((item) => [
      ...item.nodes.map((node) => node.detail ?? ''),
      ...item.points.flatMap((point) => [point.body.id, point.body.en]),
    ]),
  ];
  for (const address of texts.flatMap((text) => text.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? [])) {
    const value = parseIpv4(address);
    assert.notEqual(value, null, `${address} is not a valid address`);
    // A netmask is a run of ones followed by zeros, so its inverse plus one is a power of two.
    const inverted = ~value! >>> 0;
    if ((inverted & (inverted + 1)) === 0 || address === '0.0.0.0') continue;
    assert.match(describeSubnet(value!, 32).scope, /^(private|documentation)$/, `${address} is public`);
  }
});

test('commands name no real host', () => {
  const hosts = commandLines.flatMap((line) => line.match(/\b[a-z0-9-]+\.(?:com|net|org|id|io)\b/gi) ?? []);
  assert.ok(hosts.every((host) => host === 'example.com'), hosts.join(', '));
});

test('interface copy has the same keys in both languages', () => {
  assert.deepEqual(Object.keys(LEARN_COPY.id).sort(), Object.keys(LEARN_COPY.en).sort());
});

test('has no em dash or exclamation mark in the teaching text', () => {
  for (const file of SOURCES) {
    assert.ok(!readFileSync(new URL(file, import.meta.url), 'utf8').includes('\u2014'), `${file} has an em dash`);
  }
  const copy = Object.values(LEARN_COPY).flatMap((entry) =>
    Object.values(entry).map((value) => (typeof value === 'function' ? (value as (input: unknown) => string)(2) : value)),
  );
  assert.ok(!`${JSON.stringify(NETWORK_MODULES)}${copy.join(' ')}`.includes('!'));
});
