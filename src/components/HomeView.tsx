import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  Search,
  Shuffle,
  SlidersHorizontal,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GRADE_BAND_LABELS,
  GradeBand,
  QuizConfig,
  QuizMode,
  QuizSet,
  StudentProfile,
} from '../types';
import { soundFX } from '../utils/sound';
import { ResilientImage } from './SharedVisuals';

interface HomeViewProps {
  quizzes: QuizSet[];
  selectedQuizId: string;
  onSelectQuiz: (quizId: string) => void;
  student: StudentProfile;
  onChangeStudent: (profile: StudentProfile) => void;
  config: QuizConfig;
  onChangeConfig: (config: QuizConfig) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartQuiz: (quizId: string) => void;
  totalAttemptsCount: number;
}

const TIME_OPTIONS = [
  { label: 'Tự do (không giới hạn)', value: 0 },
  { label: '5 phút', value: 5 },
  { label: '10 phút', value: 10 },
  { label: '15 phút', value: 15 },
  { label: '30 phút', value: 30 },
  { label: '45 phút', value: 45 },
];

export const HomeView: React.FC<HomeViewProps> = ({
  quizzes,
  selectedQuizId,
  onSelectQuiz,
  student,
  onChangeStudent,
  config,
  onChangeConfig,
  soundEnabled,
  onToggleSound,
  onStartQuiz,
  totalAttemptsCount,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeBand>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [nameError, setNameError] = useState(false);

  const allTopics = useMemo(() => {
    const set = new Set<string>();
    quizzes.forEach((q) => {
      if (q.mainTopic) set.add(q.mainTopic);
      q.questions.forEach((item) => {
        if (item.topic) set.add(item.topic);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      if (gradeFilter !== 'all' && quiz.gradeBand !== gradeFilter) return false;
      if (topicFilter !== 'all') {
        const matchesTopic =
          quiz.mainTopic === topicFilter ||
          quiz.questions.some((item) => item.topic === topicFilter);
        if (!matchesTopic) return false;
      }
      if (qLower) {
        const hay = `${quiz.title} ${quiz.description} ${quiz.mainTopic} ${quiz.gradeLabel}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [quizzes, gradeFilter, topicFilter, searchQuery]);

  const selectedQuiz = useMemo(
    () => quizzes.find((q) => q.id === selectedQuizId) ?? filteredQuizzes[0] ?? quizzes[0],
    [quizzes, selectedQuizId, filteredQuizzes]
  );

  const handleTriggerStart = (quizId: string) => {
    if (!student.name.trim()) {
      setNameError(true);
      const inputEl = document.getElementById('student-name-input');
      inputEl?.focus();
      inputEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setNameError(false);
    soundFX.playClick();
    onStartQuiz(quizId);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Section: Balanced 2-column split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-sm font-medium text-sky-700">
              Hệ thống ôn tập &amp; kiểm tra môn Tin học từ lớp 3 đến lớp 12
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
              Hệ Thống Ôn Tập Trắc Nghiệm Tin Học Thông Minh
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              Luyện tập theo từng chủ đề với giải thích tức thì hoặc thi thử tính giờ nghiêm túc. Tự động phân tích lỗ hổng kiến thức theo mức độ nhận thức và lưu tiến bộ trực tiếp trên thiết bị.
            </p>
          </div>

          {/* Student Identification Quick Form */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label
                  htmlFor="student-name-input"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <User className="h-4 w-4 text-sky-600" />
                  <span>Họ và tên học sinh</span>
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  value={student.name}
                  onChange={(e) => {
                    setNameError(false);
                    onChangeStudent({ ...student, name: e.target.value });
                  }}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                    nameError
                      ? 'border-red-500 bg-red-50/40 focus:ring-red-200'
                      : 'border-slate-300 bg-white focus:border-sky-600 focus:ring-sky-100'
                  }`}
                />
                {nameError && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    Vui lòng nhập họ và tên học sinh trước khi bắt đầu làm bài.
                  </p>
                )}
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="student-class-input"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                >
                  <GraduationCap className="h-4 w-4 text-teal-600" />
                  <span>Lớp (tùy chọn)</span>
                </label>
                <input
                  id="student-class-input"
                  type="text"
                  value={student.className}
                  onChange={(e) => onChangeStudent({ ...student, className: e.target.value })}
                  placeholder="Ví dụ: 7A1 hoặc 11Tin"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 tabular-nums">
                <span>{quizzes.length} bộ đề sẵn có</span>
                <span aria-hidden="true">·</span>
                <span>
                  {quizzes.reduce((sum, q) => sum + q.questions.length, 0)} câu hỏi chuẩn chương trình
                </span>
                <span aria-hidden="true">·</span>
                <span>{totalAttemptsCount} lượt đã hoàn thành</span>
              </div>

              {selectedQuiz && (
                <button
                  type="button"
                  onClick={() => handleTriggerStart(selectedQuiz.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Bắt đầu bài đang chọn</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-5">
          <ResilientImage
            src="/src/assets/images/hero_informatics_lab_1796441076613.jpg"
            alt="Phòng thực hành Tin học trực quan với sơ đồ thuật toán và mạng máy tính"
            className="h-64 w-full sm:h-80 lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Main Content: Quiz Filter & Selection + Quick Configuration */}
      <section id="quiz-catalog" className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Filter Bar & Quiz Cards */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Ngân hàng bộ đề Tin học
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Chọn bộ đề phù hợp với khối lớp của em, sau đó tùy chỉnh chế độ ôn tập ở bảng bên cạnh.
                </p>
              </div>
              <span className="text-sm font-medium text-slate-500 tabular-nums">
                Hiển thị {filteredQuizzes.length}/{quizzes.length} bộ đề
              </span>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Grade Band Segmented Buttons */}
              <div
                className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
                role="group"
                aria-label="Lọc theo khối lớp"
              >
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'tieu_hoc', label: 'Tiểu học' },
                    { id: 'thcs', label: 'THCS' },
                    { id: 'thpt', label: 'THPT' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGradeFilter(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      gradeFilter === tab.id
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search & Topic Dropdown */}
              <div className="flex flex-1 flex-col gap-2 sm:max-w-md sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên bộ đề, từ khóa..."
                    aria-label="Tìm kiếm bộ đề"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  aria-label="Lọc theo chủ đề"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-sky-600 focus:outline-none"
                >
                  <option value="all">Mọi chủ đề</option>
                  {allTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quiz List */}
          {filteredQuizzes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <BookOpen className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                Không tìm thấy bộ đề phù hợp
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Thử thay đổi bộ lọc khối lớp, chủ đề hoặc xóa từ khóa tìm kiếm.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGradeFilter('all');
                  setTopicFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredQuizzes.map((quiz) => {
                const isSelected = selectedQuiz?.id === quiz.id;
                const topicSummary = Array.from(new Set(quiz.questions.map((q) => q.topic))).slice(
                  0,
                  3
                );

                return (
                  <article
                    key={quiz.id}
                    onClick={() => onSelectQuiz(quiz.id)}
                    className={`cursor-pointer rounded-2xl border p-5 sm:p-6 transition-colors ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50/40 ring-1 ring-sky-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-2">
                        {/* Unboxed metadata row with typographic separators */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                          <span className="text-sky-700 font-semibold">
                            {GRADE_BAND_LABELS[quiz.gradeBand]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{quiz.questions.length} câu hỏi</span>
                          <span aria-hidden="true">·</span>
                          <span>{quiz.mainTopic}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {quiz.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-600">
                          {quiz.description}
                        </p>

                        <p className="pt-1 text-xs text-slate-500">
                          Chủ đề gồm: {topicSummary.join(' · ')}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 whitespace-nowrap">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Đang chọn</span>
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                            Nhấn để chọn
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectQuiz(quiz.id);
                            handleTriggerStart(quiz.id);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-sky-600 text-white hover:bg-sky-700'
                              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <span>Làm ngay</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Quick Configuration Panel */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4 space-y-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-sky-600" />
                <span>Cấu hình làm bài</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {selectedQuiz ? selectedQuiz.title : 'Chọn một bộ đề để thiết lập'}
              </p>
            </div>
          </div>

          {/* Mode Selection */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-slate-800">Chế độ làm bài</span>
            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  {
                    id: 'practice' as QuizMode,
                    title: 'Chế độ Luyện tập',
                    desc: 'Xem đúng/sai và lời giải thích chi tiết ngay sau khi trả lời từng câu.',
                  },
                  {
                    id: 'exam' as QuizMode,
                    title: 'Chế độ Kiểm tra',
                    desc: 'Làm toàn bộ bài, tính giờ và chỉ xem điểm cùng giải thích sau khi nộp bài.',
                  },
                ] as const
              ).map((modeOption) => {
                const active = config.mode === modeOption.id;
                return (
                  <button
                    key={modeOption.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, mode: modeOption.id })}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-50/60 ring-1 ring-sky-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {modeOption.title}
                      </span>
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          active ? 'border-sky-600 bg-sky-600' : 'border-slate-300'
                        }`}
                      >
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{modeOption.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Limit Selection */}
          <div className="space-y-2.5">
            <label
              htmlFor="time-limit-select"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Clock className="h-4 w-4 text-teal-600" />
              <span>Thời gian đếm ngược</span>
            </label>
            <select
              id="time-limit-select"
              value={config.timeLimitMinutes}
              onChange={(e) =>
                onChangeConfig({ ...config, timeLimitMinutes: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-sky-600 focus:outline-none"
            >
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {config.timeLimitMinutes > 0 && (
              <p className="text-xs text-slate-500">
                Hệ thống sẽ tự động nộp bài khi hết {config.timeLimitMinutes} phút.
              </p>
            )}
          </div>

          {/* Shuffle & Sound Toggles */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <Shuffle className="h-4 w-4 text-slate-400" />
                <span>Trộn thứ tự câu hỏi</span>
              </span>
              <input
                type="checkbox"
                checked={config.shuffleQuestions}
                onChange={(e) =>
                  onChangeConfig({ ...config, shuffleQuestions: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <Shuffle className="h-4 w-4 text-slate-400" />
                <span>Trộn thứ tự đáp án A, B, C, D</span>
              </span>
              <input
                type="checkbox"
                checked={config.shuffleOptions}
                onChange={(e) =>
                  onChangeConfig({ ...config, shuffleOptions: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
            </label>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-teal-600" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-400" />
                )}
                <span>Âm thanh hiệu ứng: {soundEnabled ? 'Đang bật' : 'Đã tắt'}</span>
              </button>

              {soundEnabled && (
                <button
                  type="button"
                  onClick={() => soundFX.playCorrect()}
                  className="text-xs font-semibold text-sky-700 hover:underline"
                >
                  Nghe thử
                </button>
              )}
            </div>
          </div>

          {/* Primary Start CTA */}
          {selectedQuiz && (
            <button
              type="button"
              onClick={() => handleTriggerStart(selectedQuiz.id)}
              disabled={selectedQuiz.questions.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                Bắt đầu làm bài ({selectedQuiz.questions.length} câu)
              </span>
            </button>
          )}
        </aside>
      </section>
    </div>
  );
};
