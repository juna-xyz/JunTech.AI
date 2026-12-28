import type { ScreenshotScanApiResponse, ScreenshotScanResult } from '../../types';

const VISION_TIMEOUT_MS = 25_000;

/** Joins what the AI read with the links and .apk cards it saw outside the message text, so the engine checks them too. */
export function buildScreenshotText(scan: ScreenshotScanResult): string {
  const body = scan.extractedText.trim();
  const header = scan.senderHeader?.trim();
  const isMissing = (value: string) => !body.toLowerCase().includes(value.toLowerCase());

  // The AI may add https:// to an address that the message shows without it.
  const links = scan.detectedLinks.filter((link) => isMissing(link.replace(/^\w+:\/\//, '').replace(/\/$/, '')));
  const apkCues = scan.visualCues
    .filter((cue) => /\bapk\b/i.test(cue) && !/\b(?:tidak|bukan|tanpa|no|not|without)\b/i.test(cue))
    .map((cue) => cue.replace(/\.?\bapk\b/gi, '.apk'));

  return [header && isMissing(header) ? `[${header}] ${body}` : body, ...links, ...apkCues].join('\n');
}

export async function scanScreenshotWithVision(
  imageBase64: string,
  language: 'id' | 'en',
  signal?: AbortSignal
): Promise<ScreenshotScanApiResponse> {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, VISION_TIMEOUT_MS);

  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    const response = await fetch('/api/scan-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64,
        language,
        consentConfirmed: true,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as ScreenshotScanApiResponse;
    const retryAfterHeader = response.headers.get('Retry-After');
    const retryAfterSeconds = retryAfterHeader ? Number(retryAfterHeader) : data.retryAfterSeconds;

    if (response.status === 429 || data.rateLimited) {
      return {
        available: false,
        rateLimited: true,
        retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : 20,
        error:
          data.error ||
          (language === 'en'
            ? 'Rate limit reached for screenshot scanning. Pause briefly or paste the message text.'
            : 'Batas pemindaian screenshot tercapai. Tunggu sejenak atau tempel teks pesan langsung.'),
      };
    }

    if (response.status === 404 || data.configured === false) {
      return {
        available: false,
        configured: false,
        error:
          data.error ||
          (language === 'en'
            ? 'Gemini Vision endpoint is not active on this server. Paste message text directly.'
            : 'Endpoint Gemini Vision belum aktif di server ini. Silakan tempel teks pesan langsung.'),
      };
    }

    if (!response.ok || !data.result) {
      return {
        available: Boolean(data.available),
        error:
          data.error ||
          (language === 'en'
            ? `Screenshot scan failed (HTTP ${response.status}).`
            : `Pemindaian screenshot gagal (HTTP ${response.status}).`),
      };
    }

    return {
      available: true,
      result: data.result,
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      if (timedOut) {
        return {
          available: false,
          error:
            language === 'en'
              ? 'Screenshot scan timed out after 25 seconds. Please retry or paste text.'
              : 'Pemindaian screenshot melebihi batas waktu 25 detik. Coba lagi atau tempel teks.',
        };
      }
      throw err;
    }

    return {
      available: false,
      error:
        language === 'en'
          ? 'Unable to contact screenshot scanning service.'
          : 'Tidak dapat terhubung ke layanan pemindaian screenshot.',
    };
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onParentAbort);
  }
}
