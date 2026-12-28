import { requestGemini, type GeminiFailure } from '../geminiClient.ts';
import type { Severity } from './configHeuristic.ts';

export interface AiFinding {
  severity: Severity;
  title: string;
  evidence: string;
  reason: string;
  fix: string;
}

export interface AiReview {
  summary: string;
  findings: AiFinding[];
}

export type AiReviewOutcome = { ok: true; review: AiReview } | { ok: false; reason: GeminiFailure };

/** The response was already sanitized by the server. This only guards the types the page relies on. */
function parseReview(value: unknown): AiReview | null {
  const raw = (value && typeof value === 'object' ? value : {}) as { summary?: unknown; findings?: unknown };
  if (typeof raw.summary !== 'string' || !Array.isArray(raw.findings)) return null;
  const findings = raw.findings.filter(
    (item: Partial<Record<keyof AiFinding, unknown>> | null): item is AiFinding =>
      ['high', 'medium', 'low'].includes(String(item?.severity)) &&
      [item?.title, item?.evidence, item?.reason, item?.fix].every((text) => typeof text === 'string')
  );
  return { summary: raw.summary, findings };
}

/** Takes text that already went through redactConfig, exactly as the visitor saw it. */
export async function requestAiReview(
  redactedConfig: string,
  language: 'id' | 'en',
  userKey: string
): Promise<AiReviewOutcome> {
  const outcome = await requestGemini('/api/network-review', { config: redactedConfig, language }, userKey);
  if (!outcome.ok) return outcome;
  const review = parseReview(outcome.result);
  return review ? { ok: true, review } : { ok: false, reason: 'failed' };
}
