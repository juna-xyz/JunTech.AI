import type { QuizStats } from '../../types/index.ts';

const QUIZ_STATS_KEY = 'juntech_quiz_stats';

const EMPTY_STATS: QuizStats = {
  bestScore: 0,
  bestTotal: 5,
  sessionsCompleted: 0,
  lastPlayedAt: null,
};

export function loadQuizStats(): QuizStats {
  try {
    const raw = localStorage.getItem(QUIZ_STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_STATS };
    const obj = parsed as Record<string, unknown>;

    const bestScore =
      typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) && obj.bestScore >= 0
        ? obj.bestScore
        : 0;
    const bestTotal =
      typeof obj.bestTotal === 'number' && Number.isFinite(obj.bestTotal) && obj.bestTotal > 0
        ? obj.bestTotal
        : 5;
    const sessionsCompleted =
      typeof obj.sessionsCompleted === 'number' &&
      Number.isFinite(obj.sessionsCompleted) &&
      obj.sessionsCompleted >= 0
        ? obj.sessionsCompleted
        : 0;
    const lastPlayedAt = typeof obj.lastPlayedAt === 'string' ? obj.lastPlayedAt : null;

    return {
      bestScore: Math.min(bestScore, bestTotal),
      bestTotal,
      sessionsCompleted,
      lastPlayedAt,
    };
  } catch {
    return { ...EMPTY_STATS };
  }
}

export function recordQuizResult(
  score: number,
  total: number
): { stats: QuizStats; isNewBest: boolean } {
  const prev = loadQuizStats();
  const safeTotal = Math.max(1, total);
  const safeScore = Math.max(0, Math.min(score, safeTotal));

  const prevRatio = prev.sessionsCompleted > 0 ? prev.bestScore / Math.max(1, prev.bestTotal) : -1;
  const currentRatio = safeScore / safeTotal;
  const isNewBest = prev.sessionsCompleted === 0 || currentRatio > prevRatio;

  const next: QuizStats = {
    bestScore: isNewBest ? safeScore : prev.bestScore,
    bestTotal: isNewBest ? safeTotal : prev.bestTotal,
    sessionsCompleted: prev.sessionsCompleted + 1,
    lastPlayedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(QUIZ_STATS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode errors
  }

  return { stats: next, isNewBest };
}

export function resetQuizStats(): QuizStats {
  try {
    localStorage.removeItem(QUIZ_STATS_KEY);
  } catch {
    // Ignore storage errors
  }
  return { ...EMPTY_STATS };
}
