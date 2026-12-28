import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScreenshotText } from '../src/services/analyzer/visionClient.ts';
import { analyzeMessageLocally } from '../src/services/analyzer/heuristicEngine.ts';

test('checks links and .apk cards that sit outside the message bubble', () => {
  const text = buildScreenshotText({
    extractedText: 'Permisi pak, paketnya sudah sampai',
    senderHeader: 'Kurir',
    visualCues: ['Kartu lampiran APK 3,2 MB', 'Tidak ada centang biru'],
    detectedLinks: ['Foto_Paket.apk'],
  });
  assert.equal(text, '[Kurir] Permisi pak, paketnya sudah sampai\nFoto_Paket.apk\nKartu lampiran .apk 3,2 MB');
  assert.equal(analyzeMessageLocally(text, 'id').riskLevel, 'HIGH');
});

test('does not repeat a link from the message or add a card that is not there', () => {
  const text = buildScreenshotText({
    extractedText: 'Cek saldo di bca.co.id ya',
    visualCues: ['Tidak ada lampiran .apk'],
    detectedLinks: ['http://bca.co.id/'],
  });
  assert.equal(text, 'Cek saldo di bca.co.id ya');
});
