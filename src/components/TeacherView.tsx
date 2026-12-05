import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Edit3,
  ImagePlus,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  COGNITIVE_LEVELS,
  CognitiveLevel,
  GRADE_BAND_LABELS,
  GradeBand,
  QUESTION_TYPE_LABELS,
  Question,
  QuestionType,
  QuizSet,
} from '../types';
import { CodeBlock, ResilientImage } from './SharedVisuals';

interface TeacherViewProps {
  quizzes: QuizSet[];
  onSaveQuizzes: (updated: QuizSet[]) => void;
  onResetDefaults: () => void;
  teacherPin: string;
  onChangePin: (newPin: string) => void;
}

interface QuestionDraft {
  id?: string;
  type: QuestionType;
  prompt: string;
  topic: string;
  level: CognitiveLevel;
  imageUrl: string;
  codeLanguage: string;
  codeSnippet: string;
  options: [string, string, string, string];
  correctIndex: number;
  acceptedAnswersText: string;
  explanation: string;
}

const EMPTY_QUESTION_DRAFT: QuestionDraft = {
  type: 'multiple_choice',
  prompt: '',
  topic: 'Kiến thức chung',
  level: 'Nhận biết',
  imageUrl: '',
  codeLanguage: 'Python',
  codeSnippet: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  acceptedAnswersText: '',
  explanation: '',
};

function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Không thể đọc ảnh'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Lỗi đọc tệp'));
    reader.readAsDataURL(file);
  });
}

export const TeacherView: React.FC<TeacherViewProps> = ({
  quizzes,
  onSaveQuizzes,
  onResetDefaults,
  teacherPin,
  onChangePin,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeQuizId, setActiveQuizId] = useState<string>(quizzes[0]?.id ?? '');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Quiz modal state
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizGradeBand, setQuizGradeBand] = useState<GradeBand>('thcs');
  const [quizGradeLabel, setQuizGradeLabel] = useState('Khối 6–9');
  const [quizMainTopic, setQuizMainTopic] = useState('');

  // Question modal state
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [qDraft, setQDraft] = useState<QuestionDraft>(EMPTY_QUESTION_DRAFT);
  const [qError, setQError] = useState('');

  // Change PIN modal
  const [showPinModal, setShowPinModal] = useState(false);
  const [newPinValue, setNewPinValue] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState('');

  const jsonImportRef = useRef<HTMLInputElement | null>(null);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  const activeQuiz = useMemo(
    () => quizzes.find((q) => q.id === activeQuizId) ?? quizzes[0],
    [quizzes, activeQuizId]
  );

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3500);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === teacherPin) {
      setIsUnlocked(true);
      setPinError('');
    } else {
      setPinError('Mã PIN chưa chính xác. Vui lòng thử lại.');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <form
          onSubmit={handleUnlock}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                Khu vực Giáo viên
              </h1>
              <p className="text-xs text-slate-500">
                Quản lý bộ đề và ngân hàng câu hỏi Tin học
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="teacher-pin-input" className="block text-sm font-semibold text-slate-800">
              Nhập mã PIN truy cập
            </label>
            <input
              id="teacher-pin-input"
              type="password"
              value={pinInput}
              onChange={(e) => {
                setPinError('');
                setPinInput(e.target.value);
              }}
              placeholder="Nhập mã PIN (mặc định: 1234)"
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base tracking-widest text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
            {pinError && <p className="text-xs font-medium text-red-600">{pinError}</p>}
            <p className="text-xs text-slate-500">
              Mã PIN mặc định để trải nghiệm là <strong className="font-mono text-slate-800">1234</strong>. Thầy/cô có thể đổi mã PIN sau khi đăng nhập.
            </p>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
          >
            Mở khóa khu vực quản lý
          </button>
        </form>
      </div>
    );
  }

  // Quiz CRUD Handlers
  const openCreateQuizModal = () => {
    setEditingQuizId(null);
    setQuizTitle('');
    setQuizDesc('');
    setQuizGradeBand('thcs');
    setQuizGradeLabel('Khối 6–9');
    setQuizMainTopic('');
    setShowQuizModal(true);
  };

  const openEditQuizModal = (quiz: QuizSet) => {
    setEditingQuizId(quiz.id);
    setQuizTitle(quiz.title);
    setQuizDesc(quiz.description);
    setQuizGradeBand(quiz.gradeBand);
    setQuizGradeLabel(quiz.gradeLabel);
    setQuizMainTopic(quiz.mainTopic);
    setShowQuizModal(true);
  };

  const handleSaveQuizMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTitle.trim()) return;

    const now = new Date().toISOString();
    if (editingQuizId) {
      const updated = quizzes.map((q) =>
        q.id === editingQuizId
          ? {
              ...q,
              title: quizTitle.trim(),
              description: quizDesc.trim() || 'Bộ đề ôn tập Tin học.',
              gradeBand: quizGradeBand,
              gradeLabel: quizGradeLabel.trim() || GRADE_BAND_LABELS[quizGradeBand],
              mainTopic: quizMainTopic.trim() || 'Tin học tổng hợp',
              updatedAt: now,
            }
          : q
      );
      onSaveQuizzes(updated);
      flashNotice('Đã cập nhật thông tin bộ đề.');
    } else {
      const newQuiz: QuizSet = {
        id: `quiz-custom-${Date.now()}`,
        title: quizTitle.trim(),
        description: quizDesc.trim() || 'Bộ đề ôn tập Tin học do giáo viên biên soạn.',
        gradeBand: quizGradeBand,
        gradeLabel: quizGradeLabel.trim() || GRADE_BAND_LABELS[quizGradeBand],
        mainTopic: quizMainTopic.trim() || 'Tin học tổng hợp',
        isBuiltIn: false,
        updatedAt: now,
        questions: [],
      };
      onSaveQuizzes([newQuiz, ...quizzes]);
      setActiveQuizId(newQuiz.id);
      flashNotice('Đã tạo bộ đề mới.');
    }
    setShowQuizModal(false);
  };

  const handleDuplicateQuiz = (quiz: QuizSet) => {
    const clone: QuizSet = {
      ...quiz,
      id: `quiz-copy-${Date.now()}`,
      title: `${quiz.title} (Bản sao)`,
      isBuiltIn: false,
      updatedAt: new Date().toISOString(),
      questions: quiz.questions.map((item, idx) => ({
        ...item,
        id: `q-${Date.now()}-${idx}`,
      })),
    };
    onSaveQuizzes([clone, ...quizzes]);
    setActiveQuizId(clone.id);
    flashNotice('Đã nhân bản bộ đề.');
  };

  const handleDeleteQuiz = (quizId: string) => {
    if (quizzes.length <= 1) {
      flashNotice('Cần giữ lại ít nhất 1 bộ đề trong hệ thống.');
      return;
    }
    const remaining = quizzes.filter((q) => q.id !== quizId);
    onSaveQuizzes(remaining);
    if (activeQuizId === quizId) {
      setActiveQuizId(remaining[0]?.id ?? '');
    }
    flashNotice('Đã xóa bộ đề.');
  };

  // Question CRUD Handlers
  const openAddQuestionModal = () => {
    setQDraft({
      ...EMPTY_QUESTION_DRAFT,
      topic: activeQuiz?.mainTopic || 'Kiến thức chung',
    });
    setQError('');
    setShowQuestionModal(true);
  };

  const openEditQuestionModal = (q: Question) => {
    const opts: [string, string, string, string] = [
      q.options?.[0] ?? '',
      q.options?.[1] ?? '',
      q.options?.[2] ?? '',
      q.options?.[3] ?? '',
    ];
    setQDraft({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      topic: q.topic,
      level: q.level,
      imageUrl: q.imageUrl ?? '',
      codeLanguage: q.codeLanguage ?? 'Python',
      codeSnippet: q.codeSnippet ?? '',
      options: opts,
      correctIndex: q.correctIndex ?? 0,
      acceptedAnswersText: (q.acceptedAnswers ?? []).join(', '),
      explanation: q.explanation,
    });
    setQError('');
    setShowQuestionModal(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      setQDraft((prev) => ({ ...prev, imageUrl: base64 }));
    } catch {
      setQError('Không thể tải tệp ảnh này. Vui lòng thử ảnh PNG hoặc JPG khác.');
    }
    e.target.value = '';
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    if (!qDraft.prompt.trim()) {
      setQError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    let finalOptions: string[] | undefined;
    let finalCorrectIndex: number | undefined;
    let finalAccepted: string[] | undefined;

    if (qDraft.type === 'multiple_choice') {
      const cleaned = qDraft.options.map((o) => o.trim());
      if (cleaned.some((o) => !o)) {
        setQError('Vui lòng điền đầy đủ cả 4 phương án A, B, C, D.');
        return;
      }
      finalOptions = cleaned;
      finalCorrectIndex = qDraft.correctIndex;
    } else if (qDraft.type === 'true_false') {
      finalOptions = ['Đúng', 'Sai'];
      finalCorrectIndex = qDraft.correctIndex === 1 ? 1 : 0;
    } else {
      const list = qDraft.acceptedAnswersText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length === 0) {
        setQError('Vui lòng nhập ít nhất 1 đáp án đúng chấp nhận được.');
        return;
      }
      finalAccepted = list;
    }

    const savedQuestion: Question = {
      id: qDraft.id ?? `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: qDraft.type,
      prompt: qDraft.prompt.trim(),
      topic: qDraft.topic.trim() || 'Kiến thức chung',
      level: qDraft.level,
      imageUrl: qDraft.imageUrl.trim() || undefined,
      codeSnippet: qDraft.codeSnippet.trim() || undefined,
      codeLanguage: qDraft.codeSnippet.trim() ? qDraft.codeLanguage.trim() || 'Code' : undefined,
      options: finalOptions,
      correctIndex: finalCorrectIndex,
      acceptedAnswers: finalAccepted,
      explanation: qDraft.explanation.trim() || 'Hãy xem lại kiến thức trọng tâm của chủ đề này.',
    };

    const updatedQuizzes = quizzes.map((quiz) => {
      if (quiz.id !== activeQuiz.id) return quiz;
      const exists = quiz.questions.some((item) => item.id === savedQuestion.id);
      const nextQuestions = exists
        ? quiz.questions.map((item) => (item.id === savedQuestion.id ? savedQuestion : item))
        : [...quiz.questions, savedQuestion];
      return {
        ...quiz,
        updatedAt: new Date().toISOString(),
        questions: nextQuestions,
      };
    });

    onSaveQuizzes(updatedQuizzes);
    setShowQuestionModal(false);
    flashNotice(qDraft.id ? 'Đã cập nhật câu hỏi.' : 'Đã thêm câu hỏi mới vào bộ đề.');
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!activeQuiz) return;
    const updated = quizzes.map((quiz) =>
      quiz.id === activeQuiz.id
        ? {
            ...quiz,
            updatedAt: new Date().toISOString(),
            questions: quiz.questions.filter((q) => q.id !== questionId),
          }
        : quiz
    );
    onSaveQuizzes(updated);
    flashNotice('Đã xóa câu hỏi khỏi bộ đề.');
  };

  const handleExportQuizJson = (quiz: QuizSet) => {
    const json = JSON.stringify(quiz, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BoDe_TinHoc_${quiz.id}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as QuizSet | QuizSet[];
      const incoming = Array.isArray(parsed) ? parsed : [parsed];
      const valid = incoming.filter((q) => q && q.title && Array.isArray(q.questions));
      if (valid.length === 0) {
        flashNotice('Tệp JSON không đúng định dạng bộ đề.');
        return;
      }
      const normalized: QuizSet[] = valid.map((q, idx) => ({
        ...q,
        id: `quiz-import-${Date.now()}-${idx}`,
        isBuiltIn: false,
        updatedAt: new Date().toISOString(),
      }));
      onSaveQuizzes([...normalized, ...quizzes]);
      setActiveQuizId(normalized[0].id);
      flashNotice(`Đã nhập thành công ${normalized.length} bộ đề từ tệp JSON.`);
    } catch {
      flashNotice('Không thể đọc tệp JSON. Vui lòng kiểm tra lại cấu trúc tệp.');
    }
    e.target.value = '';
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPinValue.trim();
    if (trimmed.length < 4) {
      setPinChangeMsg('Mã PIN mới phải có ít nhất 4 ký tự.');
      return;
    }
    onChangePin(trimmed);
    setShowPinModal(false);
    setNewPinValue('');
    setPinChangeMsg('');
    flashNotice('Đã cập nhật mã PIN giáo viên.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Quản lý Ngân hàng Bộ đề &amp; Câu hỏi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Biên soạn, chỉnh sửa câu hỏi trắc nghiệm có hình minh họa, khối mã nguồn và sao lưu JSON trực tiếp trên trình duyệt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateQuizModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo bộ đề mới</span>
          </button>

          <button
            type="button"
            onClick={() => jsonImportRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4 text-teal-600" />
            <span>Nhập JSON</span>
          </button>
          <input
            ref={jsonImportRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportJson}
          />

          <button
            type="button"
            onClick={() => setShowPinModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="h-4 w-4 text-slate-500" />
            <span>Đổi mã PIN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDefaults();
              flashNotice('Đã khôi phục 3 bộ đề mẫu ban đầu.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            <span>Khôi phục mẫu</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900"
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 text-teal-600" />
            <span>{statusNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-teal-700 hover:text-teal-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2-Column Workspace: Quiz List + Active Quiz Question Manager */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Quiz List Sidebar */}
        <aside className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-bold text-slate-700">
            Danh sách bộ đề ({quizzes.length})
          </h2>
          <div className="space-y-2.5">
            {quizzes.map((quiz) => {
              const isActive = activeQuiz?.id === quiz.id;
              return (
                <div
                  key={quiz.id}
                  onClick={() => setActiveQuizId(quiz.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    isActive
                      ? 'border-sky-600 bg-sky-50/50 ring-1 ring-sky-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        {quiz.gradeLabel} · <span className="tabular-nums">{quiz.questions.length} câu</span>
                      </p>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {quiz.title}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditQuizModal(quiz);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Sửa</span>
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicateQuiz(quiz);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-sky-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Nhân bản</span>
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExportQuizJson(quiz);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-teal-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Xuất JSON</span>
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQuiz(quiz.id);
                      }}
                      className="inline-flex items-center gap-1 font-medium text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Active Quiz Questions Panel */}
        <main className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-8 space-y-6">
          {activeQuiz ? (
            <>
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500">
                    {GRADE_BAND_LABELS[activeQuiz.gradeBand]} · Chủ đề: {activeQuiz.mainTopic}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {activeQuiz.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openAddQuestionModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm câu hỏi</span>
                </button>
              </div>

              {activeQuiz.questions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Bộ đề này chưa có câu hỏi nào
                  </p>
                  <p className="text-xs text-slate-500">
                    Nhấn “Thêm câu hỏi” để bắt đầu biên soạn câu hỏi trắc nghiệm, đúng/sai hoặc điền đáp án ngắn.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeQuiz.questions.map((q, idx) => (
                    <article
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="text-xs font-medium text-slate-500">
                          <span className="font-bold text-slate-900 tabular-nums">
                            Câu {idx + 1}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className="text-sky-700">{q.topic}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{q.level}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{QUESTION_TYPE_LABELS[q.type]}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditQuestionModal(q)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-sm font-medium text-slate-900">{q.prompt}</p>

                      {q.imageUrl && (
                        <div className="max-w-xs">
                          <ResilientImage
                            src={q.imageUrl}
                            alt={`Hình câu ${idx + 1}`}
                            className="max-h-36 w-full"
                          />
                        </div>
                      )}

                      {q.codeSnippet && (
                        <CodeBlock code={q.codeSnippet} language={q.codeLanguage} />
                      )}

                      <div className="text-xs text-slate-700">
                        <strong className="text-emerald-700">Đáp án đúng:</strong>{' '}
                        {q.type === 'short_answer'
                          ? (q.acceptedAnswers ?? []).join(' / ')
                          : q.options?.[q.correctIndex ?? 0] ?? ''}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </main>
      </div>

      {/* Create / Edit Quiz Modal */}
      {showQuizModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveQuizMeta}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingQuizId ? 'Chỉnh sửa thông tin bộ đề' : 'Tạo bộ đề Tin học mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowQuizModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên bộ đề
                </label>
                <input
                  type="text"
                  required
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="Ví dụ: Ôn tập giữa kỳ 1 — Tin học 8"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Cấp học
                  </label>
                  <select
                    value={quizGradeBand}
                    onChange={(e) => {
                      const band = e.target.value as GradeBand;
                      setQuizGradeBand(band);
                      setQuizGradeLabel(
                        band === 'tieu_hoc'
                          ? 'Khối 3–5'
                          : band === 'thcs'
                            ? 'Khối 6–9'
                            : 'Khối 10–12'
                      );
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  >
                    <option value="tieu_hoc">Tiểu học (Lớp 3–5)</option>
                    <option value="thcs">THCS (Lớp 6–9)</option>
                    <option value="thpt">THPT (Lớp 10–12)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nhãn khối lớp
                  </label>
                  <input
                    type="text"
                    value={quizGradeLabel}
                    onChange={(e) => setQuizGradeLabel(e.target.value)}
                    placeholder="Ví dụ: Lớp 8"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Chủ đề chính
                </label>
                <input
                  type="text"
                  value={quizMainTopic}
                  onChange={(e) => setQuizMainTopic(e.target.value)}
                  placeholder="Ví dụ: Thuật toán & Lập trình Python"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={3}
                  value={quizDesc}
                  onChange={(e) => setQuizDesc(e.target.value)}
                  placeholder="Mô tả mục tiêu kiến thức của bộ đề..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowQuizModal(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                <Save className="h-4 w-4" />
                <span>Lưu bộ đề</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create / Edit Question Modal */}
      {showQuestionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveQuestion}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {qDraft.id ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowQuestionModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {qError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                {qError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dạng câu hỏi
                </label>
                <select
                  value={qDraft.type}
                  onChange={(e) =>
                    setQDraft((prev) => ({
                      ...prev,
                      type: e.target.value as QuestionType,
                      correctIndex: 0,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                >
                  <option value="multiple_choice">Trắc nghiệm 4 lựa chọn</option>
                  <option value="true_false">Đúng / Sai</option>
                  <option value="short_answer">Điền đáp án ngắn</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Chủ đề
                </label>
                <input
                  type="text"
                  value={qDraft.topic}
                  onChange={(e) => setQDraft((prev) => ({ ...prev, topic: e.target.value }))}
                  placeholder="Ví dụ: Thuật toán"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mức độ nhận thức
                </label>
                <select
                  value={qDraft.level}
                  onChange={(e) =>
                    setQDraft((prev) => ({ ...prev, level: e.target.value as CognitiveLevel }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                >
                  {COGNITIVE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nội dung câu hỏi
              </label>
              <textarea
                rows={3}
                required
                value={qDraft.prompt}
                onChange={(e) => setQDraft((prev) => ({ ...prev, prompt: e.target.value }))}
                placeholder="Nhập đề bài câu hỏi..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
              />
            </div>

            {/* Image Attachment */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <ImagePlus className="h-4 w-4 text-sky-600" />
                  <span>Hình ảnh minh họa (tùy chọn)</span>
                </span>
                <button
                  type="button"
                  onClick={() => imageUploadRef.current?.click()}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tải ảnh từ máy (Base64)
                </button>
                <input
                  ref={imageUploadRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageFileChange}
                />
              </div>
              <input
                type="text"
                value={qDraft.imageUrl}
                onChange={(e) => setQDraft((prev) => ({ ...prev, imageUrl: e.target.value }))}
                placeholder="Hoặc dán đường dẫn URL hình ảnh..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-sky-600 focus:outline-none"
              />
              {qDraft.imageUrl && (
                <div className="relative mt-2 max-w-xs">
                  <ResilientImage
                    src={qDraft.imageUrl}
                    alt="Xem trước hình minh họa"
                    className="max-h-36 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setQDraft((prev) => ({ ...prev, imageUrl: '' }))}
                    className="mt-1.5 text-xs font-semibold text-red-600 hover:underline"
                  >
                    Gỡ hình ảnh
                  </button>
                </div>
              )}
            </div>

            {/* Code Snippet Attachment */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Code2 className="h-4 w-4 text-teal-600" />
                  <span>Khung mã nguồn / câu lệnh (tùy chọn)</span>
                </span>
                <input
                  type="text"
                  value={qDraft.codeLanguage}
                  onChange={(e) =>
                    setQDraft((prev) => ({ ...prev, codeLanguage: e.target.value }))
                  }
                  placeholder="Ngôn ngữ (Python, SQL...)"
                  className="w-36 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs focus:border-sky-600 focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                value={qDraft.codeSnippet}
                onChange={(e) => setQDraft((prev) => ({ ...prev, codeSnippet: e.target.value }))}
                placeholder="Dán đoạn mã Python, SQL, Scratch hoặc HTML tại đây..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            {/* Dynamic Answer Editor */}
            {qDraft.type === 'multiple_choice' && (
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-slate-700">
                  4 phương án lựa chọn (chọn nút tròn để đánh dấu đáp án đúng)
                </span>
                {(['A', 'B', 'C', 'D'] as const).map((letter, idx) => (
                  <div key={letter} className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="correct-option-radio"
                      checked={qDraft.correctIndex === idx}
                      onChange={() => setQDraft((prev) => ({ ...prev, correctIndex: idx }))}
                      aria-label={`Đáp án ${letter} là đúng`}
                      className="h-4 w-4 text-sky-600 focus:ring-sky-500"
                    />
                    <span className="w-5 text-xs font-bold text-slate-700">{letter}.</span>
                    <input
                      type="text"
                      value={qDraft.options[idx]}
                      onChange={(e) => {
                        const nextOpts = [...qDraft.options] as [string, string, string, string];
                        nextOpts[idx] = e.target.value;
                        setQDraft((prev) => ({ ...prev, options: nextOpts }));
                      }}
                      placeholder={`Nội dung phương án ${letter}`}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {qDraft.type === 'true_false' && (
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Chọn đáp án đúng cho phát biểu trên
                </span>
                <div className="flex items-center gap-6">
                  {(['Đúng', 'Sai'] as const).map((label, idx) => (
                    <label key={label} className="inline-flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="tf-correct-radio"
                        checked={qDraft.correctIndex === idx}
                        onChange={() => setQDraft((prev) => ({ ...prev, correctIndex: idx }))}
                        className="h-4 w-4 text-sky-600"
                      />
                      <span className="font-medium text-slate-800">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {qDraft.type === 'short_answer' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Các đáp án đúng chấp nhận được (cách nhau bằng dấu phẩy)
                </label>
                <input
                  type="text"
                  value={qDraft.acceptedAnswersText}
                  onChange={(e) =>
                    setQDraft((prev) => ({ ...prev, acceptedAnswersText: e.target.value }))
                  }
                  placeholder="Ví dụ: Ctrl + C, Ctrl+C"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
                <p className="text-xs text-slate-500">
                  Hệ thống tự động bỏ qua chữ hoa/thường và khoảng trắng thừa khi chấm bài.
                </p>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Giải thích chi tiết sau khi trả lời
              </label>
              <textarea
                rows={2}
                value={qDraft.explanation}
                onChange={(e) => setQDraft((prev) => ({ ...prev, explanation: e.target.value }))}
                placeholder="Giải thích vì sao đáp án này đúng..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowQuestionModal(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                <Save className="h-4 w-4" />
                <span>Lưu câu hỏi</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change PIN Modal */}
      {showPinModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveNewPin}
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-slate-900">
              Đổi mã PIN giáo viên
            </h3>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Mã PIN mới (tối thiểu 4 ký tự)
              </label>
              <input
                type="text"
                value={newPinValue}
                onChange={(e) => {
                  setPinChangeMsg('');
                  setNewPinValue(e.target.value);
                }}
                placeholder="Nhập mã PIN mới..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-sky-600 focus:outline-none"
              />
              {pinChangeMsg && <p className="text-xs text-red-600">{pinChangeMsg}</p>}
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Cập nhật PIN
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
