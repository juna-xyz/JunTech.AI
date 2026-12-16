import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMessageLocally } from '../src/services/analyzer/heuristicEngine.ts';
import { formatWhatsAppWarning } from '../src/services/analyzer/shareFormatter.ts';

test('formats Indonesian WhatsApp warning without leaking raw user message text or phone numbers', () => {
  const sensitiveMsg =
    'Halo Budi Santoso (+62 812-3456-7890), segera masukkan kode OTP Anda di http://bca-klik-verifikasi.xyz/login sekarang!';
  const report = analyzeMessageLocally(sensitiveMsg, 'id');
  const formatted = formatWhatsAppWarning(report);

  assert.ok(formatted.includes('RISIKO TINGGI'));
  assert.ok(formatted.includes('JunTech.AI'));
  assert.ok(formatted.includes('Think Before You Click'));
  assert.ok(!formatted.includes('Budi Santoso'));
  assert.ok(!formatted.includes('0812'));
  assert.ok(!formatted.includes('812-3456'));
  assert.ok(!formatted.includes('bca-klik-verifikasi.xyz'));
});

test('formats English warning summary with qualitative boundary note for LOW risk', () => {
  const safeMsg = 'Reminder: CS study group meets at 4 PM in library room B.';
  const report = analyzeMessageLocally(safeMsg, 'en');
  const formatted = formatWhatsAppWarning(report);

  assert.ok(formatted.includes('LOW RISK'));
  assert.ok(formatted.includes('not a 100% guarantee'));
  assert.ok(!formatted.includes('library room B'));
});
