import React from 'react';
import { QuizOption, QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { useSettings } from '../../../context/SettingsContext';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Zap,
  ArrowRight,
  Award,
  Lightbulb,
} from 'lucide-react';

interface QuizFeedbackDrawerProps {
  question: QuizQuestion;
  selectedOption: QuizOption;
  questionIndex: number;
  totalQuestions: number;
  onNextQuestion: () => void;
}

export const QuizFeedbackDrawer: React.FC<QuizFeedbackDrawerProps> = ({
  question,
  selectedOption,
  questionIndex,
  totalQuestions,
  onNextQuestion,
}) => {
  const { t } = useSettings();

  return (
    <div
      aria-live="polite"
      className={`p-4 sm:p-5 rounded-control border-2 space-y-4 animate-cg-fade-up ${
        selectedOption.isSafe
          ? 'bg-risk-low-soft border-risk-low-border'
          : 'bg-risk-high-soft border-risk-high-border'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5">
          {selectedOption.isSafe ? (
            <CheckCircle2 className="w-6 h-6 text-risk-low" aria-hidden="true" />
          ) : (
            <XCircle className="w-6 h-6 text-risk-high" aria-hidden="true" />
          )}
        </div>
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3
              className={`text-xs font-bold uppercase tracking-wider ${
                selectedOption.isSafe ? 'text-risk-low-ink' : 'text-risk-high-ink'
              }`}
            >
              {selectedOption.isSafe ? t('feedbackCorrect') : t('feedbackIncorrect')}
            </h3>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-badge border ${
                selectedOption.isSafe
                  ? 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
                  : 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
              }`}
            >
              {selectedOption.isSafe ? t('decisionSafe') : t('decisionRisky')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink leading-relaxed">
            {selectedOption.feedbackExplanation}
          </p>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 rounded-control bg-surface border border-hairline-strong space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-hairline">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-badge bg-brand-soft border border-brand-border text-brand flex items-center justify-center shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-ink">{t('explainTrapTitle')}</h4>
              <p className="text-[11px] text-ink-muted">{t('explainTrapSubtitle')}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-badge bg-accent-soft text-accent border border-accent-border inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{question.trapAnalysis.tacticName}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-control bg-surface-muted border border-hairline space-y-1.5">
            <span className="font-bold text-risk-high-ink flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <AlertTriangle className="w-3.5 h-3.5 text-risk-high" aria-hidden="true" />
              <span>{t('howItManipulatesLabel')}</span>
            </span>
            <p className="text-ink-secondary leading-relaxed">
              {question.trapAnalysis.manipulationMechanism}
            </p>
          </div>
          <div className="p-3 rounded-control bg-surface-muted border border-hairline space-y-1.5">
            <span className="font-bold text-risk-low-ink flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <ShieldCheck className="w-3.5 h-3.5 text-risk-low" aria-hidden="true" />
              <span>{t('practicalLessonLabel')}</span>
            </span>
            <p className="text-ink-secondary leading-relaxed">
              {question.trapAnalysis.safetyLesson}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-hairline flex items-start gap-2 text-xs text-ink-secondary">
        <Lightbulb className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <span className="leading-relaxed">
          <strong className="text-ink">{t('learningPoint')}</strong> {question.learningTakeaway}
        </span>
      </div>

      <div className="flex justify-end pt-2 border-t border-hairline">
        <Button variant="primary" size="md" onClick={onNextQuestion}>
          {questionIndex < totalQuestions - 1 ? (
            <>
              <span>{t('nextScenario')}</span>
              <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>{t('finishQuiz')}</span>
              <Award className="w-4 h-4 ml-2" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
