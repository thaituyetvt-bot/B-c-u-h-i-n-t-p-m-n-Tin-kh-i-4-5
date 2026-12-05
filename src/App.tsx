import { useCallback, useEffect, useState } from 'react';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { QuizRunnerView } from './components/QuizRunnerView';
import { ResultView } from './components/ResultView';
import { TopNavBar } from './components/SharedVisuals';
import { TeacherView } from './components/TeacherView';
import { DEFAULT_QUIZZES } from './data/defaultQuizzes';
import {
  AppView,
  PreparedQuestion,
  QuizConfig,
  QuizResultRecord,
  QuizSet,
  StudentProfile,
} from './types';
import {
  loadHistoryFromStorage,
  loadQuizzesFromStorage,
  loadSoundPreference,
  loadStudentProfile,
  loadTeacherPin,
  prepareQuizQuestions,
  saveHistoryToStorage,
  saveQuizzesToStorage,
  saveSoundPreference,
  saveStudentProfile,
  saveTeacherPin,
} from './utils/quizHelpers';
import { soundFX } from './utils/sound';

interface ActiveSession {
  sessionKey: number;
  quiz: QuizSet;
  questions: PreparedQuestion[];
  isWrongOnlyRetry: boolean;
}

export default function App() {
  const [quizzes, setQuizzes] = useState<QuizSet[]>(() => loadQuizzesFromStorage());
  const [history, setHistory] = useState<QuizResultRecord[]>(() => loadHistoryFromStorage());
  const [student, setStudent] = useState<StudentProfile>(() => loadStudentProfile());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const pref = loadSoundPreference();
    soundFX.setEnabled(pref);
    return pref;
  });
  const [teacherPin, setTeacherPin] = useState<string>(() => loadTeacherPin());

  const [selectedQuizId, setSelectedQuizId] = useState<string>(() => quizzes[0]?.id ?? '');
  const [config, setConfig] = useState<QuizConfig>({
    mode: 'practice',
    timeLimitMinutes: 0,
    shuffleQuestions: false,
    shuffleOptions: false,
  });

  const [currentView, setCurrentView] = useState<AppView>('home');
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [activeResult, setActiveResult] = useState<QuizResultRecord | null>(null);

  useEffect(() => {
    soundFX.setEnabled(soundEnabled);
    saveSoundPreference(soundEnabled);
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleChangeStudent = useCallback((next: StudentProfile) => {
    setStudent(next);
    saveStudentProfile(next);
  }, []);

  const handleSaveQuizzes = useCallback((updated: QuizSet[]) => {
    setQuizzes(updated);
    saveQuizzesToStorage(updated);
  }, []);

  const handleResetDefaultQuizzes = useCallback(() => {
    setQuizzes(DEFAULT_QUIZZES);
    saveQuizzesToStorage(DEFAULT_QUIZZES);
    setSelectedQuizId(DEFAULT_QUIZZES[0].id);
  }, []);

  const handleChangePin = useCallback((pin: string) => {
    setTeacherPin(pin);
    saveTeacherPin(pin);
  }, []);

  const startQuizById = useCallback(
    (quizId: string, onlyQuestionIds?: string[]) => {
      const target = quizzes.find((q) => q.id === quizId) ?? quizzes[0];
      if (!target || target.questions.length === 0) return;

      const sourceQuestions = onlyQuestionIds
        ? target.questions.filter((q) => onlyQuestionIds.includes(q.id))
        : target.questions;

      if (sourceQuestions.length === 0) return;

      const prepared = prepareQuizQuestions(sourceQuestions, config);
      setActiveSession({
        sessionKey: Date.now(),
        quiz: target,
        questions: prepared,
        isWrongOnlyRetry: Boolean(onlyQuestionIds && onlyQuestionIds.length > 0),
      });
      setCurrentView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [quizzes, config]
  );

  const handleFinishQuiz = useCallback(
    (result: QuizResultRecord) => {
      setActiveResult(result);
      setHistory((prev) => {
        const next = [result, ...prev];
        saveHistoryToStorage(next);
        return next;
      });
      setActiveSession(null);
      setCurrentView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleQuickStartFromHeader = useCallback(() => {
    if (!student.name.trim()) {
      setCurrentView('home');
      setTimeout(() => {
        const el = document.getElementById('student-name-input');
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      return;
    }
    const targetId = selectedQuizId || quizzes[0]?.id;
    if (targetId) {
      startQuizById(targetId);
    }
  }, [student.name, selectedQuizId, quizzes, startQuizById]);

  const handleDeleteHistoryRecord = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistoryToStorage(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistoryToStorage([]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNavBar
        currentView={currentView}
        hasActiveQuiz={Boolean(activeSession)}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickStart={handleQuickStartFromHeader}
      />

      <div className="flex-1">
        {currentView === 'home' && (
          <HomeView
            quizzes={quizzes}
            selectedQuizId={selectedQuizId}
            onSelectQuiz={setSelectedQuizId}
            student={student}
            onChangeStudent={handleChangeStudent}
            config={config}
            onChangeConfig={setConfig}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onStartQuiz={(id) => startQuizById(id)}
            totalAttemptsCount={history.length}
          />
        )}

        {currentView === 'quiz' && activeSession && (
          <QuizRunnerView
            key={activeSession.sessionKey}
            quiz={activeSession.quiz}
            questions={activeSession.questions}
            student={student}
            config={config}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onRestart={() =>
              startQuizById(
                activeSession.quiz.id,
                activeSession.isWrongOnlyRetry
                  ? activeSession.questions.map((q) => q.id)
                  : undefined
              )
            }
            onChangeQuiz={() => setCurrentView('home')}
            onFinish={handleFinishQuiz}
          />
        )}

        {currentView === 'result' && activeResult && (
          <ResultView
            result={activeResult}
            canRetryWrong={quizzes.some((q) => q.id === activeResult.quizId)}
            onRetryAll={() => startQuizById(activeResult.quizId)}
            onRetryWrongOnly={(wrongIds) => startQuizById(activeResult.quizId, wrongIds)}
            onBackHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'history' && (
          <HistoryView
            history={history}
            onViewDetail={(rec) => {
              setActiveResult(rec);
              setCurrentView('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteRecord={handleDeleteHistoryRecord}
            onClearAll={handleClearHistory}
            onGoHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'teacher' && (
          <TeacherView
            quizzes={quizzes}
            onSaveQuizzes={handleSaveQuizzes}
            onResetDefaults={handleResetDefaultQuizzes}
            teacherPin={teacherPin}
            onChangePin={handleChangePin}
          />
        )}
      </div>

      <footer className="no-print border-t border-slate-200 bg-white py-6 mt-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            Hệ Thống Ôn Tập Trắc Nghiệm Tin Học Thông Minh · Dữ liệu được lưu cục bộ trên trình duyệt của bạn.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="hover:text-slate-900 hover:underline"
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('history')}
              className="hover:text-slate-900 hover:underline"
            >
              Lịch sử
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('teacher')}
              className="hover:text-slate-900 hover:underline"
            >
              Quản lý Giáo viên
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
