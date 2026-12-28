import type { BlueprintLang } from '../../types/index.ts';
import { requestGemini, type GeminiFailure } from '../geminiClient.ts';
import type { BlueprintSuggestion } from './presets.ts';

export type ExpandOutcome =
  | { ok: true; suggestion: BlueprintSuggestion }
  | { ok: false; reason: GeminiFailure };

/** The response was already sanitized by the server. This only guards the types the form relies on. */
function parseSuggestion(value: unknown): BlueprintSuggestion | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const text = (item: unknown) => (typeof item === 'string' ? item : undefined);
  const list = (item: unknown) =>
    Array.isArray(item) ? item.filter((entry): entry is string => typeof entry === 'string') : undefined;
  return {
    projectName: text(raw.projectName),
    goal: text(raw.goal),
    users: text(raw.users),
    lookAndFeel: text(raw.lookAndFeel),
    features: list(raw.features),
    outOfScope: list(raw.outOfScope),
    constraints: list(raw.constraints),
    stack: Array.isArray(raw.stack)
      ? raw.stack.flatMap((item: { name?: unknown; role?: unknown } | null) =>
          typeof item?.name === 'string' ? [{ name: item.name, role: text(item.role) ?? '' }] : []
        )
      : undefined,
  };
}

export async function expandIdea(
  idea: string,
  outputLang: BlueprintLang,
  userKey: string
): Promise<ExpandOutcome> {
  const outcome = await requestGemini('/api/blueprint-expand', { idea: idea.trim(), outputLang }, userKey);
  if (!outcome.ok) return outcome;
  const suggestion = parseSuggestion(outcome.result);
  return suggestion ? { ok: true, suggestion } : { ok: false, reason: 'failed' };
}
