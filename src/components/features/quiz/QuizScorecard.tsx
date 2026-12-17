import React from 'react';
import { CheckCircle2, RotateCcw, Search, Trophy, XCircle } from 'lucide-react';
import type { ActiveTab, QuizQuestion, QuizStats, QuizUserAnswer } from '../../../types';
import { Button } from '../../ui/Button';
import { useSettings } from '../../../context/SettingsContext';

interface QuizScorecardProps {
  questions: QuizQuestion[];
  userAnswers: QuizUserAnswer[];
  quizStats: QuizStats;
  isNewBest: boolean;
  onRestart: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const QuizScorecard: React.FC<QuizScorecardProps> = ({
  questions,
  userAnswers,
  quizStats,
  isNewBest,
  onRestart,
  onNavigate,
}) => {
  const { t } = useSettings();
  const totalQuestions = questions.length;
  const correctCount = userAnswers.filter((answer) => answer.isSafe).length;

  const verdict = correctCount === totalQuestions
    ? { title: t('verdictHighlyVigilant'), color: 'text-risk-low-ink', description: t('quizResultPerfect') }
    : correctCount >= 3
      ? { title: t('verdictAdequatelyVigilant'), color: 'text-accent', description: t('quizResultGood') }
      : { title: t('verdictNeedsVigilance'), color: 'text-risk-medium-ink', description: t('quizResultNeedsPractice') };

  return (
    <section className="quiz-advance space-y-7" aria-labelledby="quiz-score-heading">
      <div className="grid gap-5 rounded-card border border-hairline bg-surface p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-9 sm:p-7">
        <div>
          <h2 id="quiz-score-heading" tabIndex={-1} className="text-sm font-semibold text-ink-muted focus:outline-none">
            {t('scoreHeadingTitle').replace(/:$/, '')}
          </h2>
          <p className="my-1 text-6xl font-bold leading-none tracking-[-0.04em] tabular-nums text-ink">
            {correctCount}<span className="text-ink-subtle">/{totalQuestions}</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">{t('scoreHeadingSub')}</p>
        </div>
        <div className="space-y-2 border-t border-hairline pt-4 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
          <p className={`text-lg font-bold leading-snug ${verdict.color}`}>{verdict.title}</p>
          <p className="max-w-[65ch] leading-relaxed text-ink-secondary">{verdict.description}</p>
          <p className="text-sm text-ink-muted">
            {t('quizBestScoreLabel')} <strong className="font-semibold tabular-nums text-ink">{quizStats.bestScore}/{quizStats.bestTotal}</strong>
            <span className="mx-2" aria-hidden="true">·</span>
            {t('quizSessionsLabel')} <strong className="font-semibold tabular-nums text-ink">{quizStats.sessionsCompleted}</strong>
          </p>
          {isNewBest && (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-accent">
              <Trophy className="size-4" aria-hidden="true" />
              {t('quizNewBestBadge')}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-bold tracking-tight text-ink">{t('scenarioEvaluation')}</h3>
        <ol className="divide-y divide-hairline border-y border-hairline">
          {questions.map((question, index) => {
            const answer = userAnswers.find((item) => item.questionId === question.id);
            const isCorrect = Boolean(answer?.isSafe);
            const ResultIcon = isCorrect ? CheckCircle2 : XCircle;

            return (
              <li key={question.id} className="flex items-start gap-3 py-3 text-sm">
                <span className="mt-0.5 w-7 shrink-0 text-center font-semibold tabular-nums text-ink-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{question.scenarioContext}</p>
                  <p className="mt-0.5 text-ink-muted">{question.trapAnalysis.tacticName}</p>
                </div>
                <span className={`flex shrink-0 items-center gap-1.5 font-semibold ${isCorrect ? 'text-risk-low-ink' : 'text-risk-high-ink'}`}>
                  <ResultIcon className="size-4" aria-hidden="true" />
                  {t(isCorrect ? 'safeLabel' : 'riskyLabel')}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-col items-stretch gap-2 sm:flex-row">
        <Button onClick={onRestart} className="gap-2">
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('retakeQuizBtn')}
        </Button>
        <Button variant="outline" onClick={() => onNavigate('analyzer')} className="gap-2">
          <Search className="size-4" aria-hidden="true" />
          {t('tryAnalyzePersonal')}
        </Button>
      </div>
    </section>
  );
};
