import React from 'react';
import { QuizQuestion } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { QuizFeedbackDrawer } from './QuizFeedbackDrawer';
import { useSettings } from '../../../context/SettingsContext';
import { MessageSquare, Check } from 'lucide-react';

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
  const selectedOption = question.options.find((o) => o.id === selectedOptionId);

  return (
    <Card className="space-y-5 animate-cg-fade-up">
      <div className="flex items-center justify-between pb-3 border-b border-hairline flex-wrap gap-2">
        <span className="text-xs font-semibold text-accent px-3 py-1 rounded-badge bg-brand-soft border border-brand-border">
          {question.scenarioContext}
        </span>
        <span className="text-[11px] font-semibold text-ink-secondary bg-surface-muted px-2.5 py-1 rounded-badge border border-hairline">
          {t('channelLabel')} {question.channel}
        </span>
      </div>

      <div className="rounded-control border border-hairline bg-surface-muted p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5 pb-2.5 border-b border-hairline text-xs">
          <div className="w-8 h-8 rounded-full bg-brand-soft border border-brand-border flex items-center justify-center text-brand shrink-0">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-ink flex items-center gap-2 flex-wrap">
              <span className="truncate">{question.senderTitle}</span>
              <span className="text-[10px] font-semibold text-risk-medium-ink bg-risk-medium-soft px-2 py-0.5 rounded-badge border border-risk-medium-border shrink-0">
                {t('unverifiedSenderPill')}
              </span>
            </div>
            <span className="text-[11px] text-ink-muted block">{question.timestamp}</span>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-control border border-hairline">
          <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-sans">
            "{question.messageContent}"
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h2 id="quiz-question-heading" className="text-sm sm:text-base font-bold text-ink">
            {question.questionPrompt}
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">{t('chooseOnePrompt')}</p>
        </div>

        <div role="radiogroup" aria-labelledby="quiz-question-heading" className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected = selectedOptionId === option.id;
            const optionLetter = ['A', 'B', 'C', 'D'][idx] || `${idx + 1}`;

            let cardStyles = '';
            let radioStyles = '';

            if (!isSubmitted) {
              if (isSelected) {
                cardStyles = 'border-2 border-brand bg-brand-soft text-ink shadow-subtle';
                radioStyles = 'border-brand bg-brand text-white';
              } else {
                cardStyles =
                  'border border-hairline bg-surface-muted hover:border-brand-border hover:bg-surface-elevated text-ink-secondary';
                radioStyles = 'border-hairline-strong bg-surface text-transparent';
              }
            } else if (isSelected) {
              if (option.isSafe) {
                cardStyles = 'border-2 border-risk-low bg-risk-low-soft text-ink';
                radioStyles = 'border-risk-low bg-risk-low text-white';
              } else {
                cardStyles = 'border-2 border-risk-high bg-risk-high-soft text-ink';
                radioStyles = 'border-risk-high bg-risk-high text-white';
              }
            } else if (option.isSafe) {
              cardStyles = 'border-2 border-risk-low-border bg-risk-low-soft/40 text-ink-secondary';
              radioStyles = 'border-risk-low text-risk-low bg-transparent';
            } else {
              cardStyles = 'border border-hairline bg-surface-muted/50 text-ink-muted opacity-55';
              radioStyles = 'border-hairline text-transparent';
            }

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isSubmitted}
                onClick={() => onSelectOption(option.id)}
                className={`w-full min-h-[54px] text-left p-4 rounded-control transition-colors duration-150 flex items-start gap-3.5 cursor-pointer disabled:cursor-default focus-ring ${cardStyles}`}
              >
                <div className="pt-0.5 shrink-0" aria-hidden="true">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${radioStyles}`}
                  >
                    {isSubmitted ? (
                      isSelected ? (
                        option.isSafe ? '✓' : '✕'
                      ) : option.isSafe ? (
                        '✓'
                      ) : null
                    ) : isSelected ? (
                      <span className="w-2 h-2 rounded-full bg-white" />
                    ) : null}
                  </div>
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isSelected ? 'text-accent' : 'text-ink-muted'
                      }`}
                    >
                      {t('optionLabel')} {optionLetter}
                      {isSelected && !isSubmitted ? ` · ${t('selectedBadge')}` : ''}
                    </span>
                    {isSubmitted && option.isSafe && (
                      <span className="text-[10px] font-bold text-risk-low-ink bg-risk-low-soft px-2 py-0.5 rounded-badge border border-risk-low-border">
                        {t('safestRecommendation')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-ink leading-relaxed">{option.text}</p>
                </div>
              </button>
            );
          })}
        </div>

        {!isSubmitted && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-hairline">
            <span className="text-[11px] text-ink-muted">{t('keyboardQuizHint')}</span>
            <Button
              variant="primary"
              size="md"
              disabled={!selectedOptionId}
              onClick={onSubmitAnswer}
              className="shrink-0"
            >
              <Check className="w-4 h-4 mr-2" aria-hidden="true" />
              <span>{t('submitAnswer')}</span>
            </Button>
          </div>
        )}
      </div>

      {isSubmitted && selectedOption && (
        <QuizFeedbackDrawer
          question={question}
          selectedOption={selectedOption}
          questionIndex={questionIndex}
          totalQuestions={totalQuestions}
          onNextQuestion={onNextQuestion}
        />
      )}
    </Card>
  );
};
