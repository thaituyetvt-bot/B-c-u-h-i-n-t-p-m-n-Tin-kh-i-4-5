export type GradeBand = 'tieu_hoc' | 'thcs' | 'thpt';

export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

export type CognitiveLevel = 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';

export type QuizMode = 'practice' | 'exam';

export type AppView = 'home' | 'quiz' | 'result' | 'history' | 'teacher';

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  topic: string;
  level: CognitiveLevel;
  imageUrl?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  options?: string[];
  correctIndex?: number;
  acceptedAnswers?: string[];
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  description: string;
  gradeBand: GradeBand;
  gradeLabel: string;
  mainTopic: string;
  isBuiltIn?: boolean;
  updatedAt: string;
  questions: Question[];
}

export interface QuizConfig {
  mode: QuizMode;
  timeLimitMinutes: number; // 0 = unlimited
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface StudentProfile {
  name: string;
  className: string;
}

export interface PreparedQuestion extends Question {
  /** Maps displayed option index back to original option index when shuffled */
  optionOrder?: number[];
}

export interface QuestionAttempt {
  questionId: string;
  prompt: string;
  type: QuestionType;
  topic: string;
  level: CognitiveLevel;
  imageUrl?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  options?: string[];
  selectedOptionIndex?: number;
  correctOptionIndex?: number;
  textAnswer?: string;
  acceptedAnswers?: string[];
  isCorrect: boolean;
  explanation: string;
}

export interface TopicStat {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface LevelStat {
  level: CognitiveLevel;
  correct: number;
  total: number;
  percentage: number;
}

export interface QuizResultRecord {
  id: string;
  quizId: string;
  quizTitle: string;
  gradeLabel: string;
  studentName: string;
  className: string;
  mode: QuizMode;
  scoreTen: number;
  correctCount: number;
  totalCount: number;
  durationSeconds: number;
  timeLimitMinutes: number;
  timedOut: boolean;
  completedAt: string;
  badgeTitle: string;
  attempts: QuestionAttempt[];
}

export const GRADE_BAND_LABELS: Record<GradeBand, string> = {
  tieu_hoc: 'Tiểu học (Lớp 3–5)',
  thcs: 'THCS (Lớp 6–9)',
  thpt: 'THPT (Lớp 10–12)',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Trắc nghiệm 4 lựa chọn',
  true_false: 'Đúng / Sai',
  short_answer: 'Điền đáp án ngắn',
};

export const COGNITIVE_LEVELS: CognitiveLevel[] = ['Nhận biết', 'Thông hiểu', 'Vận dụng'];
