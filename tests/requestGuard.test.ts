import test from 'node:test';
import assert from 'node:assert/strict';
import { isJsonContentType } from '../server/requestGuard.ts';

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
