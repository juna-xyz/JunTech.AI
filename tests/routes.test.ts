import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, resolvePath } from '../src/services/routes.ts';

const PATHS = [
  '/',
  '/blueprint',
  '/cysec',
  '/cysec/analyzer',
  '/cysec/qris',
  '/cysec/quiz',
  '/network',
  '/network/lab',
  '/network/calc',
  '/network/review',
];

test('every canonical path resolves to itself', () => {
  assert.deepEqual(Object.keys(ROUTES).sort(), [...PATHS].sort());
  for (const path of PATHS) assert.equal(resolvePath(path, ''), path);
});

test('links from before CySec open the matching CySec page', () => {
  for (const old of ['/analyzer', '/qris', '/quiz']) {
    assert.equal(resolvePath(old, ''), `/cysec${old}`);
    assert.equal(resolvePath('/', `#${old}`), `/cysec${old}`);
  }
});

test('ignores trailing slashes', () => {
  assert.equal(resolvePath('/network/', ''), '/network');
  assert.equal(resolvePath('/cysec/quiz//', ''), '/cysec/quiz');
  assert.equal(resolvePath('/qris/', ''), '/cysec/qris');
  assert.equal(resolvePath('/', '#/analyzer/'), '/cysec/analyzer');
});

test('an ordinary anchor does not change the page', () => {
  for (const hash of ['', '#', '#main-content', '#constructor', '#__proto__']) {
    assert.equal(resolvePath('/blueprint', hash), '/blueprint');
  }
});

test('a known hash wins over the pathname', () => {
  assert.equal(resolvePath('/blueprint', '#/quiz'), '/cysec/quiz');
  assert.equal(resolvePath('/network', '#/'), '/');
});

test('unknown paths open Home', () => {
  for (const path of ['', '/nope', '/cysec/nope', '/analyzer/extra', '/constructor']) {
    assert.equal(resolvePath(path, ''), '/');
  }
});

test('CySec paths open the right sub tab', () => {
  assert.deepEqual(ROUTES['/cysec'], { tab: 'cysec', sub: 'overview' });
  assert.deepEqual(ROUTES['/cysec/analyzer'], { tab: 'cysec', sub: 'analyzer' });
  assert.deepEqual(ROUTES['/cysec/qris'], { tab: 'cysec', sub: 'qris' });
  assert.deepEqual(ROUTES['/cysec/quiz'], { tab: 'cysec', sub: 'quiz' });
});

test('Network paths open the right sub tab', () => {
  assert.deepEqual(ROUTES['/network'], { tab: 'network', sub: 'learn' });
  assert.deepEqual(ROUTES['/network/lab'], { tab: 'network', sub: 'lab' });
  assert.deepEqual(ROUTES['/network/calc'], { tab: 'network', sub: 'calc' });
  assert.deepEqual(ROUTES['/network/review'], { tab: 'network', sub: 'review' });
  assert.equal(resolvePath('/network/learn', ''), '/network');
});
