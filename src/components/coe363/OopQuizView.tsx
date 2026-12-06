import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { OOP_QUIZ_BANK } from '../../data/coe363PracticeData';
import { OOP_MODULE_META } from '../../data/coe363SyllabusData';
import {
  OopMissedTopic,
  OopModule,
  OopQuizAttempt,
  OopQuizQuestion,
} from '../../types/coe363';

interface OopQuizViewProps {
  autoStartMode?: 'cat_sprint' | null;
  onClearAutoStart: () => void;
  attempts: OopQuizAttempt[];
  onSaveAttempt: (attempt: OopQuizAttempt) => void;
}

type QuizPhase = 'lobby' | 'active' | 'results';
type QuizMode = 'cat_sprint' | 'core_oop_drill' | 'langs_windows_drill' | 'full_exam';

const MODULE_ORDER: OopModule[] = [
  OopModule.ABSTRACTION_MODULARITY,
  OopModule.OBJECTS_CLASSES_ENCAP,
  OopModule.INHERITANCE_POLY,
  OopModule.MULTI_LANGUAGE_OOP,
  OopModule.WINDOWS_SE_APPS,
];

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function emptyBreakdown(): Record<OopModule, { correct: number; total: number }> {
  return {
    [OopModule.ABSTRACTION_MODULARITY]: { correct: 0, total: 0 },
    [OopModule.OBJECTS_CLASSES_ENCAP]: { correct: 0, total: 0 },
    [OopModule.INHERITANCE_POLY]: { correct: 0, total: 0 },
    [OopModule.MULTI_LANGUAGE_OOP]: { correct: 0, total: 0 },
    [OopModule.WINDOWS_SE_APPS]: { correct: 0, total: 0 },
  };
}

export const OopQuizView: React.FC<OopQuizViewProps> = ({
  autoStartMode,
  onClearAutoStart,
  attempts,
  onSaveAttempt,
}) => {
  const [phase, setPhase] = useState<QuizPhase>('lobby');
  const [mode, setMode] = useState<QuizMode>('cat_sprint');
  const [questions, setQuestions] = useState<OopQuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const startSession = (selectedMode: QuizMode) => {
    let pool: OopQuizQuestion[] = [];
    let duration = 12 * 60;

    if (selectedMode === 'cat_sprint') {
      pool = OOP_QUIZ_BANK.filter((q) => q.catHighYield);
      duration = 12 * 60;
    } else if (selectedMode === 'core_oop_drill') {
      pool = OOP_QUIZ_BANK.filter(
        (q) =>
          q.module === OopModule.ABSTRACTION_MODULARITY ||
          q.module === OopModule.OBJECTS_CLASSES_ENCAP ||
          q.module === OopModule.INHERITANCE_POLY
      );
      duration = 10 * 60;
    } else if (selectedMode === 'langs_windows_drill') {
      pool = OOP_QUIZ_BANK.filter(
        (q) =>
          q.module === OopModule.MULTI_LANGUAGE_OOP ||
          q.module === OopModule.WINDOWS_SE_APPS
      );
      duration = 8 * 60;
    } else {
      pool = [...OOP_QUIZ_BANK];
      duration = 20 * 60;
    }

    setMode(selectedMode);
    setQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setShowHint(false);
    setSecondsLeft(duration);
    setElapsedSeconds(0);
    setPhase('active');
  };

  useEffect(() => {
    if (autoStartMode === 'cat_sprint') {
      startSession('cat_sprint');
      onClearAutoStart();
    }
  }, [autoStartMode, onClearAutoStart]);

  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const finishQuiz = () => {
    const breakdown = emptyBreakdown();
    const missedTopics: OopMissedTopic[] = [];
    const correctQuestionIds: string[] = [];
    let score = 0;

    for (const q of questions) {
      breakdown[q.module].total += 1;
      const picked = answers[q.id];
      if (picked === q.correctIndex) {
        score += 1;
        breakdown[q.module].correct += 1;
        correctQuestionIds.push(q.id);
      } else {
        missedTopics.push({ questionId: q.id, topic: q.topic, module: q.module });
      }
    }

    onSaveAttempt({
      id: `oop-quiz-${Date.now()}`,
      mode,
      timestamp: Date.now(),
      score,
      total: questions.length,
      durationSeconds: elapsedSeconds,
      moduleBreakdown: breakdown,
      missedTopics,
      correctQuestionIds,
    });
    setPhase('results');
  };

  if (phase === 'lobby') {
    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50">
            COE 363 Timed Assessment &amp; Module Drills
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Practice OOP fundamentals, vtable polymorphism, C++/Java/Object Pascal semantics, and
            Windows event-driven software engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: 'cat_sprint' as const,
              title: 'CAT High-Yield Sprint',
              desc: `${OOP_QUIZ_BANK.filter((q) => q.catHighYield).length} high-yield questions · 12 min`,
              primary: true,
            },
            {
              id: 'core_oop_drill' as const,
              title: 'Core OOP & Polymorphism',
              desc: 'Abstraction, encapsulation, inheritance & vtables · 10 min',
              primary: false,
            },
            {
              id: 'langs_windows_drill' as const,
              title: 'Languages, Windows & SE',
              desc: 'C++/Java/Object Pascal, WndProc, UML & SOLID · 8 min',
              primary: false,
            },
            {
              id: 'full_exam' as const,
              title: 'Full COE 363 Mock Exam',
              desc: `All ${OOP_QUIZ_BANK.length} questions across 5 modules · 20 min`,
              primary: false,
            },
          ].map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{card.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => startSession(card.id)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold ${
                  card.primary
                    ? 'bg-cyan-600 text-white hover:bg-cyan-700'
                    : 'border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Launch Quiz
              </button>
            </div>
          ))}
        </div>

        {attempts.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-950 dark:text-slate-50">Recent Quiz Attempts</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {attempts.slice(0, 6).map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{a.mode.replace(/_/g, ' ')}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%) ·{' '}
                    {formatClock(a.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'active') {
    const q = questions[currentIdx];
    const picked = answers[q.id];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Question {currentIdx + 1} of {questions.length} · {OOP_MODULE_META[q.module].shortLabel}
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              <Clock className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <span>{formatClock(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={finishQuiz}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
            >
              Submit Assessment
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50 leading-relaxed">{q.question}</h2>
              <button
                type="button"
                onClick={() => setFlagged((f) => ({ ...f, [q.id]: !f[q.id] }))}
                className={`cursor-pointer rounded border p-1.5 ${
                  flagged[q.id]
                    ? 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                aria-label="Flag question"
              >
                <Flag className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const selected = picked === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                    className={`cursor-pointer w-full rounded-lg border px-4 py-3 text-left text-xs font-medium transition-colors ${
                      selected
                        ? 'border-cyan-600 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-950 dark:text-cyan-100 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="font-mono font-bold mr-2">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="cursor-pointer text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:underline"
              >
                {showHint ? 'Hide Concept Hint' : 'Show Concept Hint'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => {
                    setCurrentIdx((i) => Math.max(0, i - 1));
                    setShowHint(false);
                  }}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= questions.length - 1}
                  onClick={() => {
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                    setShowHint(false);
                  }}
                  className="cursor-pointer rounded-md bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            {showHint && (
              <div className="rounded-lg border border-cyan-200 dark:border-cyan-800/70 bg-cyan-50/50 dark:bg-cyan-950/30 px-3.5 py-2 font-mono text-xs text-cyan-950 dark:text-cyan-100">
                {q.formulaHint}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Question Navigator</div>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((item, idx) => {
                const answered = answers[item.id] !== undefined;
                const isCur = idx === currentIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowHint(false);
                    }}
                    className={`cursor-pointer rounded border py-1.5 font-mono text-xs font-bold ${
                      isCur
                        ? 'border-cyan-600 bg-cyan-600 text-white'
                        : answered
                          ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const latest = attempts[0];
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Assessment Complete</div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 font-mono tabular-nums">
            Score: {score} / {questions.length} ({pct}%)
          </h1>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Elapsed: {formatClock(latest?.durationSeconds ?? elapsedSeconds)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPhase('lobby')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Back to Quiz Lobby</span>
        </button>
      </div>

      {latest && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {MODULE_ORDER.map((m) => {
            const stat = latest.moduleBreakdown[m];
            return (
              <div key={m} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs">
                <div className="font-semibold text-slate-600 dark:text-slate-400">{OOP_MODULE_META[m].shortLabel}</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 mt-1 tabular-nums">
                  {stat.correct}/{stat.total}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const ok = picked === q.correctIndex;
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                {ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="font-bold text-slate-950 dark:text-slate-50">
                  {idx + 1}. {q.question}
                </div>
              </div>
              <div className="text-slate-700 dark:text-slate-300">
                Your answer:{' '}
                <span className="font-semibold">
                  {picked !== undefined ? q.options[picked] : 'Unanswered'}
                </span>{' '}
                · Correct answer:{' '}
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  {q.options[q.correctIndex]}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">{q.explanation}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
