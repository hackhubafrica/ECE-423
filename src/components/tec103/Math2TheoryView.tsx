import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Circle,
  Compass,
  History,
  PenTool,
  Sliders,
} from 'lucide-react';
import { MATH2_MODULE_META, TEC103_PREREQUISITES } from '../../data/tec103SyllabusData';
import {
  MATH2_ESSAY_PROMPTS,
  MATH2_MILESTONES,
  MATH2_PRINCIPLES,
} from '../../data/tec103TheoryData';
import { Math2FailedAttempt, Math2LabType, Math2Module } from '../../types/tec103';

interface Math2TheoryViewProps {
  initialSubTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays';
  masteredEssays: string[];
  onToggleMasteredEssay: (essayId: string) => void;
  onRecordEssayFailure: (
    failure: Omit<Math2FailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  onOpenLab: (lab: Math2LabType) => void;
  onOpenCalculator: (calcId?: string) => void;
}

export const Math2TheoryView: React.FC<Math2TheoryViewProps> = ({
  initialSubTab = 'principles',
  masteredEssays,
  onToggleMasteredEssay,
  onRecordEssayFailure,
  onOpenLab,
  onOpenCalculator,
}) => {
  const [subTab, setSubTab] = useState<'principles' | 'prerequisites' | 'timeline' | 'essays'>(
    initialSubTab
  );
  const [modFilter, setModFilter] = useState<'all' | Math2Module>('all');
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [flaggedEssays, setFlaggedEssays] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const filteredPrinciples =
    modFilter === 'all'
      ? MATH2_PRINCIPLES
      : MATH2_PRINCIPLES.filter((p) => p.module === modFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            TEC 103 Mathematical Theory, Proofs &amp; Historical Lineage
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Build analytical depth across Euler&apos;s identity and complex logarithms, polar area
            integrals, resonant and Euler–Cauchy ODEs, series convergence, Leibnitz&apos;s rule,
            and L&apos;Hôpital limits.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 self-start">
          {(
            [
              { id: 'principles', label: 'Core Principles', icon: BookOpen },
              {
                id: 'prerequisites',
                label: `Prerequisites (${TEC103_PREREQUISITES.length})`,
                icon: Compass,
              },
              { id: 'timeline', label: 'Math Pioneers', icon: History },
              { id: 'essays', label: `Proofs (${MATH2_ESSAY_PROMPTS.length})`, icon: PenTool },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-orange-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white'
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModFilter('all')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold ${
                modFilter === 'all'
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              All Topics ({MATH2_PRINCIPLES.length})
            </button>
            {(Object.keys(MATH2_MODULE_META) as Math2Module[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModFilter(m)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold ${
                  modFilter === m
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {MATH2_MODULE_META[m].shortLabel}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredPrinciples.map((p) => (
              <article
                key={p.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                      {MATH2_MODULE_META[p.module].label}
                    </div>
                    <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-0.5">{p.title}</h2>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{p.pioneerHighlight}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100">Plain-English Intuition</div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{p.plainEnglishIntuition}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100">Analytic Mechanism</div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{p.analyticMechanism}</p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-1.5">
                    <div className="font-bold text-emerald-950 dark:text-emerald-100">Why It Matters in Engineering</div>
                    <p className="text-emerald-900 dark:text-emerald-200 leading-relaxed">{p.whyItMatters}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-1.5">
                    <div className="font-bold text-amber-950 dark:text-amber-100">Common Exam Misconception</div>
                    <p className="text-amber-900 dark:text-amber-200 leading-relaxed">{p.commonMisconception}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  {p.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(p.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
                    >
                      <Sliders className="h-3.5 w-3.5 text-orange-700 dark:text-orange-300" />
                      <span>Explore in Lab</span>
                    </button>
                  )}
                  {p.recommendedCalc && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(p.recommendedCalc!)}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
                    >
                      <Calculator className="h-3.5 w-3.5 text-orange-700 dark:text-orange-300" />
                      <span>Open Step-by-Step Solver</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'prerequisites' && (
        <div className="space-y-4">
          {TEC103_PREREQUISITES.map((pre) => (
            <article
              key={pre.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-orange-700 dark:text-orange-300">
                  {pre.stageNumber} · {pre.priorCourses}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Unlocks: {MATH2_MODULE_META[pre.unlocksModule].shortLabel}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{pre.title}</h2>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{pre.summary}</p>
            </article>
          ))}
        </div>
      )}

      {subTab === 'timeline' && (
        <div className="space-y-4">
          {MATH2_MILESTONES.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-orange-700 dark:text-orange-300">
                  {m.year} · {m.pioneer}
                </span>
                <span className="text-slate-500 dark:text-slate-400">{m.affiliation}</span>
              </div>
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">{m.breakthrough}</h2>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{m.storyAndContext}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-slate-600 dark:text-slate-400">TEC 103 Link: {m.tec103Connection}</span>
                {m.recommendedLab && (
                  <button
                    type="button"
                    onClick={() => onOpenLab(m.recommendedLab!)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-300 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Open Linked Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {subTab === 'essays' && (
        <div className="space-y-5">
          {MATH2_ESSAY_PROMPTS.map((essay) => {
            const isMastered = masteredEssays.includes(essay.id);
            const isRevealed = Boolean(revealedEssays[essay.id]);
            const isFlagged = Boolean(flaggedEssays[essay.id]);
            return (
              <article
                key={essay.id}
                className={`rounded-xl border p-6 space-y-4 ${
                  isMastered
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                      {MATH2_MODULE_META[essay.module].shortLabel} · {essay.marksGuide} · {essay.catRelevance}
                    </div>
                    <h2 className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">{essay.title}</h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleMasteredEssay(essay.id)}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300" />
                      )}
                      <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFlaggedEssays((prev) => ({ ...prev, [essay.id]: true }));
                        onRecordEssayFailure({
                          id: `essay:${essay.id}`,
                          title: essay.title,
                          module: essay.module,
                          source: 'essay',
                          recommendedLab: essay.recommendedLab,
                          lastReason: 'Flagged derivation/proof for deeper review.',
                        });
                      }}
                      className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        isFlagged
                          ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {isFlagged ? 'Flagged' : 'Need Review'}
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 text-sm text-slate-900 dark:text-slate-100">
                  {essay.question}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRevealedEssays((prev) => ({ ...prev, [essay.id]: !prev[essay.id] }))
                  }
                  className="cursor-pointer rounded-lg border border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-orange-800 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/40"
                >
                  {isRevealed ? 'Hide Marking Key' : 'Reveal Marking Scheme & Model Proof'}
                </button>

                {isRevealed && (
                  <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                    <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-5">
                      {essay.keyPoints.map((kp, idx) => (
                        <li key={idx}>{kp}</li>
                      ))}
                    </ul>
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5 text-emerald-950 dark:text-emerald-100 leading-relaxed">
                      <span className="font-bold">Model Proof: </span>
                      {essay.modelAnswer}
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
