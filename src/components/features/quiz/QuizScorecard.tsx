import React from 'react';
import type { ActiveTab, QuizQuestion, QuizStats, QuizUserAnswer } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useSettings } from '../../../context/SettingsContext';
import { Award, CheckCircle2, XCircle, RotateCcw, Search, Trophy } from 'lucide-react';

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
  const correctCount = userAnswers.filter((a) => a.isSafe).length;

  const verdict =
    correctCount === totalQuestions
      ? {
          title: t('verdictHighlyVigilant'),
          badgeColor: 'bg-risk-low-soft text-risk-low-ink border-risk-low-border',
          description: t('quizResultPerfect'),
        }
      : correctCount >= 3
        ? {
            title: t('verdictAdequatelyVigilant'),
            badgeColor: 'bg-accent-soft text-accent border-accent-border',
            description: t('quizResultGood'),
          }
        : {
            title: t('verdictNeedsVigilance'),
            badgeColor: 'bg-risk-medium-soft text-risk-medium-ink border-risk-medium-border',
            description: t('quizResultNeedsPractice'),
          };

  const formatShortLabel = (context: string) =>
    context
      .replace(/^Simulasi\s+/i, '')
      .replace(/\s+Simulation$/i, '')
      .trim();

  return (
    <Card className="text-center py-8 sm:py-10 px-5 sm:px-10 space-y-6 animate-cg-fade-up">
      <div className="w-16 h-16 rounded-full bg-brand-soft border border-brand-border flex items-center justify-center mx-auto text-brand">
        <Award className="w-8 h-8" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span
            className={`inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-badge border ${verdict.badgeColor}`}
          >
            {verdict.title}
          </span>
          {isNewBest && (
            <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-badge bg-brand-soft text-brand border border-brand-border">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('quizNewBestBadge')}</span>
            </span>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
          {t('scoreHeadingTitle')} {correctCount} {t('scenarioOf')} {totalQuestions}{' '}
          {t('scoreHeadingSub')}
        </h2>
        <p className="text-xs sm:text-sm text-ink-muted max-w-lg mx-auto leading-relaxed">
          {verdict.description}
        </p>
        <p className="text-xs text-ink-secondary font-medium">
          {t('quizBestScoreLabel')}: {quizStats.bestScore}/{quizStats.bestTotal} ·{' '}
          {t('quizSessionsLabel')}: {quizStats.sessionsCompleted}
        </p>
      </div>

      <div className="pt-5 border-t border-hairline text-left space-y-3">
        <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
          {t('scenarioEvaluation')}
        </h3>
        <div className="space-y-2">
          {questions.map((q, idx) => {
            const answer = userAnswers.find((a) => a.questionId === q.id);
            const isCorrect = answer ? answer.isSafe : false;

            return (
              <div
                key={q.id}
                className="p-3 rounded-control border border-hairline bg-surface-muted flex items-center justify-between text-xs flex-wrap gap-2"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-ink">
                    {t('scenarioLabel')} {idx + 1}: {formatShortLabel(q.scenarioContext)}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-badge bg-accent-soft text-accent border border-accent-border">
                    {q.trapAnalysis.tacticName}
                  </span>
                </div>
                <span
                  className={`font-bold flex items-center gap-1 ${
                    isCorrect ? 'text-risk-low-ink' : 'text-risk-high-ink'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-risk-low" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-risk-high" aria-hidden="true" />
                  )}
                  <span>{isCorrect ? t('safeLabel') : t('riskyLabel')}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
        <Button variant="outline" size="md" onClick={onRestart} className="w-full sm:w-auto">
          <RotateCcw className="w-4 h-4 mr-2" aria-hidden="true" />
          <span>{t('retakeQuizBtn')}</span>
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => onNavigate('analyzer')}
          className="w-full sm:w-auto"
        >
          <Search className="w-4 h-4 mr-2" aria-hidden="true" />
          <span>{t('tryAnalyzePersonal')}</span>
        </Button>
      </div>
    </Card>
  );
};
