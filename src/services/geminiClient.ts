export type GeminiRoute = '/api/blueprint-expand' | '/api/network-review';
export type ServerKeyState = 'yes' | 'no' | 'offline' | 'unknown';

export type GeminiFailure =
  | 'limited'
  | 'keyRejected'
  | 'notConfigured'
  | 'busy'
  | 'timeout'
  | 'offline'
  | 'failed';

export type GeminiOutcome = { ok: true; result: unknown } | { ok: false; reason: GeminiFailure };

const TIMEOUT_MS = 15_000;
const SERVER_KEY_CACHE = 'jt_bp_server_key';
let pendingCheck: Promise<ServerKeyState> | null = null;

function post(route: GeminiRoute, body: unknown, userKey = ''): Promise<Response> {
  return fetch(route, {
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

async function requestServerKeyState(route: GeminiRoute): Promise<ServerKeyState> {
  try {
    const response = await post(route, { check: true });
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
 * Asks once per browser session whether the server has its own Gemini key. All routes share that key.
 * The check counts toward the route's rate limit, so repeating it on every load would use up real requests.
 */
export function checkServerKey(route: GeminiRoute): Promise<ServerKeyState> {
  if (!navigator.onLine) return Promise.resolve('offline');
  try {
    const cached = sessionStorage.getItem(SERVER_KEY_CACHE);
    if (cached === 'yes' || cached === 'no') return Promise.resolve(cached);
  } catch {
    // Storage is blocked: ask the server instead
  }
  pendingCheck ??= requestServerKeyState(route).finally(() => {
    pendingCheck = null;
  });
  return pendingCheck;
}

export async function requestGemini(route: GeminiRoute, body: unknown, userKey: string): Promise<GeminiOutcome> {
  try {
    const response = await post(route, body, userKey);
    const data = (await response.json().catch(() => ({}))) as { configured?: unknown; result?: unknown };
    if (response.ok) return { ok: true, result: data.result };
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
