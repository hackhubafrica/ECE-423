import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  History,
  PenTool,
  Sliders,
} from 'lucide-react';
import { OOP_MODULE_META } from '../../data/coe363SyllabusData';
import {
  OOP_ESSAY_PROMPTS,
  OOP_MILESTONES,
  OOP_PRINCIPLES,
} from '../../data/coe363TheoryData';
import { OopFailedAttempt, OopLabType, OopModule } from '../../types/coe363';

interface OopTheoryViewProps {
  initialSubTab?: 'principles' | 'timeline' | 'essays';
  masteredEssays: string[];
  onToggleMasteredEssay: (essayId: string) => void;
  onRecordEssayFailure: (
    failure: Omit<OopFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  onOpenLab: (lab: OopLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
}

export const OopTheoryView: React.FC<OopTheoryViewProps> = ({
  initialSubTab = 'principles',
  masteredEssays,
  onToggleMasteredEssay,
  onRecordEssayFailure,
  onOpenLab,
  onOpenCalculator,
}) => {
  const [subTab, setSubTab] = useState<'principles' | 'timeline' | 'essays'>(initialSubTab);
  const [modFilter, setModFilter] = useState<'all' | OopModule>('all');
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [flaggedEssays, setFlaggedEssays] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const filteredPrinciples =
    modFilter === 'all'
      ? OOP_PRINCIPLES
      : OOP_PRINCIPLES.filter((p) => p.module === modFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            COE 363 Theory, Multi-Language OOP &amp; Software Pioneers
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Master abstraction, modularity, message-passing encapsulation, vtable polymorphism across
            C++, Java, and Object Pascal, and event-driven Windows software engineering.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
          {[
            { id: 'principles', label: 'Core Principles', icon: BookOpen },
            { id: 'timeline', label: 'OOP Pioneers', icon: History },
            {
              id: 'essays',
              label: `Written Essays (${masteredEssays.length}/${OOP_ESSAY_PROMPTS.length})`,
              icon: PenTool,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as 'principles' | 'timeline' | 'essays')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'principles' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setModFilter('all')}
              className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold ${
                modFilter === 'all'
                  ? 'border-cyan-600 bg-cyan-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              All Modules
            </button>
            {Object.values(OopModule).map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModFilter(mod)}
                className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold ${
                  modFilter === mod
                    ? 'border-cyan-600 bg-cyan-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                {OOP_MODULE_META[mod].shortLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredPrinciples.map((pr) => (
              <article
                key={pr.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {OOP_MODULE_META[pr.module].label} · {pr.pioneerHighlight}
                </div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{pr.title}</h2>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{pr.plainEnglishIntuition}</p>

                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">Mechanism: </span>
                    <span className="text-slate-700 dark:text-slate-300">{pr.mechanism}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-cyan-800 dark:text-cyan-300">C++ / Java / Object Pascal: </span>
                    <span className="text-slate-700 dark:text-slate-300">{pr.languageNote}</span>
                  </div>
                  <div className="rounded border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 px-2.5 py-1.5 text-amber-950 dark:text-amber-100">
                    <span className="font-semibold">Common Trap: </span>
                    {pr.commonMisconception}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {pr.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(pr.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Open Interactive Lab</span>
                    </button>
                  )}
                  {pr.recommendedCalc && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(pr.recommendedCalc)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      <span>Open Evaluator</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'timeline' && (
        <div className="space-y-4">
          {OOP_MILESTONES.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-bold text-cyan-700 dark:text-cyan-300">{m.year}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{m.era}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{m.affiliation}</span>
                </div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  {m.pioneer} — {m.breakthrough}
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{m.storyAndContext}</p>
                <div className="text-xs text-slate-800 dark:text-slate-200 pt-1">
                  <span className="font-semibold">COE 363 Relevance: </span>
                  {m.coe363Connection}
                </div>
              </div>

              {m.recommendedLab && (
                <button
                  type="button"
                  onClick={() => onOpenLab(m.recommendedLab!)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 whitespace-nowrap"
                >
                  <span>Explore in Lab</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'essays' && (
        <div className="space-y-4">
          {OOP_ESSAY_PROMPTS.map((essay) => {
            const mastered = masteredEssays.includes(essay.id);
            const revealed = Boolean(revealedEssays[essay.id]);
            return (
              <article
                key={essay.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {OOP_MODULE_META[essay.module].label} · {essay.catRelevance} · {essay.marksGuide}
                    </div>
                    <h2 className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">{essay.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMasteredEssay(essay.id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                      mastered
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {mastered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    )}
                    <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{essay.question}</p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedEssays((prev) => ({ ...prev, [essay.id]: !prev[essay.id] }))
                    }
                    className="cursor-pointer rounded-md bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
                  >
                    {revealed ? 'Hide Model Answer' : 'Reveal Key Points & Model Answer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlaggedEssays((prev) => ({ ...prev, [essay.id]: true }));
                      onRecordEssayFailure({
                        id: essay.id,
                        title: essay.title,
                        module: essay.module,
                        source: 'essay',
                        recommendedLab: essay.recommendedLab,
                        lastReason: 'Flagged for written OOP essay review',
                      });
                    }}
                    className="cursor-pointer rounded-md border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                  >
                    {flaggedEssays[essay.id] ? 'Flagged to Weak Topics' : 'Flag for Review'}
                  </button>
                </div>

                {revealed && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5 text-xs">
                    <div className="font-bold text-slate-900 dark:text-slate-100">Marking Rubric Points:</div>
                    <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                      {essay.keyPoints.map((kp) => (
                        <li key={kp}>{kp}</li>
                      ))}
                    </ul>
                    <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5">
                      <span className="font-bold text-slate-900 dark:text-slate-100">Model Answer: </span>
                      <span className="text-slate-700 dark:text-slate-300 leading-relaxed">{essay.modelAnswer}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
