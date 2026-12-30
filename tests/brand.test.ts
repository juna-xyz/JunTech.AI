import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const LOGO = 'assets/images/juntech-globe.svg';

test('the header mark draws the same globe as the app icon', () => {
  const getShapes = (source: string) =>
    [...source.matchAll(/\s(?:d|cx|cy|r)="([^"]+)"/g)].map(([, value]) => value).sort();
  const shapes = getShapes(read(`public/${LOGO}`));
  assert.ok(shapes.length > 0);
  assert.deepEqual(getShapes(read('src/components/common/BrandMark.tsx')), shapes);
});

test('every icon link points to an existing file and carries the current cache version', () => {
  const links = ['index.html', 'public/manifest.webmanifest'].flatMap((file) =>
    [...read(file).matchAll(/"\/(assets\/[^"?]+)(\?v=\d+)?"/g)].map(([, path, version]) => ({ path, version }))
  );
  assert.equal(links.length, 6);
  for (const { path, version } of links) {
    assert.ok(existsSync(new URL(`../public/${path}`, import.meta.url)), path);
    assert.equal(version, '?v=3', path);
  }
  assert.ok(links.some(({ path }) => path === LOGO));
  assert.ok(read('vite.config.ts').includes(`'${LOGO}'`));
  assert.ok(read('README.md').includes(`public/${LOGO}`));
});
