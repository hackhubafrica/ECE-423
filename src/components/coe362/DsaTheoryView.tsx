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
import { DSA_MODULE_META } from '../../data/coe362SyllabusData';
import {
  DSA_ESSAY_PROMPTS,
  DSA_MILESTONES,
  DSA_PRINCIPLES,
} from '../../data/coe362TheoryData';
import { DsaFailedAttempt, DsaLabType, DsaModule } from '../../types/coe362';

interface DsaTheoryViewProps {
  initialSubTab?: 'principles' | 'timeline' | 'essays';
  masteredEssays: string[];
  onToggleMasteredEssay: (essayId: string) => void;
  onRecordEssayFailure: (
    failure: Omit<DsaFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  onOpenLab: (lab: DsaLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
}

export const DsaTheoryView: React.FC<DsaTheoryViewProps> = ({
  initialSubTab = 'principles',
  masteredEssays,
  onToggleMasteredEssay,
  onRecordEssayFailure,
  onOpenLab,
  onOpenCalculator,
}) => {
  const [subTab, setSubTab] = useState<'principles' | 'timeline' | 'essays'>(initialSubTab);
  const [modFilter, setModFilter] = useState<'all' | DsaModule>('all');
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [flaggedEssays, setFlaggedEssays] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const filteredPrinciples =
    modFilter === 'all'
      ? DSA_PRINCIPLES
      : DSA_PRINCIPLES.filter((p) => p.module === modFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 text-balance">
            COE 362 Theory, Java/C++ Semantics &amp; Algorithm Pioneers
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Build deep intuition across data abstraction, multi-linked chains, graph traversals,
            dynamic memory fit strategies, and disk file organizations.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 shrink-0">
          {[
            { id: 'principles', label: 'Core Principles', icon: BookOpen },
            { id: 'timeline', label: 'DSA Pioneers', icon: History },
            {
              id: 'essays',
              label: `Written Essays (${masteredEssays.length}/${DSA_ESSAY_PROMPTS.length})`,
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
                  active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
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
                  ? 'border-violet-600 bg-violet-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Modules
            </button>
            {Object.values(DsaModule).map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModFilter(mod)}
                className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold ${
                  modFilter === mod
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {DSA_MODULE_META[mod].shortLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredPrinciples.map((pr) => (
              <article
                key={pr.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="text-xs text-slate-500">
                  {DSA_MODULE_META[pr.module].label} · {pr.pioneerHighlight}
                </div>
                <h2 className="text-base font-bold text-slate-950">{pr.title}</h2>
                <p className="text-xs leading-relaxed text-slate-700">{pr.plainEnglishIntuition}</p>

                <div className="space-y-2 border-t border-slate-100 pt-2.5 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">Mechanism: </span>
                    <span className="text-slate-700">{pr.mechanism}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-indigo-800">Java vs. C++: </span>
                    <span className="text-slate-700">{pr.javaCppNote}</span>
                  </div>
                  <div className="rounded border border-amber-200 bg-amber-50/50 px-2.5 py-1.5 text-amber-950">
                    <span className="font-semibold">Common Trap: </span>
                    {pr.commonMisconception}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {pr.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(pr.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Open Interactive Lab</span>
                    </button>
                  )}
                  {pr.recommendedCalc && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(pr.recommendedCalc)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      <span>Open Solver</span>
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
          {DSA_MILESTONES.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-xs text-slate-500">
                  <span className="font-mono font-bold text-violet-700">{m.year}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{m.era}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{m.affiliation}</span>
                </div>
                <h2 className="text-base font-bold text-slate-950">
                  {m.pioneer} — {m.breakthrough}
                </h2>
                <p className="text-xs text-slate-700 leading-relaxed">{m.storyAndContext}</p>
                <div className="text-xs text-slate-800 pt-1">
                  <span className="font-semibold">COE 362 Relevance: </span>
                  {m.coe362Connection}
                </div>
              </div>

              {m.recommendedLab && (
                <button
                  type="button"
                  onClick={() => onOpenLab(m.recommendedLab!)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 shrink-0 whitespace-nowrap"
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
          {DSA_ESSAY_PROMPTS.map((essay) => {
            const mastered = masteredEssays.includes(essay.id);
            const revealed = Boolean(revealedEssays[essay.id]);
            return (
              <article
                key={essay.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      {DSA_MODULE_META[essay.module].label} · {essay.catRelevance} · {essay.marksGuide}
                    </div>
                    <h2 className="text-base font-bold text-slate-950 mt-0.5">{essay.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMasteredEssay(essay.id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                      mastered
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {mastered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">{essay.question}</p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedEssays((prev) => ({ ...prev, [essay.id]: !prev[essay.id] }))
                    }
                    className="cursor-pointer rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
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
                        lastReason: 'Needs stronger written explanation',
                      });
                    }}
                    className="cursor-pointer rounded-md border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    {flaggedEssays[essay.id] ? 'Flagged to Weak Topics' : 'Flag for Review'}
                  </button>
                </div>

                {revealed && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs">
                    <div className="font-bold text-slate-900">Marking Rubric Points:</div>
                    <ul className="list-disc pl-5 space-y-1 text-slate-700">
                      {essay.keyPoints.map((kp) => (
                        <li key={kp}>{kp}</li>
                      ))}
                    </ul>
                    <div className="border-t border-slate-200 pt-2.5">
                      <span className="font-bold text-slate-900">Model Answer: </span>
                      <span className="text-slate-700 leading-relaxed">{essay.modelAnswer}</span>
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
