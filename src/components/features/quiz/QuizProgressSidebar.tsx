import React from 'react';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import type { QuizQuestion, QuizStats, QuizUserAnswer } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';

interface QuizProgressSidebarProps {
  questions: QuizQuestion[];
  currentIndex: number;
  userAnswers: QuizUserAnswer[];
  totalBankCount: number;
  quizStats: QuizStats;
}

export const QuizProgressSidebar: React.FC<QuizProgressSidebarProps> = ({
  questions,
  currentIndex,
  userAnswers,
  totalBankCount,
  quizStats,
}) => {
  const { t } = useSettings();
  const correctCount = userAnswers.filter((answer) => answer.isSafe).length;

  return (
    <aside className="space-y-6 border-t border-hairline pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0" aria-labelledby="scenario-progress-heading">
      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="scenario-progress-heading" className="text-base font-bold tracking-tight text-ink">{t('scenarioProgressTitle')}</h2>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-accent">
            {correctCount}/{questions.length} {t('safeLabel')}
          </span>
        </div>

        <ol className="mt-3 divide-y divide-hairline border-y border-hairline">
          {questions.map((question, index) => {
            const answer = userAnswers.find((item) => item.questionId === question.id);
            const isCurrent = index === currentIndex;
            const Icon = answer ? (answer.isSafe ? CheckCircle2 : XCircle) : Clock3;
            const title = answer
              ? question.scenarioContext.replace(/^Simulasi\s+/i, '').replace(/\s+Simulation$/i, '')
              : question.channel;
            return (
              <li
                key={question.id}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex min-h-11 items-center gap-3 px-2 text-sm transition-colors aria-[current=step]:bg-brand-soft aria-[current=step]:font-semibold"
              >
                <span className="w-6 text-center text-xs font-semibold tabular-nums text-ink-muted">{String(index + 1).padStart(2, '0')}</span>
                <span className="flex-1 py-1.5 text-ink-secondary">{title}</span>
                {answer && <span className="sr-only">{t(answer.isSafe ? 'safeLabel' : 'riskyLabel')}</span>}
                {isCurrent && !answer
                  ? <span className="shrink-0 text-xs font-semibold text-accent">{t('activeLabel')}</span>
                  : <Icon className={`size-4 shrink-0 ${answer ? (answer.isSafe ? 'text-risk-low-ink' : 'text-risk-high-ink') : 'text-ink-muted'}`} aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold tracking-tight text-ink">{t('quizStatsTitle')}</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-muted">{t('quizBankLabel')}</dt>
            <dd className="font-semibold tabular-nums text-ink">{totalBankCount}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-muted">{t('quizBestScoreLabel')}</dt>
            <dd className="font-semibold tabular-nums text-accent">
              {quizStats.sessionsCompleted > 0 ? `${quizStats.bestScore}/${quizStats.bestTotal}` : '—'}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-muted">{t('quizSessionsLabel')}</dt>
            <dd className="font-semibold tabular-nums text-ink">{quizStats.sessionsCompleted}</dd>
          </div>
        </dl>
      </section>

      <details className="border-t border-hairline py-3">
        <summary className="list-item min-h-11 cursor-pointer py-2 text-sm font-semibold text-ink">{t('scoringTitle')}</summary>
        <ul className="space-y-2 pb-3 ps-4 text-sm leading-relaxed text-ink-muted">
          <li>{t('scoringRule1')}</li>
          <li>{t('scoringRule2')}</li>
          <li>{t('scoringRule3')}</li>
        </ul>
        <p className="border-t border-hairline pt-3 text-sm leading-relaxed text-ink-muted">{t('thinkBeforeReminderDesc')}</p>
      </details>
    </aside>
  );
};
