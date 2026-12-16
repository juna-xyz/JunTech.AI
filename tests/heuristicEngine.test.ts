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
