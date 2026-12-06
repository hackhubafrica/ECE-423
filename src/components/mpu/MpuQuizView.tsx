import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { MPU_QUIZ_BANK } from '../../data/mpuPracticeData';
import { MPU_MODULE_META, MPU_MODULES_BY_COURSE } from '../../data/mpuSyllabusData';
import {
  MpuCourseCode,
  MpuMissedTopic,
  MpuModule,
  MpuQuizAttempt,
  MpuQuizQuestion,
} from '../../types/microprocessor';

interface MpuQuizViewProps {
  course: MpuCourseCode;
  autoStartMode?: 'cat_sprint' | null;
  onClearAutoStart: () => void;
  attempts: MpuQuizAttempt[];
  onSaveAttempt: (attempt: MpuQuizAttempt) => void;
}

type QuizPhase = 'lobby' | 'active' | 'results';
type QuizMode = 'cat_sprint' | 'module_drill_a' | 'module_drill_b' | 'full_exam';

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MpuQuizView: React.FC<MpuQuizViewProps> = ({
  course,
  autoStartMode,
  onClearAutoStart,
  attempts,
  onSaveAttempt,
}) => {
  const is382 = course === 'ece382';
  const accentBtn = is382
    ? 'bg-indigo-700 hover:bg-indigo-800 text-white'
    : 'bg-amber-700 hover:bg-amber-800 text-white';
  const accentText = is382 ? 'text-indigo-700 dark:text-indigo-300' : 'text-amber-700 dark:text-amber-300';

  const courseBank = MPU_QUIZ_BANK.filter((q) => q.course === course);
  const courseModules = MPU_MODULES_BY_COURSE[course];

  const [phase, setPhase] = useState<QuizPhase>('lobby');
  const [mode, setMode] = useState<QuizMode>('cat_sprint');
  const [questions, setQuestions] = useState<MpuQuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const startSession = (selectedMode: QuizMode) => {
    let pool: MpuQuizQuestion[] = [];
    let duration = 12 * 60;

    if (selectedMode === 'cat_sprint') {
      pool = courseBank.filter((q) => q.catHighYield);
      duration = 12 * 60;
    } else if (selectedMode === 'module_drill_a') {
      pool = courseBank.filter(
        (q) => q.module === courseModules[0] || q.module === courseModules[1]
      );
      duration = 10 * 60;
    } else if (selectedMode === 'module_drill_b') {
      pool = courseBank.filter(
        (q) => q.module === courseModules[2] || q.module === courseModules[3]
      );
      duration = 10 * 60;
    } else {
      pool = [...courseBank];
      duration = 20 * 60;
    }

    if (pool.length === 0) pool = [...courseBank];

    setMode(selectedMode);
    setQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(duration);
    setElapsedSeconds(0);
    setPhase('active');
  };

  useEffect(() => {
    if (autoStartMode === 'cat_sprint') {
      startSession('cat_sprint');
      onClearAutoStart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartMode]);

  const finishQuiz = () => {
    const breakdown: Record<string, { correct: number; total: number }> = {};
    courseModules.forEach((m) => {
      breakdown[m] = { correct: 0, total: 0 };
    });

    const missedTopics: MpuMissedTopic[] = [];
    const correctIds: string[] = [];
    let score = 0;

    questions.forEach((q) => {
      if (!breakdown[q.module]) breakdown[q.module] = { correct: 0, total: 0 };
      breakdown[q.module].total += 1;
      if (answers[q.id] === q.correctIndex) {
        score += 1;
        breakdown[q.module].correct += 1;
        correctIds.push(q.id);
      } else {
        missedTopics.push({ questionId: q.id, topic: q.topic, module: q.module });
      }
    });

    onSaveAttempt({
      id: `${course}_quiz_${Date.now()}`,
      mode,
      timestamp: Date.now(),
      score,
      total: questions.length,
      durationSeconds: elapsedSeconds,
      moduleBreakdown: breakdown,
      missedTopics,
      correctQuestionIds: correctIds,
    });
    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'active') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          finishQuiz();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, questions, answers]);

  if (phase === 'lobby') {
    const catCount = courseBank.filter((q) => q.catHighYield).length;
    const cards = [
      {
        id: 'cat_sprint' as const,
        title: `${is382 ? 'High-Yield Sprint' : 'CAT II & Exam High-Yield Sprint'} (${catCount} Qs · 12 min)`,
        desc: is382
          ? 'Focused Z80 bus, flags, stack (LD SP, 219AH), 1s timing, and 2732/6116 decoding drill.'
          : 'Core CAT II & Past Exam drill: 74LS138 (84H–87H), MREQ̅ vs IORQ̅, IM 0/1/2, RST 30H (F7H), and NAND debouncing.',
        cta: 'Start High-Yield Sprint',
      },
      {
        id: 'module_drill_a' as const,
        title: is382
          ? 'CPU Buses, Word Flow & Z80 ISA Drill (10 min)'
          : 'Address Decoding & Interrupts Drill (10 min)',
        desc: is382
          ? 'Test buses, M1 fetch/refresh, 16-bit flag traps, and stack pointer behavior.'
          : 'Drill 2732 EPROM, 74LS138 enable polarity, NMI vs INT, and RST 30H vector hardware.',
        cta: 'Start Part A Drill',
      },
      {
        id: 'module_drill_b' as const,
        title: is382
          ? 'Machine Timing, Memory & DMA Drill (10 min)'
          : 'Z80 PIO, 8255/8253 & ADC/Stepper Drill (10 min)',
        desc: is382
          ? 'Drill T-state timing calculations, memory line sizing, and BUSRQ̅/BUSAK̅ arbitration.'
          : 'Drill Z80 PIO Modes 0–3, 8255 control words (90H), 8253 counts, and ADC quantization.',
        cta: 'Start Part B Drill',
      },
      {
        id: 'full_exam' as const,
        title: `Full ${is382 ? 'ECE 382' : 'ECE 481'} Mock Assessment (${courseBank.length} Qs · 20 min)`,
        desc: 'Complete timed test across all 4 modules with automatic Weak Topics remediation sync.',
        cta: 'Start Full Assessment',
      },
    ];

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50">
            {is382
              ? 'ECE 382 Timed Quiz & Assembly Drills'
              : 'ECE 481 Timed Quiz & CAT II / Exam Drills'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Practice exam calculations and hardware logic under real time pressure. Missed items sync directly into your Weak Topics sidebar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cards.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{card.title}</h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => startSession(card.id)}
                className={`cursor-pointer w-fit rounded-lg px-4 py-2 text-xs font-semibold ${accentBtn}`}
              >
                {card.cta}
              </button>
            </div>
          ))}
        </div>

        {attempts.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="text-sm font-bold text-slate-950 dark:text-slate-50">Recent Quiz Attempts</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {attempts.slice(0, 5).map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {a.mode.replace(/_/g, ' ').toUpperCase()}
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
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
    const selected = answers[q.id];

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 text-xs">
          <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            Question {currentIdx + 1} / {questions.length} · {MPU_MODULE_META[q.module].shortTitle}
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 font-mono font-bold ${accentText}`}>
              <Clock className="h-3.5 w-3.5" />
              {formatClock(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className={`cursor-pointer rounded p-1 ${
                flagged[q.id] ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-1">
            <div className={`text-xs font-semibold ${accentText}`}>{q.topic}</div>
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{q.question}</h2>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                className={`cursor-pointer w-full rounded-lg border px-4 py-3 text-left text-xs font-medium transition-colors ${
                  selected === idx
                    ? is382
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 font-semibold'
                      : 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="font-mono font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3.5 py-2 text-[11px] text-slate-600 dark:text-slate-400">
            <strong>Hint:</strong> {q.formulaHint}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40"
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i + 1)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold ${accentBtn}`}
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={finishQuiz}
                className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
              >
                Submit &amp; Grade Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Results phase
  const latest = attempts[0];
  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className={`text-xs font-semibold ${accentText}`}>Assessment Complete</div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 font-mono tabular-nums">
            {score} / {questions.length} ({pct}%)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Duration: {formatClock(elapsedSeconds)} · Missed items automatically synced to Weak Topics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPhase('lobby')}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${accentBtn}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Back to Quiz Lobby</span>
        </button>
      </div>

      {latest && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {courseModules.map((m: MpuModule) => {
            const b = latest.moduleBreakdown[m];
            return (
              <div key={m} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {MPU_MODULE_META[m].shortTitle}
                </div>
                <div className="font-mono font-bold text-slate-950 dark:text-slate-50 mt-0.5 tabular-nums">
                  {b && b.total > 0 ? `${b.correct}/${b.total}` : '—'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const userAns = answers[q.id];
          const ok = userAns === q.correctIndex;
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="font-bold text-slate-950 dark:text-slate-50">
                  {idx + 1}. {q.question}
                </div>
                {ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
              </div>
              <div className="text-slate-700 dark:text-slate-300">
                <strong>Correct Answer:</strong> {q.options[q.correctIndex]}
              </div>
              {!ok && (
                <div className="text-amber-800 dark:text-amber-300">
                  <strong>Your Answer:</strong>{' '}
                  {userAns !== undefined ? q.options[userAns] : 'Unanswered'}
                </div>
              )}
              <div className="rounded bg-slate-50 dark:bg-slate-800/60 p-2.5 text-slate-600 dark:text-slate-400">{q.explanation}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
