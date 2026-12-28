import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUIZ_SESSION_SIZE,
  getQuizQuestions,
  localizeQuizSession,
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

test('mixes the answers, and keeps questions and answers in place when the language changes', () => {
  let seed = 7;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drawn = drawRandomQuizSession('id', 12, [], rng);
  const english = localizeQuizSession('en', drawn);
  const orderOf = (session: typeof drawn) => session.map((q) => [q.id, q.options.map((option) => option.id)]);

  assert.deepEqual(orderOf(english), orderOf(drawn));
  assert.notEqual(english[0].messageContent, drawn[0].messageContent);
  const safePositions = new Set(drawn.map((q) => q.options.findIndex((option) => option.isSafe)));
  assert.equal(safePositions.size, 3);
});
