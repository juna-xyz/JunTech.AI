import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessageLocally, getSampleMessages } from '../src/services/analyzer/heuristicEngine.ts';

test('detects HIGH risk, trigger spans, and deep URL inspection on bank phishing sample', () => {
  const sample = getSampleMessages('id').find((s) => s.id === 'sample-bank');
  assert.ok(sample);

  const report = analyzeMessageLocally(sample.fullText, 'id');
  assert.equal(report.riskLevel, 'HIGH');
  assert.ok(report.detectedIndicators.length >= 3);
  assert.ok(report.triggerSpans.length >= 3);
  assert.equal(report.urlInspections.length, 1);
  assert.equal(report.urlInspections[0].riskLevel, 'HIGH');

  for (const span of report.triggerSpans) {
    assert.equal(sample.fullText.slice(span.start, span.end), span.text);
  }
});

test('preserves exact substring indices when zero-width obfuscation characters are injected', () => {
  const obfuscated = 'Segera klik http://bca-klik-verifikasi.xyz/login untuk kode O\u200BTP Anda!';
  const report = analyzeMessageLocally(obfuscated, 'id');
  assert.equal(report.riskLevel, 'HIGH');
  assert.ok(report.triggerSpans.some((s) => obfuscated.slice(s.start, s.end).includes('O\u200BTP')));
  for (const span of report.triggerSpans) {
    assert.equal(obfuscated.slice(span.start, span.end), span.text);
  }
});

test('classifies baseline safe message as LOW risk with zero threat indicators', () => {
  const safeSample = getSampleMessages('en').find((s) => s.id === 'sample-safe');
  assert.ok(safeSample);

  const report = analyzeMessageLocally(safeSample.fullText, 'en');
  assert.equal(report.riskLevel, 'LOW');
  assert.equal(report.detectedIndicators.length, 0);
  assert.equal(report.urlInspections.length, 0);
});

test('supports standalone url mode including bare domains without https prefix', () => {
  const report = analyzeMessageLocally('brimo-verifikasi.xyz/login', 'id', { mode: 'url' });
  assert.equal(report.riskLevel, 'HIGH');
  assert.equal(report.detectedUrlCount, 1);
  assert.equal(report.urlInspections.length, 1);
  assert.ok(report.triggerSpans.some((s) => s.text === 'brimo-verifikasi.xyz/login'));
});

test('inspects the full bare address including numeric and hyphenated subdomains', () => {
  const link = 'news2.kelas-1.example.org?topic=practice#article';
  const report = analyzeMessageLocally(link, 'id', { mode: 'url' });
  assert.equal(report.detectedUrlCount, 1);
  assert.equal(report.urlInspections[0].hostname, 'news2.kelas-1.example.org');
  assert.equal(report.urlInspections[0].rawUrl, link);
});

test('keeps IPv6 address brackets when extracting a URL from a message', () => {
  const report = analyzeMessageLocally('Meeting room: https://[2001:db8::1].', 'en');
  assert.equal(report.detectedUrlCount, 1);
  assert.equal(report.urlInspections[0].hostname, '[2001:db8::1]');
  assert.equal(report.urlInspections[0].rawUrl, 'https://[2001:db8::1]');
});

test('rejects invalid standalone addresses with a localized validation error', () => {
  assert.throws(() => analyzeMessageLocally('saya mau cek.', 'id', { mode: 'url' }), /Masukkan satu alamat web/);
  for (const input of ['check example.org for me', 'https://example.org:99999', 'ftp://example.org', 'admin@example.org']) {
    assert.throws(() => analyzeMessageLocally(input, 'en', { mode: 'url' }), /Enter one valid HTTP or HTTPS web address/);
  }
});

const riskOf = (message: string, language: 'id' | 'en' = 'id') => analyzeMessageLocally(message, language).riskLevel;

test('recognizes everyday scam patterns that carry no link', () => {
  for (const message of [
    'Pa, HP ku rusak jatuh ke air. Ini nomor temenku. Bisa kirim uang 750rb dulu buat servis?',
    'Ini Dimas, HP lama hilang. Nomor baru ya. Bisa pinjam 1,5 juta dulu? besok aku balikin',
    'Investasi emas digital, modal 500 ribu pasti untung 2x lipat dalam seminggu',
    'Dibutuhkan 50 orang untuk review hotel di Google Maps. Komisi 25rb per ulasan, dibayar harian.',
    'Kami dari Bea Cukai, paket Anda dari luar negeri ditahan. Bayar pajak Rp1.250.000 agar tidak dipidana.',
    'Ini kurir. Buka foto paketnya di file yang saya kirim ya bu',
    'Mama minta pulsa 100rb ke nomor ini ya, penting',
  ]) {
    assert.notEqual(riskOf(message), 'LOW', message);
  }
  assert.notEqual(riskOf('Hi mum, this is my new number. I need to pay a bill, can you send money?', 'en'), 'LOW');
});

test('treats a request for a secret as high risk, whatever the wording or disguise', () => {
  for (const message of [
    'Balas dengan 16 digit nomor kartu Anda untuk membatalkan transaksi',
    'Tolong isi data kartu ATM Anda beserta PIN di formulir berikut',
    'Reply with the 6-digit code we sent to confirm it is you.',
    'Tolong kirim ＯＴＰ kamu',
    'Tolong kirim O\u200bT\u200bP kamu',
    'Tolong kirim \u041e\u0422\u0420 kamu',
    'Tolong kirim 0TP kamu',
    'Tolong kirim *OTP* kamu',
  ]) {
    assert.equal(riskOf(message), 'HIGH', message);
  }
});

test('keeps genuine code notices and everyday chat at low risk', () => {
  for (const message of [
    'BCA: Kode OTP Anda 482913. JANGAN BERIKAN kode ini kepada siapa pun.',
    'Your Google verification code is 552341. Do not share it with anyone.',
    'Sudah kubilang jangan kasih PIN ATM ke siapa-siapa, termasuk aku',
    'Share lokasi dong, aku udah di depan gerbang. Kirim pin lokasi ya',
    'Password wifi di kafe ini kopi1234 katanya',
    'Update aplikasi MyTelkomsel di Play Store dulu biar kuotanya muncul',
    'Rapat OSIS dipindah ke ruang 3 lantai 2 jam 14.00. Segera kumpul ya.',
    'Selamat, kamu terpilih jadi ketua kelas semester ini!',
    'Nomor rekening kamu berapa? Aku mau ganti uang makan kemarin.',
    'Bagus.Terima kasih banyak ya kak',
    'Materi kuliah ada di elearning.unpad.ac.id, login pakai akun kampus',
  ]) {
    assert.equal(riskOf(message), 'LOW', message);
  }
});

test('finds links without https:// and highlights exactly what the message shows', () => {
  for (const [message, link] of [
    ['Cek bca-klik-verifikasi[.]xyz ya', 'bca-klik-verifikasi[.]xyz'],
    ['Info lengkap: *https://bca-klik.xyz*', 'https://bca-klik.xyz'],
    ['Silakan masuk ke https://bc\u0430.co.id/login', 'https://bc\u0430.co.id/login'],
    ['Bansos cair, daftar di cekbansos-kemensos.com.', 'cekbansos-kemensos.com'],
  ]) {
    const report = analyzeMessageLocally(message, 'id');
    assert.equal(report.riskLevel, 'HIGH', message);
    assert.equal(report.detectedUrlCount, 1, message);
    assert.ok(report.triggerSpans.some((span) => message.slice(span.start, span.end) === link), message);
  }
});

test('stays fast on long text that is built to slow it down', () => {
  for (const text of ['a'.repeat(10_000), 'a.'.repeat(5000), 'kirim '.repeat(1700), 'cek bca-klik.xyz/a '.repeat(530)]) {
    const start = performance.now();
    analyzeMessageLocally(text, 'id');
    assert.ok(performance.now() - start < 1500);
  }
});

test('highlights never stop in the middle of a word', () => {
  for (const language of ['id', 'en'] as const) {
    for (const { fullText } of getSampleMessages(language)) {
      for (const { start, end } of analyzeMessageLocally(fullText, language).triggerSpans) {
        assert.doesNotMatch(fullText.slice(end - 1, end + 1), /^\w\w$/, fullText.slice(start, end + 5));
      }
    }
  }
});
