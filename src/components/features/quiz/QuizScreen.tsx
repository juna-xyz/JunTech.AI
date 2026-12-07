import React, { useState, useEffect, useCallback } from 'react';
import { ActiveTab, QuizState } from '../../../types';
import { getQuizQuestions } from '../../../services/quiz/quizData';
import { useSettings } from '../../../context/SettingsContext';
import { QuizScenarioCard } from './QuizScenarioCard';
import { QuizProgressSidebar } from './QuizProgressSidebar';
import { QuizScorecard } from './QuizScorecard';

interface QuizScreenProps {
  onNavigate: (tab: ActiveTab) => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ onNavigate }) => {
  const { t, language } = useSettings();
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    selectedOptionId: null,
    isAnswerSubmitted: false,
    userAnswers: [],
    isQuizCompleted: false,
  });

  const questions = getQuizQuestions(language);
  const totalQuestions = questions.length;
  const currentQuestion = questions[quizState.currentQuestionIndex];
  const progressPercent = Math.round((quizState.userAnswers.length / totalQuestions) * 100);

  const handleSelectOption = useCallback((optionId: string) => {
    setQuizState((prev) => {
      if (prev.isAnswerSubmitted) return prev;
      return { ...prev, selectedOptionId: optionId };
    });
  }, []);

  const handleSubmitAnswer = useCallback(() => {
    setQuizState((prev) => {
      if (!prev.selectedOptionId || prev.isAnswerSubmitted) return prev;
      const question = questions[prev.currentQuestionIndex];
      const selected = question?.options.find((o) => o.id === prev.selectedOptionId);
      if (!question || !selected) return prev;

      return {
        ...prev,
        isAnswerSubmitted: true,
        userAnswers: [
          ...prev.userAnswers,
          {
            questionId: question.id,
            selectedOptionId: prev.selectedOptionId,
            isSafe: selected.isSafe,
          },
        ],
      };
    });
  }, [questions]);

  const handleNextQuestion = useCallback(() => {
    setQuizState((prev) => {
      if (prev.currentQuestionIndex < totalQuestions - 1) {
        return {
          ...prev,
          currentQuestionIndex: prev.currentQuestionIndex + 1,
          selectedOptionId: null,
          isAnswerSubmitted: false,
        };
      }
      return {
        ...prev,
        isQuizCompleted: true,
      };
    });
  }, [totalQuestions]);

  const handleRestartQuiz = useCallback(() => {
    setQuizState({
      currentQuestionIndex: 0,
      selectedOptionId: null,
      isAnswerSubmitted: false,
      userAnswers: [],
      isQuizCompleted: false,
    });
  }, []);

  // Keyboard shortcuts: 1-3 select option, Enter confirms or advances when not focused on a control
  useEffect(() => {
    if (quizState.isQuizCompleted || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (!quizState.isAnswerSubmitted && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const option = currentQuestion.options[Number(e.key) - 1];
        if (option) {
          handleSelectOption(option.id);
        }
      } else if (e.key === 'Enter' && !(target instanceof HTMLButtonElement)) {
        if (!quizState.isAnswerSubmitted && quizState.selectedOptionId) {
          e.preventDefault();
          handleSubmitAnswer();
        } else if (quizState.isAnswerSubmitted) {
          e.preventDefault();
          handleNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    quizState.isQuizCompleted,
    quizState.isAnswerSubmitted,
    quizState.selectedOptionId,
    currentQuestion,
    handleSelectOption,
    handleSubmitAnswer,
    handleNextQuestion,
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-2 max-w-2xl">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan px-2.5 py-0.5 rounded-badge bg-cyan-soft border border-cyan-border">
            {t('interactiveQuizBadge')}
          </span>
          <span className="text-xs text-ink-muted">{t('quizBadgeSub')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
          {t('quizHeading')}
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{t('quizDesc')}</p>
      </div>

      {!quizState.isQuizCompleted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {/* Progress Header */}
            <div className="space-y-2 p-3.5 rounded-control bg-surface border border-hairline shadow-subtle">
              <div className="flex items-center justify-between text-xs font-bold gap-2">
                <span className="text-cyan">
                  {t('scenarioLabel')} {quizState.currentQuestionIndex + 1} {t('scenarioOf')}{' '}
                  {totalQuestions}
                </span>
                <span className="text-ink-muted font-medium">
                  {progressPercent}% {t('stepDone')}
                </span>
              </div>
              <div
                className="w-full h-2.5 rounded-full bg-surface-muted overflow-hidden border border-hairline"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t('scenarioProgressTitle')}
              >
                <div
                  className="h-full bg-gradient-to-r from-brand to-cyan transition-all duration-300 ease-out rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <QuizScenarioCard
              question={currentQuestion}
              questionIndex={quizState.currentQuestionIndex}
              totalQuestions={totalQuestions}
              selectedOptionId={quizState.selectedOptionId}
              isSubmitted={quizState.isAnswerSubmitted}
              onSelectOption={handleSelectOption}
              onSubmitAnswer={handleSubmitAnswer}
              onNextQuestion={handleNextQuestion}
            />
          </div>

          <QuizProgressSidebar
            questions={questions}
            currentIndex={quizState.currentQuestionIndex}
            userAnswers={quizState.userAnswers}
            isCompleted={quizState.isQuizCompleted}
          />
        </div>
      ) : (
        <QuizScorecard
          questions={questions}
          userAnswers={quizState.userAnswers}
          onRestart={handleRestartQuiz}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};
