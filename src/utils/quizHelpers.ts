import { DEFAULT_QUIZZES } from '../data/defaultQuizzes';
import {
  COGNITIVE_LEVELS,
  CognitiveLevel,
  LevelStat,
  PreparedQuestion,
  Question,
  QuestionAttempt,
  QuizConfig,
  QuizResultRecord,
  QuizSet,
  StudentProfile,
  TopicStat,
} from '../types';

export const STORAGE_KEYS = {
  QUIZZES: 'tinhoc_smart_quizzes_v1',
  HISTORY: 'tinhoc_smart_history_v1',
  STUDENT: 'tinhoc_smart_student_v1',
  SOUND: 'tinhoc_smart_sound_v1',
  TEACHER_PIN: 'tinhoc_smart_teacher_pin_v1',
} as const;

export function loadQuizzesFromStorage(): QuizSet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZZES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(DEFAULT_QUIZZES));
      return DEFAULT_QUIZZES;
    }
    const parsed = JSON.parse(raw) as QuizSet[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_QUIZZES;
    }
    return parsed;
  } catch {
    return DEFAULT_QUIZZES;
  }
}

export function saveQuizzesToStorage(quizzes: QuizSet[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadHistoryFromStorage(): QuizResultRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuizResultRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryToStorage(history: QuizResultRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENT);
    if (!raw) return { name: '', className: '' };
    const parsed = JSON.parse(raw) as StudentProfile;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      className: typeof parsed.className === 'string' ? parsed.className : '',
    };
  } catch {
    return { name: '', className: '' };
  }
}

export function saveStudentProfile(profile: StudentProfile) {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function loadSoundPreference(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SOUND);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEYS.SOUND, String(enabled));
  } catch {
    // Ignore
  }
}

export function loadTeacherPin(): string {
  try {
    const pin = localStorage.getItem(STORAGE_KEYS.TEACHER_PIN);
    return pin && pin.trim().length >= 4 ? pin : '1234';
  } catch {
    return '1234';
  }
}

export function saveTeacherPin(pin: string) {
  try {
    localStorage.setItem(STORAGE_KEYS.TEACHER_PIN, pin);
  } catch {
    // Ignore
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareQuizQuestions(
  questions: Question[],
  config: QuizConfig
): PreparedQuestion[] {
  const orderedQuestions = config.shuffleQuestions ? shuffleArray(questions) : [...questions];

  return orderedQuestions.map((q) => {
    if (
      q.type === 'multiple_choice' &&
      config.shuffleOptions &&
      Array.isArray(q.options) &&
      q.options.length > 1 &&
      typeof q.correctIndex === 'number'
    ) {
      const indices = q.options.map((_, idx) => idx);
      const shuffledIndices = shuffleArray(indices);
      const newOptions = shuffledIndices.map((origIdx) => q.options![origIdx]);
      const newCorrectIndex = shuffledIndices.indexOf(q.correctIndex);

      return {
        ...q,
        options: newOptions,
        correctIndex: newCorrectIndex,
        optionOrder: shuffledIndices,
      };
    }

    return { ...q };
  });
}

export function normalizeShortAnswer(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function isShortAnswerCorrect(userAnswer: string, acceptedAnswers: string[] = []): boolean {
  const normalizedInput = normalizeShortAnswer(userAnswer);
  if (!normalizedInput) return false;
  return acceptedAnswers.some((ans) => normalizeShortAnswer(ans) === normalizedInput);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${secs.toString().padStart(2, '0')} giây`;
}

export function formatTimerMMSS(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function evaluateBadge(scoreTen: number): {
  title: string;
  tier: 'gold' | 'teal' | 'sky' | 'amber';
  message: string;
} {
  if (scoreTen >= 9) {
    return {
      title: 'Kiện tướng Tin học',
      tier: 'gold',
      message:
        'Xuất sắc! Em nắm vững kiến thức trọng tâm và tư duy giải quyết vấn đề rất chính xác.',
    };
  }
  if (scoreTen >= 7.5) {
    return {
      title: 'Chiến binh Thuật toán',
      tier: 'teal',
      message:
        'Rất tốt! Em đã làm chủ phần lớn nội dung bài học, chỉ cần rà lại vài chi tiết nhỏ để đạt điểm tối đa.',
    };
  }
  if (scoreTen >= 5.5) {
    return {
      title: 'Người khám phá Công nghệ',
      tier: 'sky',
      message:
        'Khá tốt! Em đã nắm được nền tảng cơ bản, hãy xem kỹ phần gợi ý ôn tập bên dưới để củng cố các chủ đề còn yếu.',
    };
  }
  return {
    title: 'Mầm non Số đang vươn lên',
    tier: 'amber',
    message:
      'Đừng nản lòng nhé! Mỗi lần luyện tập là một bước tiến bộ. Hãy đọc kỹ lời giải thích từng câu và thử làm lại ngay.',
  };
}

export function computeTopicStats(attempts: QuestionAttempt[]): TopicStat[] {
  const map = new Map<string, { correct: number; total: number }>();
  for (const item of attempts) {
    const prev = map.get(item.topic) ?? { correct: 0, total: 0 };
    map.set(item.topic, {
      correct: prev.correct + (item.isCorrect ? 1 : 0),
      total: prev.total + 1,
    });
  }
  return Array.from(map.entries())
    .map(([topic, data]) => ({
      topic,
      correct: data.correct,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }))
    .sort((a, b) => a.percentage - b.percentage);
}

export function computeLevelStats(attempts: QuestionAttempt[]): LevelStat[] {
  const map = new Map<CognitiveLevel, { correct: number; total: number }>();
  for (const level of COGNITIVE_LEVELS) {
    map.set(level, { correct: 0, total: 0 });
  }
  for (const item of attempts) {
    const prev = map.get(item.level) ?? { correct: 0, total: 0 };
    map.set(item.level, {
      correct: prev.correct + (item.isCorrect ? 1 : 0),
      total: prev.total + 1,
    });
  }
  return COGNITIVE_LEVELS.map((level) => {
    const data = map.get(level)!;
    return {
      level,
      correct: data.correct,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    };
  }).filter((stat) => stat.total > 0);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSingleResultToCSV(result: QuizResultRecord) {
  const headerRows = [
    ['BÁO CÁO KẾT QUẢ ÔN TẬP TIN HỌC'],
    ['Học sinh', result.studentName, 'Lớp', result.className || 'Chưa ghi lớp'],
    ['Bộ đề', result.quizTitle, 'Khối lớp', result.gradeLabel],
    [
      'Chế độ',
      result.mode === 'practice' ? 'Luyện tập' : 'Kiểm tra',
      'Thời gian hoàn thành',
      formatDuration(result.durationSeconds),
    ],
    [
      'Điểm (thang 10)',
      result.scoreTen.toFixed(1),
      'Số câu đúng',
      `${result.correctCount}/${result.totalCount}`,
    ],
    ['Danh hiệu', result.badgeTitle, 'Ngày làm bài', new Date(result.completedAt).toLocaleString('vi-VN')],
    [],
    ['STT', 'Chủ đề', 'Mức độ', 'Câu hỏi', 'Đáp án học sinh', 'Đáp án đúng', 'Kết quả'],
  ];

  const questionRows = result.attempts.map((a, idx) => {
    const studentAns =
      a.type === 'short_answer'
        ? a.textAnswer?.trim() || '(Chưa trả lời)'
        : typeof a.selectedOptionIndex === 'number' && a.options
          ? a.options[a.selectedOptionIndex]
          : '(Chưa trả lời)';

    const correctAns =
      a.type === 'short_answer'
        ? (a.acceptedAnswers ?? []).join(' / ')
        : typeof a.correctOptionIndex === 'number' && a.options
          ? a.options[a.correctOptionIndex]
          : '';

    return [
      idx + 1,
      a.topic,
      a.level,
      a.prompt,
      studentAns,
      correctAns,
      a.isCorrect ? 'Đúng' : 'Sai',
    ];
  });

  const csvContent = [...headerRows, ...questionRows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeStudent = (result.studentName || 'hoc_sinh').replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '_');
  link.href = url;
  link.download = `KetQua_TinHoc_${safeStudent}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportHistoryListToCSV(records: QuizResultRecord[]) {
  const headers = [
    'STT',
    'Thời gian nộp',
    'Học sinh',
    'Lớp',
    'Bộ đề',
    'Khối lớp',
    'Chế độ',
    'Điểm (10)',
    'Số câu đúng',
    'Tổng số câu',
    'Thời lượng',
    'Huy hiệu',
  ];

  const rows = records.map((r, idx) => [
    idx + 1,
    new Date(r.completedAt).toLocaleString('vi-VN'),
    r.studentName,
    r.className || '',
    r.quizTitle,
    r.gradeLabel,
    r.mode === 'practice' ? 'Luyện tập' : 'Kiểm tra',
    r.scoreTen.toFixed(1),
    r.correctCount,
    r.totalCount,
    formatDuration(r.durationSeconds),
    r.badgeTitle,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `LichSu_OnTap_TinHoc_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
