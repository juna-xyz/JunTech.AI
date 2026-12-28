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

/** The same session in the other language, with the questions and answers in the same order. */
export function localizeQuizSession(lang: 'id' | 'en', session: QuizQuestion[]): QuizQuestion[] {
  const bank = getQuizQuestions(lang);
  return session.flatMap((drawn) => {
    const question = bank.find((q) => q.id === drawn.id);
    if (!question) return [];
    const position = new Map(drawn.options.map((option, index) => [option.id, index]));
    const options = [...question.options].sort((x, y) => (position.get(x.id) ?? 0) - (position.get(y.id) ?? 0));
    return [{ ...question, options }];
  });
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

  return [...freshPool, ...previousPool]
    .slice(0, targetCount)
    .map((question) => ({ ...question, options: shuffleArray(question.options, rng) }));
}
