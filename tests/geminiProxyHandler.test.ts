import test from 'node:test';
import assert from 'node:assert/strict';
import { handleGeminiAnalyze } from '../server/geminiProxyHandler.ts';

test('returns 503 with configured:false when GEMINI_API_KEY is missing', async () => {
  const res = await handleGeminiAnalyze({ text: 'Sample indicator', language: 'id' }, '');
  assert.equal(res.status, 503);
  assert.equal(res.payload.configured, false);
  assert.equal(res.payload.available, false);
});

test('returns 400 when payload text is missing or exceeds max length', async () => {
  const emptyRes = await handleGeminiAnalyze({ text: '   ', language: 'en' }, 'fake-key');
  assert.equal(emptyRes.status, 400);

  const oversized = await handleGeminiAnalyze({ text: 'x'.repeat(2600), language: 'en' }, 'fake-key');
  assert.equal(oversized.status, 400);
});
