import React from 'react';
import { Check, MessageSquare, X } from 'lucide-react';
import type { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { QuizFeedbackDrawer } from './QuizFeedbackDrawer';
import { useSettings } from '../../../context/SettingsContext';

interface QuizScenarioCardProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedOptionId: string | null;
  isSubmitted: boolean;
  onSelectOption: (optionId: string) => void;
  onSubmitAnswer: () => void;
  onNextQuestion: () => void;
}

export const QuizScenarioCard: React.FC<QuizScenarioCardProps> = ({
  question,
  questionIndex,
  totalQuestions,
  selectedOptionId,
  isSubmitted,
  onSelectOption,
  onSubmitAnswer,
  onNextQuestion,
}) => {
  const { t } = useSettings();
  const selectedOption = question.options.find((option) => option.id === selectedOptionId);

  return (
    <div className="quiz-advance space-y-7">
      <div className="overflow-hidden rounded-card border border-hairline bg-surface">
        <div className="flex items-start gap-3 border-b border-hairline bg-surface-elevated px-4 py-3.5 sm:px-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-accent">
            <MessageSquare className="size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="quiz-scenario-heading" tabIndex={-1} className="break-words text-[15px] font-bold text-ink focus:outline-none">
              {question.senderTitle}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs leading-relaxed text-ink-muted">
              <span className="font-semibold text-ink-secondary">{question.channel}</span>
              <span aria-hidden="true">·</span>
              <span>{question.timestamp}</span>
            </p>
          </div>
        </div>
        <blockquote className="max-w-[66ch] whitespace-pre-wrap break-words px-4 py-5 text-[15px] leading-[1.65] text-ink-secondary sm:px-6 sm:text-base">
          {question.messageContent}
        </blockquote>
      </div>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmitAnswer();
        }}
      >
        <h2 id="quiz-question-heading" className="text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
          {question.questionPrompt}
        </h2>
        <p id="quiz-question-instructions" className="text-sm leading-relaxed text-ink-muted">
          {t('chooseOnePrompt')}
        </p>
        <fieldset
          role="radiogroup"
          aria-labelledby="quiz-question-heading"
          aria-describedby="quiz-question-instructions"
          disabled={isSubmitted}
          className="space-y-2"
        >
          {question.options.map((option, index) => {
            const isSelected = selectedOptionId === option.id;
            const isCorrect = isSubmitted && option.isSafe;
            const isIncorrect = isSubmitted && isSelected && !option.isSafe;

            let style = 'border-hairline-strong bg-surface';
            if (isCorrect) style = 'border-risk-low-border bg-risk-low-soft';
            else if (isIncorrect) style = 'border-risk-high-border bg-risk-high-soft';
            else if (isSelected) style = 'border-accent bg-brand-soft';
            else if (!isSubmitted) style += ' hover:border-control-line hover:bg-surface-elevated';

            return (
              <label key={option.id} className={`relative flex min-h-14 items-center gap-3 rounded-control border px-3.5 py-3 text-left transition-colors sm:px-4 ${isSubmitted ? '' : 'cursor-pointer'} ${style}`}>
                <input
                  type="radio"
                  name="quiz-choice"
                  value={option.id}
                  checked={isSelected}
                  onChange={() => onSelectOption(option.id)}
                  aria-keyshortcuts={String(index + 1)}
                  className="peer sr-only"
                />
                <span aria-hidden="true" className="pointer-events-none absolute -inset-[3px] rounded-[13px] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent" />
                <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-badge border text-xs font-semibold tabular-nums ${isSelected ? 'border-accent text-accent' : 'border-hairline-strong text-ink-muted'}`}>
                  {isCorrect
                    ? <Check className="size-4 text-risk-low-ink" />
                    : isIncorrect
                      ? <X className="size-4 text-risk-high-ink" />
                      : index + 1}
                </span>
                <span className="min-w-0 text-[15px] leading-relaxed text-ink">
                  {option.text}
                  {isCorrect && <span className="mt-0.5 block text-xs font-semibold text-risk-low-ink">{t('safestRecommendation')}</span>}
                  {isIncorrect && <span className="mt-0.5 block text-xs font-semibold text-risk-high-ink">{t('decisionRisky')}</span>}
                </span>
              </label>
            );
          })}
        </fieldset>

        {!isSubmitted && (
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="text-xs leading-relaxed text-ink-muted">{t('keyboardQuizHint')}</p>
            <Button type="submit" disabled={!selectedOptionId} className="shrink-0">
              {t('submitAnswer')}
            </Button>
          </div>
        )}
      </form>

      {isSubmitted && selectedOption && (
        <QuizFeedbackDrawer
          question={question}
          selectedOption={selectedOption}
          questionIndex={questionIndex}
          totalQuestions={totalQuestions}
          onNextQuestion={onNextQuestion}
        />
      )}
    </div>
  );
};
