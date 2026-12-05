import React, { useState } from 'react';
import { Check, Copy, ImageOff, Maximize2, X } from 'lucide-react';
import { AppView } from '../types';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  allowZoom?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  allowZoom = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-slate-50 to-teal-50 p-6 text-center text-slate-500 ${className}`}
      >
        <ImageOff className="h-7 w-7 text-sky-600/70" />
        <p className="text-sm font-medium text-slate-700">{alt || 'Hình ảnh minh họa Tin học'}</p>
      </div>
    );
  }

  return (
    <>
      <div className={`group relative overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`h-full w-full object-contain ${allowZoom ? 'cursor-zoom-in' : ''}`}
          onClick={() => {
            if (allowZoom) setIsZoomed(true);
          }}
        />
        {allowZoom && (
          <button
            type="button"
            onClick={() => setIsZoomed(true)}
            aria-label="Phóng to hình minh họa"
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Phóng to</span>
          </button>
        )}
      </div>

      {allowZoom && isZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
          onClick={() => setIsZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              aria-label="Đóng ảnh"
              className="absolute top-5 right-5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
};

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-4 py-2 text-xs text-slate-300">
        <span className="font-mono font-medium">{language || 'Mã nguồn'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-teal-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface TopNavBarProps {
  currentView: AppView;
  hasActiveQuiz: boolean;
  onNavigate: (view: AppView) => void;
  onQuickStart: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  currentView,
  hasActiveQuiz,
  onNavigate,
  onQuickStart,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'quiz', label: hasActiveQuiz ? 'Bài đang làm' : 'Làm bài' },
    { id: 'history', label: 'Lịch sử' },
    { id: 'teacher', label: 'Giáo viên' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600"
        >
          Tin Học Thông Minh
        </button>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const isActive =
              currentView === item.id || (currentView === 'result' && item.id === 'quiz');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'quiz' && !hasActiveQuiz) {
                    onQuickStart();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute right-0 -bottom-3.5 left-0 h-0.5 bg-sky-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              if (hasActiveQuiz && currentView !== 'quiz') {
                onNavigate('quiz');
              } else {
                onQuickStart();
              }
            }}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {hasActiveQuiz && currentView !== 'quiz' ? 'Tiếp tục làm bài' : 'Bắt đầu ôn tập'}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        className="flex md:hidden items-center justify-around border-t border-slate-100 bg-white px-2 py-2 text-xs font-medium"
        aria-label="Điều hướng di động"
      >
        {navItems.map((item) => {
          const isActive =
            currentView === item.id || (currentView === 'result' && item.id === 'quiz');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'quiz' && !hasActiveQuiz) {
                  onQuickStart();
                } else {
                  onNavigate(item.id);
                }
              }}
              className={`rounded-md px-2.5 py-1.5 whitespace-nowrap shrink-0 ${
                isActive ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
