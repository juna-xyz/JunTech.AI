import type { QuizQuestion } from '../../types/index.ts';
import { QUIZ_QUESTIONS_ID } from './quizBankId.ts';
import { QUIZ_QUESTIONS_EN } from './quizBankEn.ts';

export const QUIZ_SESSION_SIZE = 5;

export const QUIZ_QUESTIONS: QuizQuestion[] = QUIZ_QUESTIONS_ID;

function shuffleArray<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getQuizQuestions(lang: 'id' | 'en'): QuizQuestion[] {
  return lang === 'en' ? QUIZ_QUESTIONS_EN : QUIZ_QUESTIONS_ID;
}

export function getQuizQuestionsByIds(lang: 'id' | 'en', ids: number[]): QuizQuestion[] {
  const bank = getQuizQuestions(lang);
  const byId = new Map<number, QuizQuestion>(bank.map((q) => [q.id, q]));
  return ids.map((id) => byId.get(id)).filter((q): q is QuizQuestion => Boolean(q));
}

export function drawRandomQuizSession(
  lang: 'id' | 'en',
  count: number = QUIZ_SESSION_SIZE,
  excludeIds: number[] = [],
  rng: () => number = Math.random
): QuizQuestion[] {
  const bank = getQuizQuestions(lang);
  const targetCount = Math.max(1, Math.min(count, bank.length));
  const excludeSet = new Set(excludeIds);

  const freshPool = shuffleArray(
    bank.filter((q) => !excludeSet.has(q.id)),
    rng
  );
  const previousPool = shuffleArray(
    bank.filter((q) => excludeSet.has(q.id)),
    rng
  );

  return [...freshPool, ...previousPool].slice(0, targetCount);
}
