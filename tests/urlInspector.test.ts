import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractCandidateUrls,
  inspectSingleUrl,
  inspectUrlsInText,
  levenshteinDistance,
} from '../src/services/analyzer/urlInspector.ts';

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

test('handles bare domain inspection when allowBareDomain is true', () => {
  const urls = extractCandidateUrls('tokoped1a-promo.top/claim', true);
  assert.equal(urls.length, 1);
  const inspected = inspectUrlsInText('tokoped1a-promo.top/claim', 'id', true);
  assert.equal(inspected.length, 1);
  assert.equal(inspected[0].riskLevel, 'HIGH');
  assert.ok(inspected[0].flags.some((f) => f.type === 'BRAND_TYPOSQUAT'));
  assert.ok(inspected[0].flags.some((f) => f.type === 'RISKY_TLD'));
});

test('keeps numeric and hyphenated domain labels and query parameters together', () => {
  const url = 'news2.kelas-1.example.org?source=practice';
  const text = `Check ${url} before the meeting.`;
  assert.deepEqual(extractCandidateUrls(text, true), [{ start: 6, end: 6 + url.length, raw: url }]);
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
