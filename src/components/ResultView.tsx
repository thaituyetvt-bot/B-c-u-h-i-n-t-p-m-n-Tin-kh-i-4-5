import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  Lightbulb,
  Printer,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { QuizResultRecord } from '../types';
import {
  computeLevelStats,
  computeTopicStats,
  evaluateBadge,
  exportSingleResultToCSV,
  formatDuration,
} from '../utils/quizHelpers';
import { CodeBlock, ResilientImage } from './SharedVisuals';

interface ResultViewProps {
  result: QuizResultRecord;
  onRetryAll: () => void;
  onRetryWrongOnly: (wrongQuestionIds: string[]) => void;
  onBackHome: () => void;
  canRetryWrong: boolean;
}

export const ResultView: React.FC<ResultViewProps> = ({
  result,
  onRetryAll,
  onRetryWrongOnly,
  onBackHome,
  canRetryWrong,
}) => {
  const [reviewFilter, setReviewFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  const badge = useMemo(() => evaluateBadge(result.scoreTen), [result.scoreTen]);
  const topicStats = useMemo(() => computeTopicStats(result.attempts), [result.attempts]);
  const levelStats = useMemo(() => computeLevelStats(result.attempts), [result.attempts]);

  const weakTopics = useMemo(
    () => topicStats.filter((t) => t.percentage < 70),
    [topicStats]
  );

  const wrongIds = useMemo(
    () => result.attempts.filter((a) => !a.isCorrect).map((a) => a.questionId),
    [result.attempts]
  );

  const filteredAttempts = useMemo(() => {
    if (reviewFilter === 'correct') return result.attempts.filter((a) => a.isCorrect);
    if (reviewFilter === 'wrong') return result.attempts.filter((a) => !a.isCorrect);
    return result.attempts;
  }, [result.attempts, reviewFilter]);

  const tierStyles = {
    gold: 'border-amber-200 bg-amber-50/70 text-amber-800',
    teal: 'border-teal-200 bg-teal-50/70 text-teal-800',
    sky: 'border-sky-200 bg-sky-50/70 text-sky-800',
    amber: 'border-orange-200 bg-orange-50/70 text-orange-800',
  }[badge.tier];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Summary Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-sky-700">{result.gradeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {result.mode === 'practice' ? 'Chế độ Luyện tập' : 'Chế độ Kiểm tra'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{new Date(result.completedAt).toLocaleString('vi-VN')}</span>
              {result.timedOut && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700">Tự động nộp khi hết giờ</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl text-balance">
              Kết quả: {result.quizTitle}
            </h1>

            <p className="text-sm text-slate-600">
              Học sinh: <strong className="text-slate-900">{result.studentName}</strong>
              {result.className ? (
                <>
                  {' '}
                  · Lớp: <strong className="text-slate-900">{result.className}</strong>
                </>
              ) : null}
            </p>

            {/* Achievement Badge & Encouraging Feedback */}
            <div className={`inline-flex items-center gap-2.5 rounded-xl border px-4 py-2.5 ${tierStyles}`}>
              <Award className="h-5 w-5 shrink-0" />
              <div className="text-sm">
                <span className="font-bold">Huy hiệu đạt được: {badge.title}</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">{badge.message}</p>
          </div>

          {/* Scoreboard Metrics */}
          <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:min-w-[340px]">
            <div className="space-y-1">
              <span className="block text-xs font-medium text-slate-500">Điểm số</span>
              <p className="font-display text-3xl font-bold text-sky-700 tabular-nums">
                {result.scoreTen.toFixed(1)}
                <span className="text-base font-medium text-slate-400">/10</span>
              </p>
            </div>
            <div className="space-y-1 border-l border-slate-200 pl-4">
              <span className="block text-xs font-medium text-slate-500">Số câu đúng</span>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {result.correctCount}
                <span className="text-base font-medium text-slate-400">/{result.totalCount}</span>
              </p>
            </div>
            <div className="space-y-1 border-l border-slate-200 pl-4">
              <span className="block text-xs font-medium text-slate-500">Thời gian</span>
              <p className="text-sm font-bold text-slate-900 tabular-nums pt-1">
                {formatDuration(result.durationSeconds)}
              </p>
            </div>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {canRetryWrong && wrongIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryWrongOnly(wrongIds)}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
              >
                <Target className="h-4 w-4" />
                <span>Luyện lại {wrongIds.length} câu làm sai</span>
              </button>
            )}
            <button
              type="button"
              onClick={onRetryAll}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại bộ đề</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Chọn bộ đề khác</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportSingleResultToCSV(result)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-teal-600" />
              <span>Xuất kết quả CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-sky-600" />
              <span>In phiếu kết quả</span>
            </button>
          </div>
        </div>
      </section>

      {/* Smart Analytics & Study Recommendations */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Topic Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Phân tích tỷ lệ đúng theo Chủ đề
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Các chủ đề đạt dưới 70% được ưu tiên gợi ý ôn tập lại.
            </p>
          </div>

          <div className="space-y-4">
            {topicStats.map((stat) => {
              const barColor =
                stat.percentage >= 80
                  ? 'bg-emerald-600'
                  : stat.percentage >= 60
                    ? 'bg-sky-600'
                    : 'bg-amber-600';
              const statusText =
                stat.percentage >= 80
                  ? 'Vững vàng'
                  : stat.percentage >= 60
                    ? 'Cần luyện thêm'
                    : 'Ưu tiên ôn tập';
              const statusColor =
                stat.percentage >= 80
                  ? 'text-emerald-700'
                  : stat.percentage >= 60
                    ? 'text-sky-700'
                    : 'text-amber-700';

              return (
                <div key={stat.topic} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-800">{stat.topic}</span>
                    <div className="flex items-center gap-3 tabular-nums text-xs">
                      <span className={`font-semibold ${statusColor}`}>{statusText}</span>
                      <span className="text-slate-600">
                        {stat.correct}/{stat.total} ({stat.percentage}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cognitive Level + Smart Advice */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Thống kê theo Mức độ nhận thức
            </h2>
            <div className="mt-4 space-y-3">
              {levelStats.map((lvl) => (
                <div
                  key={lvl.level}
                  className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-sm last:border-0 last:pb-0"
                >
                  <span className="font-medium text-slate-700">{lvl.level}</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {lvl.correct}/{lvl.total} câu ({lvl.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-900">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <span>Gợi ý ôn tập thông minh</span>
            </div>
            {weakTopics.length > 0 ? (
              <p className="text-sm leading-relaxed text-slate-700">
                Em nên dành thời gian ôn tập kỹ hơn ở{' '}
                <strong className="text-slate-900">
                  {weakTopics.map((t) => t.topic).join(', ')}
                </strong>
                . Hãy xem phần giải thích chi tiết các câu sai bên dưới hoặc bấm{' '}
                <em>“Luyện lại các câu làm sai”</em> để củng cố ngay.
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-slate-700">
                Tuyệt vời! Em đạt tỷ lệ chính xác từ 70% trở lên ở tất cả các chủ đề. Em có thể thử
                sức với chế độ <strong>Kiểm tra tính giờ</strong> và bật trộn đề để nâng cao phản xạ.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Xem lại chi tiết từng câu hỏi
            </h2>
            <p className="text-sm text-slate-600">
              Đối chiếu đáp án đã chọn với lời giải thích chuẩn kiến thức.
            </p>
          </div>

          <div className="no-print inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: `Tất cả (${result.attempts.length})` },
                { id: 'correct', label: `Đúng (${result.correctCount})` },
                { id: 'wrong', label: `Sai (${wrongIds.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  reviewFilter === tab.id
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredAttempts.map((item) => {
            const originalNumber =
              result.attempts.findIndex((a) => a.questionId === item.questionId) + 1;
            const studentAnswerText =
              item.type === 'short_answer'
                ? item.textAnswer?.trim() || '(Chưa trả lời)'
                : typeof item.selectedOptionIndex === 'number' && item.options
                  ? item.options[item.selectedOptionIndex]
                  : '(Chưa trả lời)';

            const correctAnswerText =
              item.type === 'short_answer'
                ? (item.acceptedAnswers ?? []).join(' / ')
                : typeof item.correctOptionIndex === 'number' && item.options
                  ? item.options[item.correctOptionIndex]
                  : '';

            return (
              <article
                key={item.questionId}
                className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                    <span className="font-bold text-slate-900 tabular-nums">
                      Câu {originalNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-700">{item.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.level}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      item.isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    <span>{item.isCorrect ? 'Chính xác' : 'Chưa chính xác'}</span>
                  </span>
                </div>

                <p className="text-base font-medium text-slate-900">{item.prompt}</p>

                {item.imageUrl && (
                  <div className="max-w-md">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={`Minh họa câu ${originalNumber}`}
                      className="max-h-56 w-full"
                    />
                  </div>
                )}

                {item.codeSnippet && (
                  <CodeBlock code={item.codeSnippet} language={item.codeLanguage} />
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div
                    className={`rounded-xl border p-3.5 ${
                      item.isCorrect
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-red-200 bg-red-50/50'
                    }`}
                  >
                    <span className="block text-xs font-medium text-slate-500">
                      Đáp án của học sinh
                    </span>
                    <p
                      className={`mt-1 font-semibold ${
                        item.isCorrect ? 'text-emerald-900' : 'text-red-900'
                      }`}
                    >
                      {studentAnswerText}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <span className="block text-xs font-medium text-slate-500">Đáp án đúng</span>
                    <p className="mt-1 font-semibold text-slate-900">{correctAnswerText}</p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Giải thích:</strong> {item.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
