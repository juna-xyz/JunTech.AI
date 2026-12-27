import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import type { QuizOption, QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { useSettings } from '../../../context/SettingsContext';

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
  const { isSafe } = selectedOption;
  const VerdictIcon = isSafe ? CheckCircle2 : XCircle;

  return (
    <section className="quiz-advance space-y-5 rounded-card border border-hairline bg-surface p-4 sm:p-6" aria-labelledby="quiz-feedback-heading">
      <div className={`space-y-2 rounded-control p-4 ${isSafe ? 'bg-risk-low-soft' : 'bg-risk-high-soft'}`}>
        <h3
          id="quiz-feedback-heading"
          tabIndex={-1}
          className={`flex items-start gap-2 text-base font-bold focus:outline-none ${isSafe ? 'text-risk-low-ink' : 'text-risk-high-ink'}`}
        >
          <VerdictIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {t(isSafe ? 'feedbackCorrect' : 'feedbackIncorrect')}
        </h3>
        <p className="max-w-[65ch] text-[15px] leading-relaxed text-ink">{selectedOption.feedbackExplanation}</p>
      </div>

      <div className="space-y-3">
        <h4 className="text-lg font-bold tracking-tight text-ink">{t('explainTrapTitle')}</h4>
        <p className="text-sm font-semibold text-ink-muted">{question.trapAnalysis.tacticName}</p>
        <dl className="grid gap-4 leading-relaxed sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-ink">{t('howItManipulatesLabel')}</dt>
            <dd className="mt-1 text-[15px] text-ink-secondary">{question.trapAnalysis.manipulationMechanism}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink">{t('practicalLessonLabel')}</dt>
            <dd className="mt-1 text-[15px] text-ink-secondary">{question.trapAnalysis.safetyLesson}</dd>
          </div>
        </dl>
      </div>

      <div className="flex items-start gap-2.5 border-t border-hairline pt-4 text-[15px] leading-relaxed text-ink-secondary">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <p><strong className="text-ink">{t('learningPoint')}</strong> {question.learningTakeaway}</p>
      </div>

      <div className="flex flex-col sm:items-end">
        <Button onClick={onNextQuestion} className="gap-2">
          {t(questionIndex < totalQuestions - 1 ? 'nextScenario' : 'finishQuiz')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
};
