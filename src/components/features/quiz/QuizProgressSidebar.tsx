import React from 'react';
import type { QuizQuestion, QuizStats, QuizUserAnswer } from '../../../types';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Lock,
  Award,
  ShieldCheck,
  Trophy,
} from 'lucide-react';

interface QuizProgressSidebarProps {
  questions: QuizQuestion[];
  currentIndex: number;
  userAnswers: QuizUserAnswer[];
  isCompleted: boolean;
  totalBankCount: number;
  quizStats: QuizStats;
}

export const QuizProgressSidebar: React.FC<QuizProgressSidebarProps> = ({
  questions,
  currentIndex,
  userAnswers,
  isCompleted,
  totalBankCount,
  quizStats,
}) => {
  const { t } = useSettings();
  const correctCount = userAnswers.filter((a) => a.isSafe).length;

  const getScenarioStatus = (idx: number): 'done' | 'active' | 'locked' => {
    if (isCompleted || idx < currentIndex) return 'done';
    if (idx === currentIndex) return 'active';
    return 'locked';
  };

  const formatShortLabel = (context: string) =>
    context
      .replace(/^Simulasi\s+/i, '')
      .replace(/\s+Simulation$/i, '')
      .trim();

  return (
    <aside className="lg:col-span-4 space-y-4" aria-label={t('scenarioProgressTitle')}>
      <Card className="space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-hairline gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
            <h2 className="text-xs font-bold text-ink uppercase tracking-wider">
              {t('scenarioProgressTitle')}
            </h2>
          </div>
          <span className="text-[11px] font-bold text-accent bg-accent-soft px-2 py-0.5 rounded-badge border border-accent-border">
            {correctCount} / {userAnswers.length} {t('safeLabel')}
          </span>
        </div>

        <ul className="space-y-2">
          {questions.map((q, idx) => {
            const status = getScenarioStatus(idx);
            const answer = userAnswers.find((a) => a.questionId === q.id);
            const answeredCorrectly = answer ? answer.isSafe : null;

            return (
              <li
                key={q.id}
                className={`flex items-center gap-2.5 p-2.5 rounded-control border text-xs transition-colors ${
                  status === 'active'
                    ? 'border-brand-border bg-brand-soft text-ink font-semibold'
                    : status === 'done'
                      ? 'border-hairline bg-surface-muted text-ink-secondary'
                      : 'border-hairline bg-surface-muted/40 text-ink-muted opacity-65'
                }`}
              >
                <span className="shrink-0" aria-hidden="true">
                  {status === 'done' ? (
                    answeredCorrectly ? (
                      <CheckCircle2 className="w-4 h-4 text-risk-low" />
                    ) : (
                      <XCircle className="w-4 h-4 text-risk-high" />
                    )
                  ) : status === 'active' ? (
                    <span className="w-4 h-4 rounded-full bg-brand inline-flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-ink-subtle" />
                  )}
                </span>
                <span className="leading-tight flex-1 truncate">
                  <span className="font-bold text-accent mr-1">S{idx + 1}:</span>
                  {formatShortLabel(q.scenarioContext)}
                </span>
                {status === 'active' && (
                  <span className="text-[10px] font-bold text-accent bg-surface px-1.5 py-0.5 rounded-badge border border-brand-border shrink-0">
                    {t('activeLabel')}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card variant="muted" className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <h2 className="text-xs font-bold text-ink uppercase tracking-wider">
            {t('quizStatsTitle')}
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-control bg-surface border border-hairline">
            <span className="text-[10px] text-ink-muted block">{t('quizBankLabel')}</span>
            <span className="text-xs font-bold text-ink">{totalBankCount}</span>
          </div>
          <div className="p-2 rounded-control bg-surface border border-hairline">
            <span className="text-[10px] text-ink-muted block">{t('quizBestScoreLabel')}</span>
            <span className="text-xs font-bold text-accent">
              {quizStats.sessionsCompleted > 0
                ? `${quizStats.bestScore}/${quizStats.bestTotal}`
                : '--'}
            </span>
          </div>
          <div className="p-2 rounded-control bg-surface border border-hairline">
            <span className="text-[10px] text-ink-muted block">{t('quizSessionsLabel')}</span>
            <span className="text-xs font-bold text-ink">{quizStats.sessionsCompleted}</span>
          </div>
        </div>
      </Card>

      <Card variant="muted" className="space-y-2.5">
        <h2 className="text-xs font-bold text-ink uppercase tracking-wider">{t('scoringTitle')}</h2>
        <ul className="space-y-1.5 text-xs text-ink-muted leading-relaxed">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('scoringRule1')}</span>
          </li>
          <li className="flex items-start gap-2">
            <XCircle className="w-3.5 h-3.5 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('scoringRule2')}</span>
          </li>
          <li className="flex items-start gap-2">
            <Award className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('scoringRule3')}</span>
          </li>
        </ul>
      </Card>

      <div className="flex items-start gap-3 p-3.5 rounded-control bg-brand-soft border border-brand-border">
        <ShieldCheck className="w-5 h-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-ink">{t('thinkBeforeReminderTitle')}</p>
          <p className="text-xs text-ink-secondary leading-relaxed">
            {t('thinkBeforeReminderDesc')}
          </p>
        </div>
      </div>
    </aside>
  );
};
