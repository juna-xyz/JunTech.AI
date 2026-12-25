export interface LibraryResult {
  id: string;
  title: string;
}

export type LibrarySearchOutcome =
  | { ok: true; results: LibraryResult[] }
  | { ok: false; reason: 'limited' | 'keyRejected' | 'failed' };

const TIMEOUT_MS = 15_000;
const CACHE_PREFIX = 'jt_bp_c7_';

function isResultList(value: unknown): value is LibraryResult[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item?.id === 'string' && typeof item?.title === 'string')
  );
}

function readCache(key: string): LibraryResult[] | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) ?? 'null') as unknown;
    return isResultList(cached) ? cached : null;
  } catch {
    return null;
  }
}

/** Sends only the library name. The project idea never goes to Context7. */
export async function searchLibraries(name: string, userKey: string): Promise<LibrarySearchOutcome> {
  const libraryName = name.trim();
  // Results found with a personal key can include private libraries, so only anonymous ones are cached.
  const cacheKey = userKey ? null : CACHE_PREFIX + libraryName.toLowerCase();
  const cached = cacheKey ? readCache(cacheKey) : null;
  if (cached) return { ok: true, results: cached };

  try {
    const response = await fetch('/api/context7-search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-context7-key': userKey } : {}),
      },
      body: JSON.stringify({ libraryName }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 429) return { ok: false, reason: 'limited' };
    if (response.status === 401) return { ok: false, reason: 'keyRejected' };

    const data = (await response.json()) as { results?: unknown };
    if (!response.ok || !isResultList(data.results)) return { ok: false, reason: 'failed' };

    if (cacheKey) {
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(data.results));
      } catch {
        // Ignore storage quota or private-mode errors
      }
    }
    return { ok: true, results: data.results };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
