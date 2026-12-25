import test from 'node:test';
import assert from 'node:assert/strict';
import { handleGeminiAnalyze } from '../server/geminiProxyHandler.ts';
import { explainWithGemini } from '../src/services/analyzer/geminiClient.ts';
import { analyzeMessageLocally } from '../src/services/analyzer/heuristicEngine.ts';

test('returns 503 with configured:false when GEMINI_API_KEY is missing', async () => {
  const res = await handleGeminiAnalyze({ text: 'Sample indicator', language: 'id' }, '');
  assert.equal(res.status, 503);
  assert.equal(res.payload.configured, false);
  assert.equal(res.payload.available, false);
});

test('returns 400 for free-text requests and unrecognized indicators', async () => {
  const freeText = await handleGeminiAnalyze({ text: 'private message', language: 'en' }, 'fake-key');
  assert.equal(freeText.status, 400);

  const unknownIndicator = await handleGeminiAnalyze({
    riskLevel: 'HIGH',
    indicatorIds: ['https://example.org/private?token=123'],
    language: 'en',
  }, 'fake-key');
  assert.equal(unknownIndicator.status, 400);
});

test('sends only risk and recognized indicators from the client through to Gemini', async (t) => {
  const message = 'Act now: enter your OTP 834725 at https://example.xyz/private-path?token=private-token';
  const report = analyzeMessageLocally(message, 'en');
  const result = { riskLevel: 'HIGH', summary: 'Review the red flags.', explanation: 'Verify independently.', indicators: [], recommendations: [] };
  let sentToGemini = false;

  t.mock.method(globalThis, 'fetch', async (input: string, init: RequestInit) => {
    const payload = JSON.parse(String(init.body));
    if (input === '/api/analyze') {
      assert.deepEqual(payload, {
        riskLevel: 'HIGH',
        indicatorIds: ['ind-urgency', 'ind-credential', 'ind-suspicious-domain'],
        language: 'en',
      });
      const response = await handleGeminiAnalyze({ ...payload, text: message }, 'fake-key');
      return Response.json(response.payload, { status: response.status });
    }
    sentToGemini = true;
    const body = JSON.stringify(payload);
    assert.match(body, /Risk: HIGH/);
    assert.match(body, /urgency, credential, suspicious domain/);
    assert.doesNotMatch(body, /Act now|OTP 834725|example\.xyz|private-path|private-token/);
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }],
    });
  });

  assert.deepEqual(await explainWithGemini(report, undefined, 'en', { originalText: message }), result);
  assert.equal(sentToGemini, true);
});

test('limits how long it waits for Gemini', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 503 }));
  await handleGeminiAnalyze({ riskLevel: 'HIGH', indicatorIds: ['ind-urgency'], language: 'id' }, 'AIza-secret-value');
  const [, init] = fetchMock.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.ok(init.signal instanceof AbortSignal);
});
