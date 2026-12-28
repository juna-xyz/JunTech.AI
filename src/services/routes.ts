import type { AppPath, AppRoute } from '../types/index.ts';

export const ROUTES: Record<AppPath, AppRoute> = {
  '/': { tab: 'home' },
  '/blueprint': { tab: 'blueprint' },
  '/cysec': { tab: 'cysec', sub: 'overview' },
  '/cysec/analyzer': { tab: 'cysec', sub: 'analyzer' },
  '/cysec/qris': { tab: 'cysec', sub: 'qris' },
  '/cysec/quiz': { tab: 'cysec', sub: 'quiz' },
  '/network': { tab: 'network' },
};

const KNOWN_PATHS = new Map<string, AppPath>([
  ...(Object.keys(ROUTES) as AppPath[]).map((path): [string, AppPath] => [path, path]),
  // Shared links and the installed PWA shortcut still use the addresses from before CySec existed.
  ['/analyzer', '/cysec/analyzer'],
  ['/qris', '/cysec/qris'],
  ['/quiz', '/cysec/quiz'],
]);

const withoutTrailingSlash = (value: string) => value.replace(/(.)\/+$/, '$1');

/** Turns a browser address into its current path. Old `#/...` links win over the pathname. */
export function resolvePath(pathname: string, hash: string): AppPath {
  return (
    KNOWN_PATHS.get(withoutTrailingSlash(hash.slice(1))) ??
    KNOWN_PATHS.get(withoutTrailingSlash(pathname)) ??
    '/'
  );
}
