import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectImageMimeFromMagicBytes,
  handleGeminiVisionScan,
  MAX_VISION_IMAGE_BYTES,
} from '../server/geminiVisionHandler.ts';

const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
]);

const VALID_JPEG_BYTES = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46,
  0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
]);

const VALID_WEBP_BYTES = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
  0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20,
]);

test('detects PNG, JPEG, and WebP magic bytes and rejects spoofed headers', () => {
  assert.equal(detectImageMimeFromMagicBytes(VALID_PNG_BYTES), 'image/png');
  assert.equal(detectImageMimeFromMagicBytes(VALID_JPEG_BYTES), 'image/jpeg');
  assert.equal(detectImageMimeFromMagicBytes(VALID_WEBP_BYTES), 'image/webp');
  assert.equal(detectImageMimeFromMagicBytes(Buffer.from('not-an-image-payload-here')), null);
  assert.equal(detectImageMimeFromMagicBytes(Buffer.from([0x89, 0x50])), null);
});

test('returns 503 with configured:false when GEMINI_API_KEY is missing', async () => {
  const res = await handleGeminiVisionScan(
    { imageBase64: VALID_PNG_BYTES.toString('base64'), consentConfirmed: true, language: 'id' },
    ''
  );
  assert.equal(res.status, 503);
  assert.equal(res.payload.configured, false);
  assert.equal(res.payload.available, false);
});

test('returns 400 when consentConfirmed is not true', async () => {
  const res = await handleGeminiVisionScan(
    { imageBase64: VALID_PNG_BYTES.toString('base64'), consentConfirmed: false, language: 'en' },
    'fake-key'
  );
  assert.equal(res.status, 400);
});

test('returns 400 when spoofed non-image base64 payload is submitted', async () => {
  const spoofedBase64 = Buffer.from('plain text masquerading as an image file!').toString('base64');
  const res = await handleGeminiVisionScan(
    { imageBase64: `data:image/png;base64,${spoofedBase64}`, consentConfirmed: true, language: 'id' },
    'fake-key'
  );
  assert.equal(res.status, 400);
});

test('returns 413 when decoded image exceeds MAX_VISION_IMAGE_BYTES', async () => {
  const oversized = Buffer.concat([VALID_PNG_BYTES, Buffer.alloc(MAX_VISION_IMAGE_BYTES + 128)]);
  const res = await handleGeminiVisionScan(
    { imageBase64: oversized.toString('base64'), consentConfirmed: true, language: 'en' },
    'fake-key'
  );
  assert.equal(res.status, 413);
});
