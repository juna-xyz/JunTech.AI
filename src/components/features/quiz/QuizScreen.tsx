import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { ActiveTab, QuizState, QuizStats } from '../../../types';
import {
  QUIZ_SESSION_SIZE,
  getQuizQuestions,
  getQuizQuestionsByIds,
  drawRandomQuizSession,
} from '../../../services/quiz/quizData';
import { loadQuizStats, recordQuizResult } from '../../../services/quiz/quizStatsStorage';
import { useSettings } from '../../../context/SettingsContext';
import { QuizScenarioCard } from './QuizScenarioCard';
import { QuizProgressSidebar } from './QuizProgressSidebar';
import { QuizScorecard } from './QuizScorecard';

interface QuizScreenProps {
  onNavigate: (tab: ActiveTab) => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ onNavigate }) => {
  const { t, language, isSettingsOpen, reducedMotion } = useSettings();
  const quizRef = useRef<HTMLDivElement>(null);
  const focusHeading = useRef<string | null>(null);
  const [sessionIds, setSessionIds] = useState<number[]>(() =>
    drawRandomQuizSession('id', QUIZ_SESSION_SIZE).map((q) => q.id)
  );
  const [quizStats, setQuizStats] = useState<QuizStats>(() => loadQuizStats());
  const [isNewBest, setIsNewBest] = useState(false);

  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    selectedOptionId: null,
    isAnswerSubmitted: false,
    userAnswers: [],
    isQuizCompleted: false,
  });

  const totalBankCount = useMemo(() => getQuizQuestions(language).length, [language]);
  const questions = useMemo(
    () => getQuizQuestionsByIds(language, sessionIds),
    [language, sessionIds]
  );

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
    if (!quizState.selectedOptionId || quizState.isAnswerSubmitted) return;
    focusHeading.current = 'quiz-feedback-heading';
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
  }, [questions, quizState.selectedOptionId, quizState.isAnswerSubmitted]);

  const handleNextQuestion = useCallback(() => {
    if (!quizState.isAnswerSubmitted || quizState.isQuizCompleted) return;
    if (quizState.currentQuestionIndex < totalQuestions - 1) {
      focusHeading.current = 'quiz-scenario-heading';
      setQuizState((prev) => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedOptionId: null,
        isAnswerSubmitted: false,
      }));
      return;
    }

    const correctCount = quizState.userAnswers.filter((a) => a.isSafe).length;
    const recorded = recordQuizResult(correctCount, totalQuestions);
    focusHeading.current = 'quiz-score-heading';
    setQuizStats(recorded.stats);
    setIsNewBest(recorded.isNewBest);
    setQuizState((prev) => ({ ...prev, isQuizCompleted: true }));
  }, [
    quizState.isAnswerSubmitted,
    quizState.isQuizCompleted,
    quizState.currentQuestionIndex,
    quizState.userAnswers,
    totalQuestions,
  ]);

  const handleRestartQuiz = useCallback(() => {
    const nextBatch = drawRandomQuizSession(language, QUIZ_SESSION_SIZE, sessionIds);
    setSessionIds(nextBatch.map((q) => q.id));
    setIsNewBest(false);
    focusHeading.current = 'quiz-scenario-heading';
    setQuizState({
      currentQuestionIndex: 0,
      selectedOptionId: null,
      isAnswerSubmitted: false,
      userAnswers: [],
      isQuizCompleted: false,
    });
  }, [language, sessionIds]);

  useEffect(() => {
    if (!focusHeading.current) return;
    const heading = quizRef.current?.querySelector<HTMLElement>(`#${focusHeading.current}`);
    focusHeading.current = null;
    if (!heading) return;

    const canAnimate = !reducedMotion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      block: heading.id === 'quiz-feedback-heading' ? 'nearest' : 'start',
      behavior: heading.id === 'quiz-feedback-heading' && canAnimate ? 'smooth' : 'auto',
    });
  }, [quizState, reducedMotion]);

  useEffect(() => {
    if (isSettingsOpen || quizState.isQuizCompleted || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (!(target instanceof Element)) return;

      const isQuizRadio = target instanceof HTMLInputElement
        && target.name === 'quiz-choice'
        && quizRef.current?.contains(target);
      if (!isQuizRadio && target.closest('input, textarea, select, button, a, summary, dialog, [role="button"], [contenteditable]')) {
        return;
      }

      if (!quizState.isAnswerSubmitted && (e.key === '1' || e.key === '2' || e.key === '3')) {
        const option = currentQuestion.options[Number(e.key) - 1];
        if (option) {
          e.preventDefault();
          handleSelectOption(option.id);
        }
      } else if (e.key === 'Enter') {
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
    isSettingsOpen,
    quizState.isQuizCompleted,
    quizState.isAnswerSubmitted,
    quizState.selectedOptionId,
    currentQuestion,
    handleSelectOption,
    handleSubmitAnswer,
    handleNextQuestion,
  ]);

  return (
    <div ref={quizRef} className="space-y-8 sm:space-y-9">
      <div className="max-w-3xl space-y-3 border-b border-hairline pb-6 lg:max-w-none">
        <h1 className="text-balance text-4xl font-bold leading-[1.06] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[3.5rem]">
          {t('quizHeading')}
        </h1>
        <p className="max-w-[66ch] text-base leading-relaxed text-ink-muted">{t('quizDesc')}</p>
      </div>

      {!quizState.isQuizCompleted ? (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-sm font-semibold tabular-nums">
                <span className="text-ink">
                  {t('scenarioLabel')} {quizState.currentQuestionIndex + 1} {t('scenarioOf')}{' '}
                  {totalQuestions}
                </span>
                <span className="text-ink-muted font-medium">
                  {progressPercent}% {t('stepDone')}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t('scenarioProgressTitle')}
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {currentQuestion && (
              <QuizScenarioCard
                key={currentQuestion.id}
                question={currentQuestion}
                questionIndex={quizState.currentQuestionIndex}
                totalQuestions={totalQuestions}
                selectedOptionId={quizState.selectedOptionId}
                isSubmitted={quizState.isAnswerSubmitted}
                onSelectOption={handleSelectOption}
                onSubmitAnswer={handleSubmitAnswer}
                onNextQuestion={handleNextQuestion}
              />
            )}
          </div>

          <QuizProgressSidebar
            questions={questions}
            currentIndex={quizState.currentQuestionIndex}
            userAnswers={quizState.userAnswers}
            totalBankCount={totalBankCount}
            quizStats={quizStats}
          />
        </div>
      ) : (
        <QuizScorecard
          questions={questions}
          userAnswers={quizState.userAnswers}
          quizStats={quizStats}
          isNewBest={isNewBest}
          onRestart={handleRestartQuiz}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};
