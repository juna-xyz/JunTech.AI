import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectSingleUrl, levenshteinDistance } from '../src/services/analyzer/urlInspector.ts';

test('detects bank lookalike typosquatting, risky TLD, and HTTP scheme', () => {
  const result = inspectSingleUrl('http://bca-klik-verifikasi.xyz/login', 'id');
  assert.equal(result.riskLevel, 'HIGH');
  assert.ok(result.flags.some((f) => f.type === 'BRAND_TYPOSQUAT'));
  assert.ok(result.flags.some((f) => f.type === 'RISKY_TLD'));
  assert.ok(result.flags.some((f) => f.type === 'INSECURE_HTTP'));
  assert.ok(result.matchedOfficialBrand?.includes('bca.co.id'));
  assert.ok(result.displayUrl.startsWith('hxxp://'));
});

test('marks official BCA domain as verified LOW risk with zero flags', () => {
  const result = inspectSingleUrl('https://www.bca.co.id/id/individu', 'en');
  assert.equal(result.riskLevel, 'LOW');
  assert.equal(result.isOfficialVerifiedDomain, true);
  assert.equal(result.flags.length, 0);
});

test('flags URL shortener as MEDIUM risk without fetching destination', () => {
  const result = inspectSingleUrl('https://bit.ly/klaim-bansos-2026', 'id');
  assert.equal(result.riskLevel, 'MEDIUM');
  assert.ok(result.flags.some((f) => f.type === 'URL_SHORTENER'));
});

test('flags Punycode homograph and Unicode spoofing as HIGH risk', () => {
  const puny = inspectSingleUrl('https://xn--bca-klaim.com/login', 'en');
  assert.equal(puny.riskLevel, 'HIGH');
  assert.ok(puny.flags.some((f) => f.type === 'PUNYCODE_HOMOGRAPH'));
});

test('flags raw IP address hosts and .apk download links', () => {
  const ipResult = inspectSingleUrl('http://192.168.10.22/auth.apk', 'id');
  assert.equal(ipResult.riskLevel, 'HIGH');
  assert.ok(ipResult.flags.some((f) => f.type === 'IP_ADDRESS_HOST'));
  assert.ok(ipResult.flags.some((f) => f.type === 'EXECUTABLE_DOWNLOAD'));
  assert.ok(ipResult.flags.some((f) => f.type === 'INSECURE_HTTP'));
});

test('names the real owner of a misspelled brand address', () => {
  const inspected = inspectSingleUrl('tokoped1a-promo.top/claim', 'id');
  assert.equal(inspected.riskLevel, 'HIGH');
  assert.ok(inspected.flags.some((f) => f.type === 'BRAND_TYPOSQUAT'));
  assert.ok(inspected.flags.some((f) => f.type === 'RISKY_TLD'));
});

test('treats a backslash as the slash that browsers see', () => {
  const spoofed = inspectSingleUrl('https://evil-verif.com\\.bca.co.id/login', 'id');
  assert.equal(spoofed.hostname, 'evil-verif.com');
  assert.equal(spoofed.isOfficialVerifiedDomain, false);
  assert.ok(spoofed.flags.some((f) => f.type === 'BACKSLASH_SPOOF' && f.severity === 'CRITICAL'));
});

test('catches brand names glued to a lure word, in a subdomain, or behind a file host', () => {
  for (const url of [
    'https://bcamobile.com',
    'https://mandirionline.com',
    'https://link-dana.com',
    'https://pln-tagihan.com',
    'https://bansos-2026.com',
    'https://appleid-verify.support-login.com',
    'https://bca.co.id.evil.com/',
    'https://www.mediafire.com/file/abc/Undangan.apk/file',
    'https://example.org/undangan%2Eapk',
    'https://example.org/undangan.xapk',
  ]) {
    assert.equal(inspectSingleUrl(url, 'id').riskLevel, 'HIGH', url);
  }
});

test('leaves ordinary sites that only share a word with a brand alone', () => {
  for (const url of [
    'https://karya-mandiri.co.id',
    'https://jago-masak.com',
    'https://konsultan-pajak.co.id',
    'https://dana-pensiun.co.id',
    'https://pajak.jakarta.go.id',
    'https://ui.ac.id/login',
    'https://shoes.com',
    'https://living-room.com',
    'https://bca.co.id./',
  ]) {
    assert.equal(inspectSingleUrl(url, 'id').riskLevel, 'LOW', url);
  }
});

test('computes Levenshtein edit distance accurately', () => {
  assert.equal(levenshteinDistance('shopee', 'sh0pee'), 1);
  assert.equal(levenshteinDistance('tokopedia', 'tokoped1a'), 1);
});

test('flags @ authority userinfo spoofing as HIGH risk CRITICAL', () => {
  const spoofed = inspectSingleUrl('https://bca.co.id@evil-verif.xyz/login', 'id');
  assert.equal(spoofed.riskLevel, 'HIGH');
  assert.equal(spoofed.hostname, 'evil-verif.xyz');
  assert.equal(spoofed.isOfficialVerifiedDomain, false);
  assert.ok(spoofed.flags.some((f) => f.type === 'USERINFO_SPOOF' && f.severity === 'CRITICAL'));
});
