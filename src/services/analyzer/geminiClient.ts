/**
 * geminiClient.ts
 * Client for server-side /api/analyze endpoint.
 * Sends ONLY sanitized local heuristic findings (never raw personal text).
 * Handles abort signals, 15s request timeout, HTTP 429 rate-limits, and sessionStorage cache.
 */

import { AnalysisReport } from '../../types';

export interface GeminiRequestPayload {
  riskLevel: string;
  indicatorCount: number;
  indicatorLabels: string[];
  detectedSnippets: string[];
}

export interface GeminiExplanation {
  riskLevel: string;
  summary: string;
  indicators: string[];
  explanation: string;
  recommendations: string[];
}

export type GeminiCallStatus =
  | 'idle'
  | 'consent_pending'
  | 'loading'
  | 'success'
  | 'error'
  | 'unavailable';

export interface ExplainOptions {
  forceRefresh?: boolean;
  originalText?: string;
}

export class GeminiApiError extends Error {
  isRateLimit: boolean;
  status?: number;

  constructor(message: string, isRateLimit = false, status?: number) {
    super(message);
    this.name = 'GeminiApiError';
    this.isRateLimit = isRateLimit;
    this.status = status;
  }
}

const TIMEOUT_MS = 15_000;
const SESSION_CACHE_PREFIX = 'jt_ai_exp_v2_';
const memoryCache = new Map<string, GeminiExplanation>();
const inflightRequests = new Map<string, Promise<GeminiExplanation | null>>();

export function normalizeAnalysisInput(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function hashString(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) + hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

export function buildSanitizedPayload(report: AnalysisReport): GeminiRequestPayload {
  const snippets = report.detectedIndicators
    .filter((i) => Boolean(i.detectedSnippet && i.detectedSnippet.trim()))
    .map((i) => (i.detectedSnippet as string).trim().slice(0, 60))
    .filter((snippet, idx, arr) => arr.indexOf(snippet) === idx)
    .slice(0, 3);

  return {
    riskLevel: report.riskLevel,
    indicatorCount: report.detectedIndicators.length,
    indicatorLabels: report.detectedIndicators.map((i) => i.label).slice(0, 5),
    detectedSnippets: snippets,
  };
}

function buildSanitizedText(payload: GeminiRequestPayload): string {
  const indicatorList =
    payload.indicatorLabels.length > 0
      ? `Indicators: ${payload.indicatorLabels.join('; ')}`
      : 'Indicators: None';

  const snippetList =
    payload.detectedSnippets.length > 0
      ? `Snippets (max 3): ${payload.detectedSnippets.map((s) => `"${s}"`).join(', ')}`
      : 'Snippets: None';

  return [`Risk: ${payload.riskLevel}`, indicatorList, snippetList].join('\n');
}

export function getSanitizedAnalysisCacheKey(
  report: AnalysisReport,
  language: 'id' | 'en',
  originalText?: string
): string {
  const indicatorSignature = report.detectedIndicators
    .map((i) => i.id)
    .sort()
    .join(',');
  const baseText = originalText
    ? normalizeAnalysisInput(originalText)
    : normalizeAnalysisInput(buildSanitizedText(buildSanitizedPayload(report)));

  const composite = `${language}|${report.riskLevel}|${indicatorSignature}|${baseText}`;
  return `${SESSION_CACHE_PREFIX}${language}_${hashString(composite)}`;
}

export function getCachedExplanation(
  report: AnalysisReport,
  language: 'id' | 'en',
  originalText?: string
): GeminiExplanation | null {
  const key = getSanitizedAnalysisCacheKey(report, language, originalText);

  if (memoryCache.has(key)) {
    return memoryCache.get(key) ?? null;
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const stored = window.sessionStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored) as GeminiExplanation;
        if (isValidGeminiExplanation(parsed)) {
          memoryCache.set(key, parsed);
          return parsed;
        }
      }
    }
  } catch {
    // Ignore storage read error
  }

  return null;
}

export function setCachedExplanation(
  report: AnalysisReport,
  language: 'id' | 'en',
  explanation: GeminiExplanation,
  originalText?: string
): void {
  const key = getSanitizedAnalysisCacheKey(report, language, originalText);
  memoryCache.set(key, explanation);

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, JSON.stringify(explanation));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearExplanationCache(): void {
  memoryCache.clear();
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k && (k.startsWith('jt_ai_exp_') || k.startsWith('cg_ai_exp_'))) {
          keysToRemove.push(k);
        }
      }
      for (const key of keysToRemove) {
        window.sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage error
  }
}

function isValidGeminiExplanation(candidate: unknown): candidate is GeminiExplanation {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.riskLevel === 'string' &&
    typeof obj.summary === 'string' &&
    typeof obj.explanation === 'string' &&
    Array.isArray(obj.indicators) &&
    Array.isArray(obj.recommendations)
  );
}

export async function explainWithGemini(
  report: AnalysisReport,
  signal?: AbortSignal,
  language: 'id' | 'en' = 'id',
  options?: ExplainOptions
): Promise<GeminiExplanation | null> {
  const cacheKey = getSanitizedAnalysisCacheKey(report, language, options?.originalText);

  if (!options?.forceRefresh) {
    const cached = getCachedExplanation(report, language, options?.originalText);
    if (cached) {
      return cached;
    }
  }

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey)!;
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const sanitizedText = buildSanitizedText(buildSanitizedPayload(report));
  const internalController = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    internalController.abort();
  }, TIMEOUT_MS);

  const onCallerAbort = () => {
    internalController.abort();
  };
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  const executeRequest = async (): Promise<GeminiExplanation | null> => {
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sanitizedText, language }),
        signal: internalController.signal,
      });

      if (response.status === 404) {
        return null;
      }

      const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

      if (data.configured === false) {
        return null;
      }

      if (!response.ok || data.error) {
        if (response.status === 429 || data.rateLimited === true) {
          const rateLimitMessage =
            typeof data.error === 'string'
              ? data.error
              : language === 'en'
                ? 'Gemini API rate limit reached (HTTP 429). Wait briefly before retrying.'
                : 'Batas kuota Gemini API tercapai (HTTP 429). Mohon tunggu sejenak sebelum mencoba lagi.';
          throw new GeminiApiError(rateLimitMessage, true, 429);
        }

        const rawError =
          typeof data.error === 'string'
            ? data.error
            : `Server status ${response.status}`;

        if (response.status === 503 || rawError.includes('503')) {
          throw new GeminiApiError(
            language === 'en'
              ? 'Gemini AI service is temporarily experiencing high traffic (503). Please retry shortly.'
              : 'Layanan Gemini AI sedang mengalami antrean trafik tinggi (503). Silakan coba lagi sebentar lagi.',
            false,
            503
          );
        }

        throw new GeminiApiError(rawError, false, response.status);
      }

      if (!isValidGeminiExplanation(data.result)) {
        throw new GeminiApiError(
          language === 'en'
            ? 'Received invalid structured response from Gemini AI endpoint.'
            : 'Menerima format respons yang tidak valid dari endpoint Gemini AI.',
          false,
          502
        );
      }

      setCachedExplanation(report, language, data.result, options?.originalText);
      return data.result;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        if (timedOut) {
          throw new GeminiApiError(
            language === 'en'
              ? 'Gemini AI request timed out after 15 seconds. Please try again.'
              : 'Permintaan Gemini AI melebihi batas waktu 15 detik. Silakan coba lagi.',
            false,
            408
          );
        }
        throw err;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onCallerAbort);
    }
  };

  const requestPromise = executeRequest();
  inflightRequests.set(cacheKey, requestPromise);

  try {
    return await requestPromise;
  } finally {
    inflightRequests.delete(cacheKey);
  }
}
