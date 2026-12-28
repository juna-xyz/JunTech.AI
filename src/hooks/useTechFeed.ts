import { useEffect, useState } from 'react';
import type { TechFeedPayload } from '../types';

const REFRESH_MS = 3 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12_000;
const EMPTY_FEED: TechFeedPayload = { available: false, items: [], updatedAt: null };

/** Null until the first attempt settles, so a slow start is not reported as a failure. */
export function useTechFeed(): TechFeedPayload | null {
  const [feed, setFeed] = useState<TechFeedPayload | null>(null);

  useEffect(() => {
    let inFlight: AbortController | null = null;
    let lastAttempt = 0;

    // Older headlines, or the local tips, stay on screen when a refresh fails.
    const keepCurrent = () => setFeed((current) => current ?? EMPTY_FEED);

    const refresh = async () => {
      if (document.visibilityState !== 'visible') return;
      if (!navigator.onLine) {
        keepCurrent();
        return;
      }
      lastAttempt = Date.now();
      const request = new AbortController();
      inFlight = request;
      // Not AbortSignal.any(): older Safari lacks it, and unmount has to abort too.
      AbortSignal.timeout(REQUEST_TIMEOUT_MS).addEventListener('abort', () => request.abort());
      try {
        const response = await fetch('/api/tech-feed', { signal: request.signal });
        const data = (await response.json()) as Partial<TechFeedPayload> | null;
        if (response.ok && data?.available && Array.isArray(data.items)) {
          setFeed({ available: true, items: data.items, updatedAt: data.updatedAt ?? null });
        } else {
          keepCurrent();
        }
      } catch {
        keepCurrent();
      }
    };

    const refreshIfStale = () => {
      if (Date.now() - lastAttempt >= REFRESH_MS) void refresh();
    };

    void refresh();
    const interval = window.setInterval(() => void refresh(), REFRESH_MS);
    document.addEventListener('visibilitychange', refreshIfStale);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshIfStale);
      inFlight?.abort();
    };
  }, []);

  return feed;
}
