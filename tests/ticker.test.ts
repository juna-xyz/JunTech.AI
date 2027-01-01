import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { NO_HOLDS, canSwapNews, isMoving, loopStartFor, togglePaused } from '../src/services/home/ticker.ts';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

test('one tap stops the ticker and the next tap starts it again', () => {
  const stopped = togglePaused(NO_HOLDS);
  assert.equal(isMoving(stopped), false);
  assert.equal(isMoving(togglePaused(stopped)), true);
});

test('a temporary hold ends on its own but never undoes a chosen pause', () => {
  const hovering = { ...NO_HOLDS, hovered: true };
  assert.equal(isMoving(hovering), false);
  assert.equal(isMoving({ ...hovering, hovered: false }), true);
  assert.equal(isMoving({ ...togglePaused(hovering), hovered: false }), false);
});

test('resuming works even while a hover or focus hold is stuck', () => {
  const stuck = { ...NO_HOLDS, paused: true, hovered: true, focused: true };
  assert.equal(isMoving(togglePaused(stuck)), true);
});

test('resuming keeps the hold of a headline that still has keyboard focus', () => {
  const resumed = togglePaused({ ...NO_HOLDS, paused: true, focused: true }, true);
  assert.equal(resumed.paused, false);
  assert.equal(isMoving(resumed), false);
  assert.equal(canSwapNews({ ...resumed, offscreen: true }), false);
});

test('the ticker rests while it is scrolled out of view and keeps a chosen pause', () => {
  assert.equal(isMoving({ ...NO_HOLDS, offscreen: true }), false);
  assert.equal(togglePaused({ ...NO_HOLDS, offscreen: true }).offscreen, true);
});

test('fresh news never replaces a headline that someone reads or has focused', () => {
  assert.equal(canSwapNews(NO_HOLDS), true);
  assert.equal(canSwapNews({ ...NO_HOLDS, paused: true }), false);
  assert.equal(canSwapNews({ ...NO_HOLDS, paused: true, offscreen: true }), true);
  // Removing a focused link would leave the ticker waiting for a blur that never comes.
  assert.equal(canSwapNews({ ...NO_HOLDS, focused: true, offscreen: true }), false);
});

test('keyboard focus moves the loop only when the link is not fully in view', () => {
  const view = { loopWidth: 1000, viewWidth: 400 };
  // At 25% the first 250px have left the screen.
  assert.equal(loopStartFor({ left: 300, width: 200 }, 0.25, view), 0.25);
  assert.equal(loopStartFor({ left: 100, width: 200 }, 0.25, view), 0.1);
  assert.equal(loopStartFor({ left: 600, width: 200 }, 0.25, view), 0.6);
});

test('no stylesheet rule can hold the ticker through sticky focus or a sticky touch hover', () => {
  assert.doesNotMatch(css, /ticker[^{}]*:(?:focus-within|hover|has\()/);
});

test('the pause control is named in both languages', () => {
  for (const language of ['id', 'en'] as const) {
    assert.ok(TRANSLATIONS[language].tickerPause);
    assert.ok(TRANSLATIONS[language].tickerResume);
    assert.ok(TRANSLATIONS[language].tickerPaused);
  }
  assert.notEqual(TRANSLATIONS.id.tickerPause, TRANSLATIONS.en.tickerPause);
});
