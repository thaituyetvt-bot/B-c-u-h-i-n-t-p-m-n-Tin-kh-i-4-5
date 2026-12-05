import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  LayoutGrid,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  PreparedQuestion,
  QUESTION_TYPE_LABELS,
  QuestionAttempt,
  QuizConfig,
  QuizResultRecord,
  QuizSet,
  StudentProfile,
} from '../types';
import {
  evaluateBadge,
  formatTimerMMSS,
  isShortAnswerCorrect,
} from '../utils/quizHelpers';
import { soundFX } from '../utils/sound';
import { CodeBlock, ResilientImage } from './SharedVisuals';

interface QuizRunnerViewProps {
  quiz: QuizSet;
  questions: PreparedQuestion[];
  student: StudentProfile;
  config: QuizConfig;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRestart: () => void;
  onChangeQuiz: () => void;
  onFinish: (result: QuizResultRecord) => void;
}

interface AnswerState {
  selectedOptionIndex?: number;
  textAnswer?: string;
  checkedInPractice?: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizRunnerView: React.FC<QuizRunnerViewProps> = ({
  quiz,
  questions,
  student,
  config,
  soundEnabled,
  onToggleSound,
  onRestart,
  onChangeQuiz,
  onFinish,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const hasSubmittedRef = useRef(false);
  const totalLimitSeconds = config.timeLimitMinutes > 0 ? config.timeLimitMinutes * 60 : 0;

  const currentQuestion = questions[currentIndex];

  const isQuestionAnswered = useCallback(
    (q: PreparedQuestion): boolean => {
      const state = answers[q.id];
      if (!state) return false;
      if (q.type === 'short_answer') {
        if (config.mode === 'practice') {
          return Boolean(state.checkedInPractice && state.textAnswer?.trim());
        }
        return Boolean(state.textAnswer?.trim());
      }
      return typeof state.selectedOptionIndex === 'number';
    },
    [answers, config.mode]
  );

  const answeredCount = useMemo(
    () => questions.filter((q) => isQuestionAnswered(q)).length,
    [questions, isQuestionAnswered]
  );

  const flaggedCount = useMemo(
    () => questions.filter((q) => Boolean(flaggedIds[q.id])).length,
    [questions, flaggedIds]
  );

  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const submitQuiz = useCallback(
    (timedOut: boolean) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;

      const attempts: QuestionAttempt[] = questions.map((q) => {
        const state = answers[q.id] ?? {};
        let isCorrect = false;
        if (q.type === 'short_answer') {
          isCorrect = isShortAnswerCorrect(state.textAnswer ?? '', q.acceptedAnswers ?? []);
        } else {
          isCorrect =
            typeof state.selectedOptionIndex === 'number' &&
            state.selectedOptionIndex === q.correctIndex;
        }

        return {
          questionId: q.id,
          prompt: q.prompt,
          type: q.type,
          topic: q.topic,
          level: q.level,
          imageUrl: q.imageUrl,
          codeSnippet: q.codeSnippet,
          codeLanguage: q.codeLanguage,
          options: q.options,
          selectedOptionIndex: state.selectedOptionIndex,
          correctOptionIndex: q.correctIndex,
          textAnswer: state.textAnswer,
          acceptedAnswers: q.acceptedAnswers,
          isCorrect,
          explanation: q.explanation,
        };
      });

      const correctCount = attempts.filter((a) => a.isCorrect).length;
      const totalCount = attempts.length;
      const scoreTen = totalCount > 0 ? Math.round(((correctCount / totalCount) * 10) * 10) / 10 : 0;
      const badge = evaluateBadge(scoreTen);

      soundFX.playComplete();

      const result: QuizResultRecord = {
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        quizId: quiz.id,
        quizTitle: quiz.title,
        gradeLabel: quiz.gradeLabel,
        studentName: student.name.trim() || 'Học sinh',
        className: student.className.trim(),
        mode: config.mode,
        scoreTen,
        correctCount,
        totalCount,
        durationSeconds: timedOut && totalLimitSeconds > 0 ? totalLimitSeconds : elapsedSeconds,
        timeLimitMinutes: config.timeLimitMinutes,
        timedOut,
        completedAt: new Date().toISOString(),
        badgeTitle: badge.title,
        attempts,
      };

      onFinish(result);
    },
    [questions, answers, quiz, student, config, elapsedSeconds, totalLimitSeconds, onFinish]
  );

  // Timer tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (totalLimitSeconds > 0 && next >= totalLimitSeconds) {
          window.clearInterval(interval);
          submitQuiz(true);
          return totalLimitSeconds;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [totalLimitSeconds, submitQuiz]);

  const handleSelectOption = useCallback(
    (question: PreparedQuestion, optionIdx: number) => {
      const prevState = answers[question.id];
      if (config.mode === 'practice' && prevState?.checkedInPractice) {
        return; // Locked in practice mode after checking
      }

      if (config.mode === 'practice') {
        const correct = optionIdx === question.correctIndex;
        if (correct) {
          soundFX.playCorrect();
        } else {
          soundFX.playIncorrect();
        }
        setAnswers((prev) => ({
          ...prev,
          [question.id]: {
            selectedOptionIndex: optionIdx,
            checkedInPractice: true,
          },
        }));
      } else {
        soundFX.playClick();
        setAnswers((prev) => ({
          ...prev,
          [question.id]: {
            selectedOptionIndex: optionIdx,
          },
        }));
      }
    },
    [answers, config.mode]
  );

  const handleShortAnswerChange = (question: PreparedQuestion, val: string) => {
    const prevState = answers[question.id];
    if (config.mode === 'practice' && prevState?.checkedInPractice) {
      return;
    }
    setAnswers((prev) => ({
      ...prev,
      [question.id]: {
        ...prev[question.id],
        textAnswer: val,
      },
    }));
  };

  const handleVerifyShortAnswerInPractice = (question: PreparedQuestion) => {
    const currentText = answers[question.id]?.textAnswer ?? '';
    if (!currentText.trim()) return;
    const correct = isShortAnswerCorrect(currentText, question.acceptedAnswers ?? []);
    if (correct) {
      soundFX.playCorrect();
    } else {
      soundFX.playIncorrect();
    }
    setAnswers((prev) => ({
      ...prev,
      [question.id]: {
        ...prev[question.id],
        checkedInPractice: true,
      },
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Keyboard shortcuts for quick classroom use (ArrowLeft, ArrowRight, 1-4 for MCQ)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      } else if (
        currentQuestion &&
        currentQuestion.type !== 'short_answer' &&
        currentQuestion.options
      ) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (typeof idx === 'number' && idx < currentQuestion.options.length) {
          handleSelectOption(currentQuestion, idx);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, questions.length, currentQuestion, handleSelectOption]);

  if (!currentQuestion) {
    return null;
  }

  const remainingSeconds =
    totalLimitSeconds > 0 ? Math.max(0, totalLimitSeconds - elapsedSeconds) : 0;
  const isTimeLow = totalLimitSeconds > 0 && remainingSeconds <= 60;

  const qState = answers[currentQuestion.id] ?? {};
  const isPracticeRevealed = config.mode === 'practice' && Boolean(qState.checkedInPractice);
  const isCurrentCorrect =
    currentQuestion.type === 'short_answer'
      ? isShortAnswerCorrect(qState.textAnswer ?? '', currentQuestion.acceptedAnswers ?? [])
      : qState.selectedOptionIndex === currentQuestion.correctIndex;

  const handleRequestSubmit = () => {
    if (answeredCount < questions.length) {
      setShowSubmitConfirm(true);
    } else {
      submitQuiz(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Workspace Status & Toolbar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-sky-700">{quiz.gradeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {config.mode === 'practice' ? 'Chế độ Luyện tập' : 'Chế độ Kiểm tra'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Học sinh: <strong className="text-slate-800">{student.name}</strong>
                {student.className ? ` (${student.className})` : ''}
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {quiz.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timer */}
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums ${
                isTimeLow
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <Clock className={`h-4 w-4 ${isTimeLow ? 'text-red-600' : 'text-sky-600'}`} />
              <span>
                {totalLimitSeconds > 0
                  ? `${isTimeLow ? 'Sắp hết giờ: ' : 'Còn lại: '}${formatTimerMMSS(remainingSeconds)}`
                  : `Thời gian: ${formatTimerMMSS(elapsedSeconds)}`}
              </span>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-teal-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
            </button>

            {/* Restart Button */}
            <button
              type="button"
              onClick={() => setShowRestartConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại bài</span>
            </button>

            {/* Change Quiz Button */}
            <button
              type="button"
              onClick={onChangeQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Đổi bộ đề</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums">
            <span>
              Tiến độ hoàn thành: {answeredCount}/{questions.length} câu
            </span>
            <span className="font-semibold text-sky-700">{progressPercent}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-transform duration-200 origin-left"
              style={{
                width: '100%',
                transform: `scaleX(${progressPercent / 100})`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Main 2-Zone Question Stage + Navigator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Question Card */}
        <main className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8 space-y-6">
          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                <span className="font-semibold text-sky-700">{currentQuestion.topic}</span>
                <span aria-hidden="true">·</span>
                <span>Mức độ: {currentQuestion.level}</span>
                <span aria-hidden="true">·</span>
                <span>{QUESTION_TYPE_LABELS[currentQuestion.type]}</span>
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 tabular-nums">
                Câu hỏi {currentIndex + 1} / {questions.length}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                flaggedIds[currentQuestion.id]
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>
                {flaggedIds[currentQuestion.id] ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}
              </span>
            </button>
          </div>

          {/* Question Prompt */}
          <div className="text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
            {currentQuestion.prompt}
          </div>

          {/* Optional Image */}
          {currentQuestion.imageUrl && (
            <div className="max-w-xl">
              <ResilientImage
                src={currentQuestion.imageUrl}
                alt={`Hình minh họa cho câu ${currentIndex + 1}`}
                allowZoom={true}
                className="max-h-80 w-full"
              />
            </div>
          )}

          {/* Optional Code Snippet */}
          {currentQuestion.codeSnippet && (
            <CodeBlock
              code={currentQuestion.codeSnippet}
              language={currentQuestion.codeLanguage}
            />
          )}

          {/* Answer Input Area */}
          {currentQuestion.type === 'short_answer' ? (
            <div className="space-y-3">
              <label
                htmlFor={`short-answer-${currentQuestion.id}`}
                className="block text-sm font-semibold text-slate-700"
              >
                Nhập đáp án của em (không phân biệt chữ hoa/thường):
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id={`short-answer-${currentQuestion.id}`}
                  type="text"
                  value={qState.textAnswer ?? ''}
                  disabled={isPracticeRevealed}
                  onChange={(e) => handleShortAnswerChange(currentQuestion, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && config.mode === 'practice' && !isPracticeRevealed) {
                      handleVerifyShortAnswerInPractice(currentQuestion);
                    }
                  }}
                  placeholder="Gõ câu trả lời tại đây..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50"
                />

                {config.mode === 'practice' && !isPracticeRevealed && (
                  <button
                    type="button"
                    disabled={!(qState.textAnswer ?? '').trim()}
                    onClick={() => handleVerifyShortAnswerInPractice(currentQuestion)}
                    className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
                  >
                    Kiểm tra đáp án
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div
              className={`grid gap-3 ${
                currentQuestion.type === 'true_false' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(currentQuestion.options ?? []).map((optionText, idx) => {
                const isSelected = qState.selectedOptionIndex === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let cardStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50/30';
                let badgeStyle = 'border-slate-300 bg-slate-50 text-slate-700';

                if (isPracticeRevealed) {
                  if (isCorrectOpt) {
                    cardStyle = 'border-emerald-500 bg-emerald-50/70 text-emerald-950';
                    badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
                  } else if (isSelected && !isCorrectOpt) {
                    cardStyle = 'border-red-400 bg-red-50/70 text-red-950';
                    badgeStyle = 'border-red-600 bg-red-600 text-white';
                  } else {
                    cardStyle = 'border-slate-200 bg-slate-50/50 text-slate-500';
                  }
                } else if (isSelected) {
                  cardStyle = 'border-sky-600 bg-sky-50/70 text-sky-950 ring-1 ring-sky-600';
                  badgeStyle = 'border-sky-600 bg-sky-600 text-white';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isPracticeRevealed}
                    onClick={() => handleSelectOption(currentQuestion, idx)}
                    className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${cardStyle} disabled:cursor-default`}
                  >
                    <div className="flex items-center gap-3.5">
                      {currentQuestion.type === 'multiple_choice' && (
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${badgeStyle}`}
                        >
                          {OPTION_LETTERS[idx] ?? idx + 1}
                        </span>
                      )}
                      <span className="text-sm font-medium leading-snug sm:text-base">
                        {optionText}
                      </span>
                    </div>

                    {isPracticeRevealed && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isPracticeRevealed && isSelected && !isCorrectOpt && (
                      <XCircle className="h-5 w-5 shrink-0 text-red-600" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Practice Mode Instant Feedback & Explanation */}
          {isPracticeRevealed && (
            <div
              className={`rounded-xl border p-4 sm:p-5 space-y-2 ${
                isCurrentCorrect
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-red-200 bg-red-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {isCurrentCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`text-sm font-bold ${
                    isCurrentCorrect ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {isCurrentCorrect ? 'Chính xác!' : 'Chưa chính xác'}
                </span>
                {!isCurrentCorrect && (
                  <span className="text-sm font-medium text-slate-700">
                    — Đáp án đúng:{' '}
                    <strong className="text-slate-900">
                      {currentQuestion.type === 'short_answer'
                        ? (currentQuestion.acceptedAnswers ?? []).join(' / ')
                        : currentQuestion.options?.[currentQuestion.correctIndex ?? 0]}
                    </strong>
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">Giải thích:</strong>{' '}
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Bottom Question Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Câu trước</span>
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
                >
                  <span>Câu tiếp theo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestSubmit}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  <Send className="h-4 w-4" />
                  <span>Nộp bài ngay</span>
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Right Panel: Quick Question Navigator */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24 lg:col-span-4 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-sky-600" />
              <span>Bảng câu hỏi</span>
            </h3>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {answeredCount}/{questions.length} đã làm
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = isQuestionAnswered(q);
              const isFlagged = Boolean(flaggedIds[q.id]);
              const state = answers[q.id];

              let btnClass = 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100';
              if (config.mode === 'practice' && state?.checkedInPractice) {
                const ok =
                  q.type === 'short_answer'
                    ? isShortAnswerCorrect(state.textAnswer ?? '', q.acceptedAnswers ?? [])
                    : state.selectedOptionIndex === q.correctIndex;
                btnClass = ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-red-300 bg-red-50 text-red-800';
              } else if (isAnswered) {
                btnClass = 'border-sky-300 bg-sky-50 text-sky-800 font-semibold';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Chuyển đến câu ${idx + 1}`}
                  className={`relative flex h-10 items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors ${btnClass} ${
                    isCurrent ? 'ring-2 ring-sky-600 ring-offset-1' : ''
                  }`}
                >
                  <span>{idx + 1}</span>
                  {isFlagged && (
                    <span
                      className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white"
                      title="Đánh dấu xem lại"
                    >
                      !
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Summary Legend */}
          <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div className="flex items-center justify-between tabular-nums">
              <span>Đã trả lời</span>
              <span className="font-semibold text-sky-700">{answeredCount} câu</span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Chưa trả lời</span>
              <span className="font-semibold text-slate-700">
                {questions.length - answeredCount} câu
              </span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Đánh dấu xem lại</span>
              <span className="font-semibold text-amber-700">{flaggedCount} câu</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRequestSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >
            <Send className="h-4 w-4" />
            <span>Nộp bài &amp; Xem kết quả</span>
          </button>
        </aside>
      </div>

      {/* Confirm Submit Modal */}
      {showSubmitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Xác nhận nộp bài?
                </h3>
                <p className="text-sm text-slate-600">
                  Em vẫn còn{' '}
                  <strong className="text-slate-900">
                    {questions.length - answeredCount} câu chưa trả lời
                  </strong>
                  . Em có muốn nộp bài ngay bây giờ không?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitConfirm(false);
                  submitQuiz(false);
                }}
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Restart Modal */}
      {showRestartConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold text-slate-900">Làm lại từ đầu?</h3>
              <p className="text-sm text-slate-600">
                Toàn bộ câu trả lời hiện tại và đồng hồ thời gian sẽ được đặt lại từ đầu.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRestartConfirm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRestartConfirm(false);
                  onRestart();
                }}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Đồng ý làm lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
