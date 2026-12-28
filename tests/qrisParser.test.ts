import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQrisPayloadWithCrc,
  compareMerchantName,
  computeCrc16Ccitt,
  parseQrisPayload,
} from '../src/services/qris/qrisParser.ts';
import { analyzeQrPayload } from '../src/services/qris/qrAnalyzer.ts';
import { QRIS_SAMPLE_PRESETS } from '../src/services/qris/qrisSamples.ts';
import { formatQrisWhatsAppWarning } from '../src/services/qris/qrisShareFormatter.ts';

test('computes standard CRC-16/CCITT-FALSE checksum ("123456789" -> "29B1")', () => {
  assert.equal(computeCrc16Ccitt('123456789'), '29B1');
});

test('parses valid static QRIS preset with valid CRC, acquirer, MCC, criteria, and city', () => {
  const validPreset = QRIS_SAMPLE_PRESETS.find((p) => p.id === 'qris-valid-warung');
  assert.ok(validPreset);

  const parsed = parseQrisPayload(validPreset.payload);
  assert.ok(parsed);
  assert.equal(parsed.crcValid, true);
  assert.equal(parsed.crcDeclared, parsed.crcComputed);
  assert.equal(parsed.initiationMethod, 'STATIC');
  assert.equal(parsed.merchantName, 'WARUNG KOPI NUSANTARA');
  assert.equal(parsed.merchantCity, 'BANDUNG');
  assert.equal(parsed.countryCode, 'ID');
  assert.equal(parsed.currencyCode, '360');
  assert.equal(parsed.mcc, '5814');
  assert.equal(parsed.criteria, 'UMI');
  assert.equal(parsed.acquirers[0]?.acquirerName, 'GoPay');
  assert.equal(parsed.nmid, 'ID1026000012345');

  const report = analyzeQrPayload(validPreset.payload, 'id');
  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.riskLevel, 'LOW');
  assert.ok(report.flags.some((f) => f.id === 'qris-static-sticker-note'));
});

test('flags invalid CRC-16 tampered QRIS payload as HIGH risk CRITICAL', () => {
  const validPreset = QRIS_SAMPLE_PRESETS[0];
  const corrupted = `${validPreset.payload.slice(0, -4)}0000`;

  const report = analyzeQrPayload(corrupted, 'id');
  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.riskLevel, 'HIGH');
  assert.equal(report.qris?.crcValid, false);
  assert.ok(report.flags.some((f) => f.id === 'qris-invalid-crc' && f.severity === 'CRITICAL'));
});

test('rejects data after a matching CRC tag', () => {
  const payload = `${QRIS_SAMPLE_PRESETS[0].payload}610540115`;
  const report = analyzeQrPayload(payload);

  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.qris?.crcValid, false);
  assert.equal(report.riskLevel, 'HIGH');
  assert.ok(report.flags.some((flag) => flag.id === 'qris-invalid-structure'));
});

test('flags incomplete payment data even when the checksum matches', () => {
  const payload = buildQrisPayloadWithCrc('00020101021126310011ID.CO.BCA.W02121234000000005911TOKO CONTOH');
  const report = analyzeQrPayload(payload, 'en');

  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.qris?.crcValid, true);
  assert.equal(report.riskLevel, 'HIGH');
  assert.ok(report.flags.some((flag) => flag.id === 'qris-invalid-structure'));
});

test('treats a truncated QRIS format marker as incomplete payment data', () => {
  const report = analyzeQrPayload('000201', 'en');
  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.riskLevel, 'HIGH');
});

test('flags static QRIS with pre-filled locked transaction amount as MEDIUM risk WARNING', () => {
  const swapPreset = QRIS_SAMPLE_PRESETS.find((p) => p.id === 'qris-sticker-swap');
  assert.ok(swapPreset);

  const report = analyzeQrPayload(swapPreset.payload, 'id');
  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.riskLevel, 'MEDIUM');
  assert.equal(report.qris?.crcValid, true);
  assert.equal(report.qris?.transactionAmount, 150000);
  assert.ok(report.flags.some((f) => f.id === 'qris-static-fixed-amount' && f.severity === 'WARNING'));
});

test('supports dynamic QRIS (Tag 01 = 12) without static-fixed-amount warning', () => {
  const dynamicBody =
    '00020101021226370011ID.CO.BCA.W0118936000140000012345020412345204581253033605405500005802ID5912RESTO PADANG6007JAKARTA';
  const payload = buildQrisPayloadWithCrc(dynamicBody);
  const report = analyzeQrPayload(payload, 'en');

  assert.equal(report.payloadType, 'QRIS_EMVCO');
  assert.equal(report.qris?.initiationMethod, 'DYNAMIC');
  assert.equal(report.qris?.crcValid, true);
  assert.equal(report.riskLevel, 'LOW');
  assert.ok(!report.flags.some((f) => f.id === 'qris-static-fixed-amount'));
  assert.ok(report.flags.some((f) => f.id === 'qris-dynamic-pos-note'));
});

test('compares physical store/mosque name against QRIS Tag 59 accurately', () => {
  const exact = compareMerchantName('Warung Kopi Nusantara', 'WARUNG KOPI NUSANTARA', 'id');
  assert.equal(exact.status, 'MATCH');

  const mismatch = compareMerchantName('Masjid Al-Ikhlas Bandung', 'PERORANGAN RESTORASI JAYA', 'id');
  assert.equal(mismatch.status, 'MISMATCH');

  const genericTrap = compareMerchantName('Masjid Al-Ikhlas', 'MASJID BERKAH PRIBADI', 'id');
  assert.notEqual(genericTrap.status, 'MATCH');
});

test('classifies Quishing URL QR including @ userinfo spoofing without opening links', () => {
  const report = analyzeQrPayload('https://bca.co.id@evil-qris.xyz/login.apk', 'id');
  assert.equal(report.payloadType, 'URL_LINK');
  assert.equal(report.riskLevel, 'HIGH');
  assert.ok(report.urlInspection);
  assert.ok(report.urlInspection.flags.some((f) => f.type === 'USERINFO_SPOOF'));
  assert.ok(report.urlInspection.flags.some((f) => f.type === 'EXECUTABLE_DOWNLOAD'));
  assert.ok(report.safePreview.startsWith('hxxps://'));
});

test('classifies dangerous non-HTTP QR schemes (WIFI, intent, SMSTO, javascript)', () => {
  const wifi = analyzeQrPayload('WIFI:T:WPA;S:FREE_KAFE_WIFI_5G;P:gratis2026;;', 'id');
  assert.equal(wifi.payloadType, 'DANGEROUS_SCHEME');
  assert.equal(wifi.riskLevel, 'MEDIUM');

  const intent = analyzeQrPayload('intent://verify#Intent;scheme=https;package=com.fake.app;end', 'en');
  assert.equal(intent.payloadType, 'DANGEROUS_SCHEME');
  assert.equal(intent.riskLevel, 'HIGH');

  const sms = analyzeQrPayload('SMSTO:081200001234:KIRIM_TOKEN', 'id');
  assert.equal(sms.payloadType, 'DANGEROUS_SCHEME');
  assert.equal(sms.riskLevel, 'MEDIUM');

  const js = analyzeQrPayload('javascript:alert(1)', 'en');
  assert.equal(js.payloadType, 'DANGEROUS_SCHEME');
  assert.equal(js.riskLevel, 'HIGH');
});

test('formats WhatsApp alerts without including payment data or location names', () => {
  const swapPreset = QRIS_SAMPLE_PRESETS.find((p) => p.id === 'qris-sticker-swap');
  assert.ok(swapPreset);
  const report = analyzeQrPayload(swapPreset.payload, 'id');
  const mismatch = compareMerchantName('Masjid Al-Ikhlas Bandung', report.qris?.merchantName || '', 'id');
  const waText = formatQrisWhatsAppWarning(report, mismatch);

  assert.ok(waText.includes('RISIKO TINGGI'));
  assert.match(waText, /Nama merchant QRIS berbeda/);
  assert.ok(!waText.includes('PERORANGAN RESTORASI JAYA'));
  assert.ok(!waText.includes('Masjid Al-Ikhlas Bandung'));
  assert.ok(!waText.includes('ID1026000098765'));
  assert.ok(!waText.includes('9360091530000098765'));
});

test('keeps web addresses and plain text out of WhatsApp alerts', () => {
  const report = analyzeQrPayload('https://example.org/private-path?token=private-token#private-fragment', 'en');
  const linkAlert = formatQrisWhatsAppWarning(report);
  assert.match(linkAlert, /Web Link QR/);
  assert.doesNotMatch(linkAlert, /example|private-path|private-token|private-fragment/i);

  const plainReport = analyzeQrPayload('Your private reference is P83QXZ.', 'en');
  assert.doesNotMatch(formatQrisWhatsAppWarning(plainReport), /P83QXZ/);
});

test('only calls a merchant name a match when the words are the same', () => {
  const statusOf = (expected: string, qr: string) => compareMerchantName(expected, qr, 'id').status;
  for (const [expected, qr] of [
    ['Masjid Al-Ikhlas', 'MASJID AL IKHLAS BDG'],
    ['Kopi Kenangan', 'KOPI KENANGAN SUDIRMAN'],
    ['Indomaret', 'INDO MARET'],
    ['Bakso Pak Kumis', 'BAKSO KUMIS'],
    ['Café Sentosa', 'CAFE SENTOSA'],
    ['Masjid Al-Ikhlas Kebayoran Baru', 'MASJID AL IKHLAS KEBAYORA'],
  ]) {
    assert.equal(statusOf(expected, qr), 'MATCH', `${expected} / ${qr}`);
  }
  for (const [expected, qr] of [
    ['Warung Sederhana', 'AN PULSA'],
    ['Masjid Baiturrahman', 'RAHMAN CELL'],
    ['Masjid Al Falah', 'AL AMIN PULSA'],
    ['Warung Budi', 'RUDI CELL'],
    ['Toko Rina', 'RINI PULSA'],
    ['Masjid Al-Ikhlas', 'AL MART'],
    ['Toko Ikhlas', 'TOKO IKHSAN'],
  ]) {
    assert.equal(statusOf(expected, qr), 'MISMATCH', `${expected} / ${qr}`);
  }
  assert.equal(statusOf('Toko Rahman', 'TOKO RAHMAT'), 'PARTIAL');
  assert.equal(statusOf('Masjid', 'MASJID BERKAH PRIBADI'), 'PARTIAL');
  assert.equal(statusOf('مسجد', '***'), 'NONE');
});

test('warns about a fee, an unmarked fixed amount, and a single-use code without an amount', () => {
  const inspect = (head: string, tail: string) =>
    analyzeQrPayload(
      buildQrisPayloadWithCrc(
        `000201${head}26370011ID.CO.BCA.W011893600014000001234502041234520458125303360${tail}5802ID5912RESTO PADANG6007JAKARTA`
      ),
      'id'
    );
  const flagIds = (report: ReturnType<typeof inspect>) => report.flags.map((flag) => flag.id);

  const fee = inspect('010212', '54055000055020256045000');
  assert.equal(fee.qris?.extraFee, 'Rp 5.000');
  assert.equal(fee.riskLevel, 'MEDIUM');
  assert.ok(flagIds(fee).includes('qris-extra-fee'));
  assert.equal(inspect('010212', '540550000550203570210').qris?.extraFee, '10%');
  assert.equal(inspect('010212', '540550000550202').riskLevel, 'HIGH');
  assert.equal(inspect('010212', '540550000550201').riskLevel, 'LOW');

  assert.ok(flagIds(inspect('', '540550000')).includes('qris-static-fixed-amount'));

  const noAmount = inspect('010212', '');
  assert.equal(noAmount.riskLevel, 'MEDIUM');
  assert.ok(flagIds(noAmount).includes('qris-dynamic-no-amount'));
});

test('catches app links without slashes and keeps ordinary notes as text', () => {
  for (const [payload, risk] of [
    ['intent:#Intent;package=com.fake.app;end', 'HIGH'],
    ['ms-appinstaller:?source=https://example.org/a.msix', 'HIGH'],
    ['java\nscript:alert(1)', 'HIGH'],
    ['vbscript:msgbox(1)', 'HIGH'],
    ['data:text/html;base64,PGgxPg==', 'HIGH'],
    ['otpauth://totp/Bank?secret=JBSWY3DP', 'MEDIUM'],
    ['whatsapp://send?phone=62812&text=halo', 'MEDIUM'],
    ['telprompt:14045', 'MEDIUM'],
  ]) {
    const report = analyzeQrPayload(payload, 'id');
    assert.equal(report.payloadType, 'DANGEROUS_SCHEME', payload);
    assert.equal(report.riskLevel, risk, payload);
  }
  for (const note of ['Catatan: rapat jam 9', 'File: laporan.pdf', 'Data: Rina, kelas 9B', 'Content: menu makan siang']) {
    assert.equal(analyzeQrPayload(note, 'id').payloadType, 'PLAIN_TEXT', note);
  }
});
