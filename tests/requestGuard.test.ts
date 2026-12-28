import test from 'node:test';
import assert from 'node:assert/strict';
import { isJsonContentType, tooManyRequests } from '../server/requestGuard.ts';

test('accepts JSON requests only', () => {
  for (const value of ['application/json', 'application/json; charset=utf-8', ' Application/JSON ']) {
    assert.equal(isJsonContentType(value), true, value);
  }
});

test('rejects every content type a website can send cross-origin without a preflight', () => {
  for (const value of [
    'text/plain',
    'text/plain;charset=UTF-8',
    'text/plain; application/json',
    'application/x-www-form-urlencoded',
    'multipart/form-data; boundary=x',
    'application/jsonp',
    '',
    null,
    undefined,
  ]) {
    assert.equal(isJsonContentType(value), false, String(value));
  }
});

test('tells a short pause apart from a used-up day', async () => {
  const message = async (retryAfterSeconds: number) => {
    const response = tooManyRequests({ allowed: false, remaining: 0, limit: 6, retryAfterSeconds });
    assert.equal(response.status, 429);
    assert.equal(response.headers.get('retry-after'), String(retryAfterSeconds));
    return ((await response.json()) as { error: string }).error;
  };
  assert.match(await message(60), /satu menit/);
  assert.match(await message(61), /besok/);
});
