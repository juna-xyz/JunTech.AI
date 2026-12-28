export interface GeminiAnalyzeResponse {
  status: number;
  payload: Record<string, unknown>;
}

export interface SanitizedGeminiResult {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
  indicators: string[];
  explanation: string;
  recommendations: string[];
}

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const INDICATOR_IDS = new Set([
  'ind-account-threat',
  'ind-easy-money',
  'ind-file-bait',
  'ind-money-request',
  'ind-urgency',
  'ind-credential',
  'ind-malicious-apk',
  'ind-suspicious-domain',
  'ind-shortened-url',
  'ind-lure',
  'ind-impersonation',
  'ind-secrecy',
  'ind-url-warning',
]);

function stripMarkdownFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function validateParsedResult(candidate: unknown): SanitizedGeminiResult | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const obj = candidate as Record<string, unknown>;

  const rawRisk = typeof obj.riskLevel === 'string' ? obj.riskLevel.toUpperCase() : 'MEDIUM';
  const riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' =
    rawRisk === 'HIGH' || rawRisk === 'LOW' || rawRisk === 'MEDIUM' ? rawRisk : 'MEDIUM';

  if (typeof obj.summary !== 'string' || typeof obj.explanation !== 'string') {
    return null;
  }

  const indicators = Array.isArray(obj.indicators)
    ? obj.indicators.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 5)
    : [];

  const recommendations = Array.isArray(obj.recommendations)
    ? obj.recommendations.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 5)
    : [];

  return {
    riskLevel,
    summary: obj.summary.trim(),
    indicators,
    explanation: obj.explanation.trim(),
    recommendations,
  };
}

export async function handleGeminiAnalyze(
  body: unknown,
  apiKey: string,
  model?: string
): Promise<GeminiAnalyzeResponse> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    return {
      status: 503,
      payload: {
        configured: false,
        available: false,
        error: 'GEMINI_API_KEY is not configured on the server. Using local deterministic explanation.',
      },
    };
  }

  if (!body || typeof body !== 'object') {
    return {
      status: 400,
      payload: { error: 'Invalid JSON request body.' },
    };
  }

  const { riskLevel, indicatorIds, language } = body as {
    riskLevel?: unknown;
    indicatorIds?: unknown;
    language?: unknown;
  };
  const isEnglish = language === 'en';
  if (
    (riskLevel !== 'LOW' && riskLevel !== 'MEDIUM' && riskLevel !== 'HIGH') ||
    !Array.isArray(indicatorIds) ||
    indicatorIds.length > INDICATOR_IDS.size ||
    !indicatorIds.every((id: unknown) => typeof id === 'string' && INDICATOR_IDS.has(id))
  ) {
    return {
      status: 400,
      payload: {
        error: isEnglish
          ? 'A risk level and recognized indicator IDs are required.'
          : 'Tingkat risiko dan ID indikator yang dikenal wajib disertakan.',
      },
    };
  }

  const indicatorNames = (indicatorIds as string[]).map((id) => id.slice(4).replace(/-/g, ' '));
  const findings = `Risk: ${riskLevel}\nIndicators: ${indicatorNames.join(', ') || 'none'}`;
  const targetModel = (model || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;

  const systemInstructionText = isEnglish
    ? 'You are JunTech.AI, an educational cybersecurity assistant. Explain the supplied risk and indicators without inventing details. Never claim absolute accuracy or guarantee safety. Return valid JSON only matching {riskLevel, summary, indicators, explanation, recommendations}.'
    : 'Anda adalah JunTech.AI, asisten edukasi keamanan siber. Jelaskan tingkat risiko dan indikator yang tersedia tanpa mengarang detail. Jangan pernah mengklaim akurasi mutlak atau menjamin keamanan absolut. Kembalikan JSON valid saja sesuai skema {riskLevel, summary, indicators, explanation, recommendations}.';

  const userPrompt = isEnglish
    ? `Explain these sanitized local heuristic findings clearly for everyday users in concise JSON (100-140 words total):
{
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "summary": "1 concise sentence in English",
  "indicators": ["Warning cue 1", "Warning cue 2"],
  "explanation": "2-3 sentences in plain English explaining the psychological or technical risk",
  "recommendations": ["Safe action 1", "Safe action 2"]
}

Sanitized Findings:
${findings}`
    : `Jelaskan temuan heuristik lokal tersanitasi ini dengan bahasa Indonesia yang mudah dipahami pengguna awam dalam JSON ringkas (100-140 kata total):
{
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "summary": "1 kalimat ringkas bahasa Indonesia",
  "indicators": ["Indikator waspada 1", "Indikator waspada 2"],
  "explanation": "2-3 kalimat sederhana menjelaskan taktik rekayasa sosial atau risiko teknis",
  "recommendations": ["Langkah aman 1", "Langkah aman 2"]
}

Temuan Tersanitasi:
${findings}`;

  try {
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cleanKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstructionText }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 1024,
          temperature: 0.2,
        },
      }),
      // A redirect would carry the key header along to the new address
      redirect: 'error',
      // The browser stops waiting after 15 seconds, so a longer call only burns server time
      signal: AbortSignal.timeout(14_000),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return {
          status: 429,
          payload: {
            rateLimited: true,
            error: isEnglish
              ? 'Gemini API rate limit reached (HTTP 429). Please pause briefly before retrying.'
              : 'Batas permintaan Gemini API tercapai (HTTP 429). Silakan tunggu sejenak sebelum mencoba lagi.',
          },
        };
      }

      if (response.status === 503) {
        return {
          status: 503,
          payload: {
            available: false,
            error: isEnglish
              ? 'Gemini AI service is temporarily overloaded (HTTP 503). Please try again shortly.'
              : 'Layanan Gemini AI sedang mengalami lonjakan beban sementara (HTTP 503). Silakan coba lagi sebentar lagi.',
          },
        };
      }

      return {
        status: 502,
        payload: {
          configured: true,
          available: false,
          error: isEnglish
            ? `Upstream Gemini API returned HTTP ${response.status}.`
            : `Server Gemini API mengembalikan status HTTP ${response.status}.`,
        },
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        status: 502,
        payload: {
          configured: true,
          available: true,
          error: isEnglish
            ? 'Gemini API returned an empty response.'
            : 'Gemini API mengembalikan respons kosong.',
        },
      };
    }

    const cleaned = stripMarkdownFences(rawText);
    const parsedJson = JSON.parse(cleaned) as unknown;
    const validated = validateParsedResult(parsedJson);

    if (!validated) {
      return {
        status: 502,
        payload: {
          configured: true,
          available: true,
          error: isEnglish
            ? 'Gemini API response did not match the expected structure.'
            : 'Format respons Gemini API tidak sesuai dengan skema yang diharapkan.',
        },
      };
    }

    return {
      status: 200,
      payload: {
        available: true,
        result: validated,
      },
    };
  } catch {
    return {
      status: 502,
      payload: {
        configured: true,
        available: true,
        error: isEnglish
          ? 'Failed to communicate with Gemini AI from the server.'
          : 'Gagal berkomunikasi dengan layanan Gemini AI dari server.',
      },
    };
  }
}
