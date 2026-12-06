import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Flag, RotateCcw, XCircle } from 'lucide-react';
import { EM_QUIZ_BANK } from '../../data/ece341PracticeData';
import { EM_MODULE_META } from '../../data/ece341SyllabusData';
import {
  EmMissedTopic,
  EmModule,
  EmQuizAttempt,
  EmQuizQuestion,
} from '../../types/ece341';

interface EmQuizViewProps {
  autoStartMode?: 'cat_sprint' | null;
  onClearAutoStart: () => void;
  attempts: EmQuizAttempt[];
  onSaveAttempt: (attempt: EmQuizAttempt) => void;
}

type QuizPhase = 'lobby' | 'active' | 'results';
type QuizMode = 'cat_sprint' | 'maxwell_media_drill' | 'plasma_optics_drill' | 'full_exam';

const MODULE_ORDER: EmModule[] = [
  EmModule.MAXWELL_POTENTIALS,
  EmModule.FREE_SPACE_DIELECTRICS,
  EmModule.CONDUCTORS_SKIN_DEPTH,
  EmModule.PLASMA_FERRITES,
  EmModule.REFLECTION_POLARIZATION,
];

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function emptyBreakdown(): Record<EmModule, { correct: number; total: number }> {
  return {
    [EmModule.MAXWELL_POTENTIALS]: { correct: 0, total: 0 },
    [EmModule.FREE_SPACE_DIELECTRICS]: { correct: 0, total: 0 },
    [EmModule.CONDUCTORS_SKIN_DEPTH]: { correct: 0, total: 0 },
    [EmModule.PLASMA_FERRITES]: { correct: 0, total: 0 },
    [EmModule.REFLECTION_POLARIZATION]: { correct: 0, total: 0 },
  };
}

export const EmQuizView: React.FC<EmQuizViewProps> = ({
  autoStartMode,
  onClearAutoStart,
  attempts,
  onSaveAttempt,
}) => {
  const [phase, setPhase] = useState<QuizPhase>('lobby');
  const [mode, setMode] = useState<QuizMode>('cat_sprint');
  const [questions, setQuestions] = useState<EmQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(12 * 60);
  const [durationUsed, setDurationUsed] = useState(0);
  const [lastAttempt, setLastAttempt] = useState<EmQuizAttempt | null>(null);

  const startQuiz = (selectedMode: QuizMode) => {
    let pool: EmQuizQuestion[] = [];
    let seconds = 12 * 60;

    if (selectedMode === 'cat_sprint') {
      pool = [...EM_QUIZ_BANK].filter((q) => q.catHighYield).slice(0, 8);
      seconds = 10 * 60;
    } else if (selectedMode === 'maxwell_media_drill') {
      pool = EM_QUIZ_BANK.filter(
        (q) =>
          q.module === EmModule.MAXWELL_POTENTIALS ||
          q.module === EmModule.FREE_SPACE_DIELECTRICS ||
          q.module === EmModule.CONDUCTORS_SKIN_DEPTH
      );
      seconds = 12 * 60;
    } else if (selectedMode === 'plasma_optics_drill') {
      pool = EM_QUIZ_BANK.filter(
        (q) =>
          q.module === EmModule.PLASMA_FERRITES ||
          q.module === EmModule.REFLECTION_POLARIZATION
      );
      seconds = 12 * 60;
    } else {
      pool = [...EM_QUIZ_BANK];
      seconds = 20 * 60;
    }

    setMode(selectedMode);
    setQuestions(pool);
    setAnswers({});
    setFlagged({});
    setCurrentIndex(0);
    setSecondsLeft(seconds);
    setDurationUsed(seconds);
    setPhase('active');
  };

  useEffect(() => {
    if (autoStartMode === 'cat_sprint') {
      startQuiz('cat_sprint');
      onClearAutoStart();
    }
  }, [autoStartMode, onClearAutoStart]);

  const finishQuiz = () => {
    const breakdown = emptyBreakdown();
    const missedTopics: EmMissedTopic[] = [];
    const correctIds: string[] = [];
    let score = 0;

    questions.forEach((q) => {
      breakdown[q.module].total += 1;
      if (answers[q.id] === q.correctIndex) {
        score += 1;
        breakdown[q.module].correct += 1;
        correctIds.push(q.id);
      } else {
        missedTopics.push({ questionId: q.id, topic: q.topic, module: q.module });
      }
    });

    const elapsed = Math.max(1, durationUsed - secondsLeft);
    const attempt: EmQuizAttempt = {
      id: `em-quiz-${Date.now()}`,
      mode,
      timestamp: Date.now(),
      score,
      total: questions.length,
      durationSeconds: elapsed,
      moduleBreakdown: breakdown,
      missedTopics,
      correctQuestionIds: correctIds,
    };

    setLastAttempt(attempt);
    onSaveAttempt(attempt);
    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'active' && secondsLeft === 0 && questions.length > 0) {
      finishQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  if (phase === 'lobby') {
    return (
      <div className="space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            ECE 341 Timed Electromagnetic Waves Quiz &amp; CAT Simulator
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Test speed and derivation accuracy across Maxwell’s equations, skin depth, ionized
            plasma cutoff, ferrite tensors, Snell/Fresnel equations, and Brewster angle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">10 min · 8 High-Yield Questions</div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-1">CAT Sprint</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Timed sprint focused on core exam derivations and numerical wave parameters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startQuiz('cat_sprint')}
              className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 self-start"
            >
              Start CAT Sprint
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">12 min · Modules 1–3</div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-1">
                Maxwell, Dielectrics &amp; Skin Depth Drill
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Focuses on Lorenz gauge, retarded potentials, plane waves, and good conductors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startQuiz('maxwell_media_drill')}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 self-start"
            >
              Start Maxwell &amp; Conductors Drill
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">12 min · Modules 4–5</div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-1">
                Plasma, Ferrites &amp; Fresnel Optics Drill
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Targets ω_p cutoff, Polder permeability tensor [μ], Brewster angle, and polarization.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startQuiz('plasma_optics_drill')}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 self-start"
            >
              Start Plasma &amp; Optics Drill
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">20 min · All {EM_QUIZ_BANK.length} Questions</div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-1">Full ECE 341 Mock Exam</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Comprehensive assessment spanning every section of the ECE 341 syllabus.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startQuiz('full_exam')}
              className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 self-start"
            >
              Start Full Exam
            </button>
          </div>
        </div>

        {attempts.length > 0 && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">Recent Quiz Attempts</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {attempts.slice(0, 6).map((att) => (
                <div key={att.id} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                    {att.mode.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {att.score}/{att.total} ({Math.round((att.score / Math.max(1, att.total)) * 100)}%) ·{' '}
                    {formatClock(att.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (phase === 'active') {
    const q = questions[currentIndex];
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Question {currentIndex + 1} of {questions.length} · {EM_MODULE_META[q.module].shortLabel}
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              <Clock className="h-4 w-4 text-teal-700 dark:text-teal-300" />
              <span>{formatClock(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={finishQuiz}
              className="cursor-pointer rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Submit Quiz
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50 leading-relaxed">{q.question}</h2>
            <button
              type="button"
              onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className={`cursor-pointer inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold shrink-0 ${
                flagged[q.id]
                  ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{flagged[q.id] ? 'Flagged' : 'Flag'}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`cursor-pointer w-full rounded-lg border p-3.5 text-left text-sm transition-colors ${
                    selected
                      ? 'border-teal-700 bg-teal-50/70 dark:bg-teal-950/35 font-semibold text-slate-950 dark:text-slate-50'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="font-mono text-xs mr-2.5 text-slate-500 dark:text-slate-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40"
            >
              Next Question
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">ECE 341 Quiz Complete</div>
          <h2 className="text-2xl font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
            Score: {lastAttempt?.score ?? 0} / {lastAttempt?.total ?? 0} (
            {lastAttempt && lastAttempt.total > 0
              ? Math.round((lastAttempt.score / lastAttempt.total) * 100)
              : 0}
            %)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setPhase('lobby')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Back to Quiz Lobby</span>
        </button>
      </div>

      {lastAttempt && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {MODULE_ORDER.map((m) => {
            const b = lastAttempt.moduleBreakdown[m];
            return (
              <div key={m} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {EM_MODULE_META[m].shortLabel}
                </div>
                <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-1">
                  {b.correct} / {b.total}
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
            <div
              key={q.id}
              className={`rounded-xl border p-4 space-y-2 text-xs ${
                ok ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-slate-950 dark:text-slate-50">
                  {idx + 1}. {q.question}
                </div>
                {ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-700 dark:text-rose-300 shrink-0" />
                )}
              </div>
              <div>
                Your answer:{' '}
                <span className="font-semibold">
                  {picked !== undefined ? q.options[picked] : 'No answer'}
                </span>{' '}
                · Correct: <span className="font-semibold text-emerald-900 dark:text-emerald-200">{q.options[q.correctIndex]}</span>
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-400">Formula Hint: {q.formulaHint}</div>
              <p className="text-slate-700 dark:text-slate-300">{q.explanation}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
