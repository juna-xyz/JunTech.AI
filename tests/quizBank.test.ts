import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUIZ_SESSION_SIZE,
  getQuizQuestions,
  getQuizQuestionsByIds,
  drawRandomQuizSession,
} from '../src/services/quiz/quizData.ts';

test('provides 12 matching bilingual scenarios with exactly 1 safe option each', () => {
  const idBank = getQuizQuestions('id');
  const enBank = getQuizQuestions('en');

  assert.equal(idBank.length, 12);
  assert.equal(enBank.length, 12);

  for (let i = 0; i < idBank.length; i += 1) {
    const idQ = idBank[i];
    const enQ = enBank[i];
    assert.equal(idQ.id, enQ.id);
    assert.equal(idQ.channel, enQ.channel);
    assert.equal(idQ.options.length, enQ.options.length);
    assert.equal(idQ.options.filter((o) => o.isSafe).length, 1);
    assert.equal(enQ.options.filter((o) => o.isSafe).length, 1);
    for (let j = 0; j < idQ.options.length; j += 1) {
      assert.equal(idQ.options[j].id, enQ.options[j].id);
      assert.equal(idQ.options[j].isSafe, enQ.options[j].isSafe);
    }
  }
});

test('draws 5 unique scenarios per session and prioritizes unseen IDs on replay', () => {
  const firstSession = drawRandomQuizSession('id', QUIZ_SESSION_SIZE, [], () => 0.42);
  assert.equal(firstSession.length, 5);
  const firstIds = firstSession.map((q) => q.id);
  assert.equal(new Set(firstIds).size, 5);

  const secondSession = drawRandomQuizSession('id', QUIZ_SESSION_SIZE, firstIds, () => 0.37);
  assert.equal(secondSession.length, 5);
  for (const q of secondSession) {
    assert.equal(firstIds.includes(q.id), false);
  }
});

test('preserves exact session scenario order across ID and EN lookups', () => {
  const ids = [12, 3, 7, 1, 9];
  const localizedEn = getQuizQuestionsByIds('en', ids);
  assert.deepEqual(
    localizedEn.map((q) => q.id),
    ids
  );
  assert.equal(localizedEn[0].channel, 'WhatsApp');
  assert.equal(localizedEn[2].channel, 'QRIS');
});
