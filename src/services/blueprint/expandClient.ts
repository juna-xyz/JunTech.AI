import type { BlueprintLang } from '../../types/index.ts';
import type { BlueprintSuggestion } from './presets.ts';

export type ServerKeyState = 'yes' | 'no' | 'offline' | 'unknown';

export type ExpandFailure =
  | 'limited'
  | 'keyRejected'
  | 'notConfigured'
  | 'busy'
  | 'timeout'
  | 'offline'
  | 'failed';

export type ExpandOutcome =
  | { ok: true; suggestion: BlueprintSuggestion }
  | { ok: false; reason: ExpandFailure };

const TIMEOUT_MS = 15_000;
const SERVER_KEY_CACHE = 'jt_bp_server_key';
let pendingCheck: Promise<ServerKeyState> | null = null;

function post(body: unknown, userKey = ''): Promise<Response> {
  return fetch('/api/blueprint-expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(userKey ? { 'x-ai-key': userKey } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

function rememberServerKey(state: 'yes' | 'no') {
  try {
    sessionStorage.setItem(SERVER_KEY_CACHE, state);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

async function requestServerKeyState(): Promise<ServerKeyState> {
  try {
    const response = await post({ check: true });
    const data = (await response.json()) as { configured?: unknown };
    if (!response.ok || typeof data.configured !== 'boolean') return 'unknown';
    const state = data.configured ? 'yes' : 'no';
    rememberServerKey(state);
    return state;
  } catch {
    // A broken answer is not proof that AI is unavailable, so the button stays usable
    return navigator.onLine ? 'unknown' : 'offline';
  }
}

/**
 * Asks once per browser session whether the server has its own Gemini key.
 * The check shares the endpoint's rate limit, so repeating it on every load would use up real requests.
 */
export function checkServerKey(): Promise<ServerKeyState> {
  if (!navigator.onLine) return Promise.resolve('offline');
  try {
    const cached = sessionStorage.getItem(SERVER_KEY_CACHE);
    if (cached === 'yes' || cached === 'no') return Promise.resolve(cached);
  } catch {
    // Storage is blocked: ask the server instead
  }
  pendingCheck ??= requestServerKeyState().finally(() => {
    pendingCheck = null;
  });
  return pendingCheck;
}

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
  try {
    const response = await post({ idea: idea.trim(), outputLang }, userKey);
    const data = (await response.json().catch(() => ({}))) as { configured?: unknown; result?: unknown };
    if (response.ok) {
      const suggestion = parseSuggestion(data.result);
      return suggestion ? { ok: true, suggestion } : { ok: false, reason: 'failed' };
    }
    switch (response.status) {
      case 401:
        return { ok: false, reason: 'keyRejected' };
      case 429:
        return { ok: false, reason: 'limited' };
      case 503:
        if (data.configured === false) {
          rememberServerKey('no');
          return { ok: false, reason: 'notConfigured' };
        }
        return { ok: false, reason: 'busy' };
      case 504:
        return { ok: false, reason: 'timeout' };
      default:
        return { ok: false, reason: 'failed' };
    }
  } catch (error: unknown) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    return { ok: false, reason: timedOut ? 'timeout' : 'offline' };
  }
}
