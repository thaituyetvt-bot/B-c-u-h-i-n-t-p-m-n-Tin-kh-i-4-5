import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  History,
  Search,
  Trash2,
} from 'lucide-react';
import { QuizResultRecord } from '../types';
import { exportHistoryListToCSV, formatDuration } from '../utils/quizHelpers';

interface HistoryViewProps {
  history: QuizResultRecord[];
  onViewDetail: (record: QuizResultRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onGoHome: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onViewDetail,
  onDeleteRecord,
  onClearAll,
  onGoHome,
}) => {
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) =>
      `${item.studentName} ${item.className} ${item.quizTitle} ${item.gradeLabel}`
        .toLowerCase()
        .includes(q)
    );
  }, [history, search]);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return { count: 0, avgScore: 0, bestScore: 0, totalMinutes: 0 };
    }
    const sumScore = history.reduce((acc, item) => acc + item.scoreTen, 0);
    const maxScore = Math.max(...history.map((item) => item.scoreTen));
    const sumSec = history.reduce((acc, item) => acc + item.durationSeconds, 0);
    return {
      count: history.length,
      avgScore: sumScore / history.length,
      bestScore: maxScore,
      totalMinutes: Math.max(1, Math.round(sumSec / 60)),
    };
  }, [history]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Lịch sử làm bài &amp; Tiến bộ học tập
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Lưu trữ toàn bộ các lượt ôn tập và kiểm tra trên trình duyệt để theo dõi sự tiến bộ qua từng ngày.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportHistoryListToCSV(filtered)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-teal-600" />
              <span>Xuất CSV tổng hợp</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Xóa lịch sử</span>
            </button>
          </div>
        )}
      </div>

      {/* Overview Stats Strip */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-medium text-slate-500">Tổng lượt hoàn thành</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.count} lượt
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-medium text-slate-500">Điểm trung bình</span>
          <p className="mt-1 font-display text-2xl font-bold text-sky-700 tabular-nums">
            {stats.avgScore.toFixed(1)} / 10
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-medium text-slate-500">Điểm cao nhất</span>
          <p className="mt-1 font-display text-2xl font-bold text-teal-700 tabular-nums">
            {stats.bestScore.toFixed(1)} / 10
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="text-xs font-medium text-slate-500">Tổng thời gian ôn</span>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.totalMinutes} phút
          </p>
        </div>
      </section>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <History className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Chưa có lịch sử làm bài nào
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Hãy quay lại trang chủ, chọn một bộ đề Tin học và hoàn thành bài làm để xem thống kê tại đây.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Về trang chủ chọn bài
            </button>
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên học sinh, lớp hoặc tên bộ đề..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Học sinh &amp; Lớp</th>
                    <th className="px-5 py-3.5">Bộ đề &amp; Chế độ</th>
                    <th className="px-5 py-3.5">Điểm số</th>
                    <th className="px-5 py-3.5">Thời gian</th>
                    <th className="px-5 py-3.5">Ngày nộp</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{rec.studentName}</p>
                        <p className="text-xs text-slate-500">
                          {rec.className || 'Chưa ghi lớp'} · {rec.badgeTitle}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{rec.quizTitle}</p>
                        <p className="text-xs text-slate-500">
                          {rec.gradeLabel} ·{' '}
                          {rec.mode === 'practice' ? 'Luyện tập' : 'Kiểm tra'}
                        </p>
                      </td>
                      <td className="px-5 py-4 tabular-nums">
                        <span
                          className={`font-bold ${
                            rec.scoreTen >= 8
                              ? 'text-emerald-700'
                              : rec.scoreTen >= 5.5
                                ? 'text-sky-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {rec.scoreTen.toFixed(1)} / 10
                        </span>
                        <p className="text-xs text-slate-500">
                          {rec.correctCount}/{rec.totalCount} câu đúng
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatDuration(rec.durationSeconds)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(rec.completedAt).toLocaleString('vi-VN')}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onViewDetail(rec)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Xem lại</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            aria-label={`Xóa lượt làm của ${rec.studentName}`}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Xóa toàn bộ lịch sử làm bài?
            </h3>
            <p className="text-sm text-slate-600">
              Hành động này sẽ xóa vĩnh viễn {history.length} bản ghi lịch sử khỏi trình duyệt hiện
              tại.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onClearAll();
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xóa tất cả
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
