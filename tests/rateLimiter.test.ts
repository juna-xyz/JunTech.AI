import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter, extractClientIp } from '../server/rateLimiter.ts';

test('enforces sliding window per IP and recovers after window elapses', () => {
  const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2 });

  const d1 = limiter.check('10.0.0.1', 1000);
  const d2 = limiter.check('10.0.0.1', 1200);
  const d3 = limiter.check('10.0.0.1', 1500);
  assert.equal(d1.allowed, true);
  assert.equal(d1.remaining, 1);
  assert.equal(d2.allowed, true);
  assert.equal(d2.remaining, 0);
  assert.equal(d3.allowed, false);
  assert.ok(d3.retryAfterSeconds >= 1);

  // Separate client IP has independent quota
  assert.equal(limiter.check('10.0.0.2', 1500).allowed, true);

  // After window slides past 2000ms, first timestamp expires
  const d4 = limiter.check('10.0.0.1', 2001);
  assert.equal(d4.allowed, true);
});

test('extracts first IP from x-forwarded-for or x-real-ip headers', () => {
  const webHeaders = new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' });
  assert.equal(extractClientIp(webHeaders), '203.0.113.9');

  const nodeHeaders = { 'x-real-ip': '198.51.100.7' };
  assert.equal(extractClientIp(nodeHeaders), '198.51.100.7');
});
