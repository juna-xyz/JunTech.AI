export interface Context7SearchResponse {
  status: number;
  payload: Record<string, unknown>;
}

export interface Context7Library {
  id: string;
  title: string;
}

const SEARCH_URL = 'https://context7.com/api/v2/libs/search';
// Context7 ranks by this text. It stays generic so a visitor's project idea never leaves the app.
const GENERIC_QUERY = 'getting started';
const UPSTREAM_TIMEOUT_MS = 12_000;
const MAX_NAME_LENGTH = 80;
const MAX_RESULTS = 8;
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

// shortcut: cache per instance, pindah ke KV bila trafik naik
const cache = new Map<string, { expiresAt: number; results: Context7Library[] }>();

function failure(status: number, error: string, extra: Record<string, unknown> = {}): Context7SearchResponse {
  return { status, payload: { available: false, ...extra, error } };
}

function parseResults(data: unknown): Context7Library[] | null {
  const results = (data as { results?: unknown } | null)?.results;
  if (!Array.isArray(results)) return null;
  return results
    .flatMap((item: unknown): Context7Library[] => {
      const { id, title } = (item ?? {}) as { id?: unknown; title?: unknown };
      if (typeof id !== 'string' || !/^\/[\w./@+~%:-]{1,200}$/.test(id)) return [];
      // The title ends up in a prompt for a coding agent, so characters nobody can see are dropped.
      const name = typeof title === 'string' ? title.replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 100) : '';
      return [{ id, title: name || id }];
    })
    .slice(0, MAX_RESULTS);
}

export async function handleContext7Search(
  body: unknown,
  apiKey: string
): Promise<Context7SearchResponse> {
  const rawName = (body as { libraryName?: unknown } | null)?.libraryName;
  const libraryName = typeof rawName === 'string' ? rawName.replace(/\s+/g, ' ').trim() : '';
  if (!libraryName || libraryName.length > MAX_NAME_LENGTH) {
    return failure(400, `Nama teknologi wajib diisi, 1 sampai ${MAX_NAME_LENGTH} karakter.`);
  }

  const cleanKey = apiKey.trim();
  let usedKey = cleanKey.length > 0;
  // A visitor's key can unlock private libraries, so those results never enter the shared cache.
  const isShared = !usedKey || cleanKey === process.env.CONTEXT7_API_KEY?.trim();
  const cacheKey = libraryName.toLowerCase();
  const cached = isShared ? cache.get(cacheKey) : undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return { status: 200, payload: { available: true, results: cached.results, usedKey } };
  }

  try {
    const query = new URLSearchParams({ libraryName, query: GENERIC_QUERY });
    const signal = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
    const search = () =>
      fetch(`${SEARCH_URL}?${query}`, {
        headers: usedKey ? { Authorization: `Bearer ${cleanKey}` } : {},
        signal,
      });
    let response = await search();
    if (usedKey && isShared && (response.status === 401 || response.status === 403)) {
      // The site's own key is bad. Visitors cannot fix that, so search without it.
      usedKey = false;
      response = await search();
    }

    if (response.status === 429) {
      return failure(
        429,
        'Pencarian Context7 sedang dibatasi. Ketik nama teknologi manual atau isi key Context7 di Kunci API.',
        { rateLimited: true }
      );
    }
    if (usedKey && (response.status === 401 || response.status === 403)) {
      return failure(401, 'Key Context7 ditolak. Periksa key di Kunci API atau hapus untuk mencari tanpa key.');
    }
    if (!response.ok) {
      return failure(502, `Context7 mengembalikan status HTTP ${response.status}. Ketik nama teknologi manual.`);
    }

    const results = parseResults(await response.json());
    if (!results) {
      return failure(502, 'Format respons Context7 tidak dikenali. Ketik nama teknologi manual.');
    }

    if (isShared) {
      cache.delete(cacheKey);
      cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, results });
      if (cache.size > CACHE_MAX_ENTRIES) {
        const oldest = cache.keys().next().value;
        if (typeof oldest === 'string') cache.delete(oldest);
      }
    }
    return { status: 200, payload: { available: true, results, usedKey } };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return failure(504, 'Context7 tidak menjawab dalam 12 detik. Coba lagi atau ketik nama teknologi manual.');
    }
    return failure(502, 'Context7 tidak dapat dihubungi. Coba lagi atau ketik nama teknologi manual.');
  }
}
