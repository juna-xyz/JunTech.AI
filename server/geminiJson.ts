export interface ApiResult {
  status: number;
  payload: Record<string, unknown>;
}

export type GeminiAnswer = { ok: true; value: unknown } | { ok: false; failure: ApiResult };

interface GeminiJsonRequest {
  apiKey: string;
  model?: string;
  systemInstruction: string;
  /** Sent as one JSON object, so text from a visitor can never pose as an instruction of its own. */
  input: Record<string, unknown>;
  schema: Record<string, unknown>;
  isEnglish: boolean;
}

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const UPSTREAM_TIMEOUT_MS = 12_000;
// Gemini often answers 503 for a moment under load. All attempts share the 12 second limit.
const OVERLOAD_RETRY_DELAYS_MS = [600, 1500];

/**
 * Asks Gemini for one JSON object. The key only travels in a request header, and neither the key
 * nor the upstream error body ever reaches the caller. A value of null means the answer was not JSON.
 */
export async function requestGeminiJson(request: GeminiJsonRequest): Promise<GeminiAnswer> {
  const fail = (status: number, id: string, en: string, extra: Record<string, unknown> = {}): GeminiAnswer => ({
    ok: false,
    failure: {
      status,
      payload: { available: false, configured: true, ...extra, error: request.isEnglish ? en : id },
    },
  });
  const model = encodeURIComponent(request.model?.trim() || DEFAULT_MODEL);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  try {
    const init: RequestInit = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': request.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: request.systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(request.input) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseJsonSchema: request.schema,
          maxOutputTokens: 4096,
        },
      }),
      // A redirect would carry the key header along to the new address
      redirect: 'error',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    };
    let response = await fetch(url, init);
    for (const delay of OVERLOAD_RETRY_DELAYS_MS) {
      if (response.status !== 503) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
      response = await fetch(url, init);
    }

    if (response.status === 429) {
      return fail(
        429,
        'Batas permintaan Gemini API tercapai (HTTP 429). Silakan tunggu sejenak sebelum mencoba lagi.',
        'Gemini API rate limit reached (HTTP 429). Please pause briefly before retrying.',
        { rateLimited: true }
      );
    }
    if (response.status === 503) {
      return fail(
        503,
        'Layanan Gemini AI sedang mengalami lonjakan beban sementara (HTTP 503). Silakan coba lagi sebentar lagi.',
        'Gemini AI service is temporarily overloaded (HTTP 503). Please try again shortly.'
      );
    }
    if (!response.ok) {
      // Google reports a bad key as 400 API_KEY_INVALID, so read the reason but never forward the body.
      const details = response.status === 400 ? await response.text() : '';
      if (response.status === 401 || response.status === 403 || details.includes('API_KEY_INVALID')) {
        return fail(
          401,
          'Key Gemini ditolak. Periksa key di Kunci API.',
          'The Gemini key was rejected. Check the key under API Keys.'
        );
      }
      return fail(
        502,
        `Server Gemini API mengembalikan status HTTP ${response.status}.`,
        `Upstream Gemini API returned HTTP ${response.status}.`
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
    };
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((part) => !part.thought && typeof part.text === 'string')
      .map((part) => part.text)
      .join('');
    try {
      // Tolerates a Markdown fence or stray text around the object
      return { ok: true, value: JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as unknown };
    } catch {
      return { ok: true, value: null };
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return fail(
        504,
        'Gemini tidak menjawab dalam 12 detik. Coba lagi atau lanjutkan tanpa AI.',
        'Gemini did not answer within 12 seconds. Try again or continue without AI.'
      );
    }
    return fail(
      502,
      'Gagal berkomunikasi dengan layanan Gemini AI dari server.',
      'Failed to communicate with Gemini AI from the server.'
    );
  }
}
