type TechFeedSource = 'Hacker News' | 'DEV';

interface TechFeedItem {
  id: string;
  title: string;
  url: string;
  source: TechFeedSource;
}

interface TechFeedPayload {
  available: boolean;
  items: TechFeedItem[];
  updatedAt: string | null;
}

export interface TechFeedResponse {
  status: number;
  payload: TechFeedPayload;
}

const HACKER_NEWS_URL = 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=8';
const DEV_URL = 'https://dev.to/api/articles?per_page=6&top=1';
const UPSTREAM_TIMEOUT_MS = 8_000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_TITLE_LENGTH = 120;
const MAX_URL_LENGTH = 500;
// Zero-width marks and direction overrides can hide or reorder the text around a title.
const INVISIBLE_CHARACTERS = /[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
const SPACES_AND_CONTROLS = /[\s\u0000-\u001f\u007f-\u009f]+/g;

// shortcut: cache per instance, cukup untuk trafik awal
let cached: { expiresAt: number; payload: TechFeedPayload } | null = null;
let pending: Promise<TechFeedPayload> | null = null;

function toTitle(value: unknown): string {
  if (typeof value !== 'string') return '';
  const title = value.replace(INVISIBLE_CHARACTERS, '').replace(SPACES_AND_CONTROLS, ' ').trim();
  if (title.length <= MAX_TITLE_LENGTH) return title;
  // The cut can land inside an emoji, so drop a leftover half.
  return `${title.slice(0, MAX_TITLE_LENGTH - 1).replace(/[\ud800-\udbff]$/, '').trimEnd()}…`;
}

function toHttpsUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > MAX_URL_LENGTH) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

/** Upstream data is untrusted: keep a clean title and an https link, and drop everything else. */
function toFeedItems(list: unknown, source: TechFeedSource): TechFeedItem[] {
  if (!Array.isArray(list)) return [];
  return list.flatMap((entry: unknown): TechFeedItem[] => {
    const raw = (entry ?? {}) as { title?: unknown; url?: unknown };
    const title = toTitle(raw.title);
    const url = toHttpsUrl(raw.url);
    return title && url ? [{ id: url, title, url, source }] : [];
  });
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    // Both hosts are fixed. A redirect would lead somewhere this file never approved.
    redirect: 'error',
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Upstream returned HTTP ${response.status}`);
  return response.json();
}

async function loadFeed(): Promise<TechFeedPayload> {
  const [hackerNews, dev] = await Promise.allSettled([fetchJson(HACKER_NEWS_URL), fetchJson(DEV_URL)]);
  const items = [
    ...(hackerNews.status === 'fulfilled'
      ? toFeedItems((hackerNews.value as { hits?: unknown } | null)?.hits, 'Hacker News')
      : []),
    ...(dev.status === 'fulfilled' ? toFeedItems(dev.value, 'DEV') : []),
  ];
  const unique = [...new Map(items.map((item) => [item.id, item])).values()];

  if (unique.length === 0) {
    // Yesterday's headlines beat none, and their updatedAt still says how old they are.
    return cached?.payload ?? { available: false, items: [], updatedAt: null };
  }
  const payload: TechFeedPayload = { available: true, items: unique, updatedAt: new Date().toISOString() };
  cached = { expiresAt: Date.now() + CACHE_TTL_MS, payload };
  return payload;
}

/**
 * Answers 200 even when both upstreams fail. The client falls back to its own tips,
 * and a 5xx would only add a red line to every visitor's console.
 */
export async function handleTechFeed(): Promise<TechFeedResponse> {
  if (cached && cached.expiresAt > Date.now()) return { status: 200, payload: cached.payload };
  // Visitors who arrive while the cache is empty share one upstream call.
  pending ??= loadFeed().finally(() => {
    pending = null;
  });
  return { status: 200, payload: await pending };
}
