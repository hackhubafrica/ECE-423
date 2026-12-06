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
import { ECE341_PREREQUISITES, EM_MODULE_META } from '../../data/ece341SyllabusData';
import {
  EM_ESSAY_PROMPTS,
  EM_MILESTONES,
  EM_PRINCIPLES,
} from '../../data/ece341TheoryData';
import { EmFailedAttempt, EmLabType, EmModule } from '../../types/ece341';

interface EmTheoryViewProps {
  initialSubTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays';
  masteredEssays: string[];
  onToggleMasteredEssay: (essayId: string) => void;
  onRecordEssayFailure: (
    failure: Omit<EmFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  onOpenLab: (lab: EmLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
}

export const EmTheoryView: React.FC<EmTheoryViewProps> = ({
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
  const [modFilter, setModFilter] = useState<'all' | EmModule>('all');
  const [revealedEssays, setRevealedEssays] = useState<Record<string, boolean>>({});
  const [flaggedEssays, setFlaggedEssays] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const filteredPrinciples =
    modFilter === 'all'
      ? EM_PRINCIPLES
      : EM_PRINCIPLES.filter((p) => p.module === modFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            ECE 341 Field Theory, Wave Derivations &amp; Pioneers
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Understand physical intuition behind Maxwell’s potentials, skin depth, plasma
            cutoffs, ferrite tensors, and Brewster angle extinction, then drill derivation essays.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 self-start">
          {(
            [
              { id: 'principles', label: 'Core Principles', icon: BookOpen },
              {
                id: 'prerequisites',
                label: `Prerequisites (${ECE341_PREREQUISITES.length})`,
                icon: Compass,
              },
              { id: 'timeline', label: 'EM Pioneers', icon: History },
              { id: 'essays', label: `Derivations (${EM_ESSAY_PROMPTS.length})`, icon: PenTool },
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
                  active ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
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
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setModFilter('all')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                modFilter === 'all'
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              All Modules ({EM_PRINCIPLES.length})
            </button>
            {(Object.keys(EM_MODULE_META) as EmModule[]).map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModFilter(mod)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  modFilter === mod
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                {EM_MODULE_META[mod].shortLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPrinciples.map((p) => (
              <article
                key={p.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-teal-700 dark:text-teal-300">
                      {EM_MODULE_META[p.module].shortLabel} · {p.pioneerHighlight}
                    </div>
                    <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">{p.title}</h2>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Physical Intuition</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{p.plainEnglishIntuition}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Mathematical Mechanism</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{p.physicalMechanism}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Engineering Relevance</div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.whyItMatters}</p>
                    </div>
                    <div className="rounded-lg bg-amber-50/60 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/70 p-3 space-y-1">
                      <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">Common Trap</div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{p.commonMisconception}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {p.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(p.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-300 whitespace-nowrap"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Open Wave Lab</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {p.recommendedCalc && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(p.recommendedCalc)}
                      className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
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

      {subTab === 'prerequisites' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2">
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">
              Sequential Course Foundation · Stages 1 to 5
            </div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              Mathematical &amp; Physical Prerequisites for Electromagnetic Waves
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
              Review the exact vector calculus identities, static field laws, complex phasor algebra,
              particle kinematics, 3×3 tensor eigenmodes, and boundary geometry required before
              studying each ECE 341 unit.
            </p>
          </div>

          <div className="space-y-4">
            {ECE341_PREREQUISITES.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-bold text-teal-700 dark:text-teal-300">
                      {item.stageNumber} · Foundation: {item.priorCourses}
                    </div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-slate-50">{item.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Unlocks: </span>
                      {item.unlocksLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLab(item.recommendedLab)}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50/70 dark:bg-teal-950/35 px-3 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 whitespace-nowrap shrink-0"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Open Unlocked Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Core Prerequisite Skills</div>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {item.coreSkills.map((skill, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" />
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Essential Identities to Recall
                    </div>
                    <div className="space-y-2">
                      {item.essentialIdentities.map((ident, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                        >
                          {ident}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  <span className="font-bold text-amber-950 dark:text-amber-100">Why Required in ECE 341: </span>
                  {item.whyRequired}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'timeline' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
          {EM_MILESTONES.map((m) => (
            <div key={m.id} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-3 space-y-1">
                <div className="font-mono text-sm font-bold text-teal-700 dark:text-teal-300 tabular-nums">{m.year}</div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{m.pioneer}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{m.affiliation}</div>
              </div>
              <div className="md:col-span-9 space-y-2">
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">{m.breakthrough}</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{m.storyAndContext}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="text-slate-600 dark:text-slate-400">ECE 341 Link: {m.ece341Connection}</span>
                  {m.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(m.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-300 whitespace-nowrap"
                    >
                      <span>Simulate in Lab</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'essays' && (
        <div className="space-y-4">
          {EM_ESSAY_PROMPTS.map((essay) => {
            const mastered = masteredEssays.includes(essay.id);
            const revealed = !!revealedEssays[essay.id];
            return (
              <div
                key={essay.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-teal-700 dark:text-teal-300">{essay.catRelevance}</span>
                      <span aria-hidden="true">·</span>
                      <span>{EM_MODULE_META[essay.module].shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{essay.marksGuide}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">{essay.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMasteredEssay(essay.id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      mastered
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {mastered ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                    <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{essay.question}</p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedEssays((prev) => ({ ...prev, [essay.id]: !prev[essay.id] }))
                    }
                    className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 whitespace-nowrap"
                  >
                    {revealed ? 'Hide Model Derivation' : 'Reveal Marking Scheme & Model Proof'}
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
                        lastReason: 'Flagged derivation for extra practice',
                      });
                    }}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
                      flaggedEssays[essay.id]
                        ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {flaggedEssays[essay.id] ? 'Added to Weak Queue' : 'Flag as Weak Topic'}
                  </button>
                </div>

                {revealed && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 mb-1.5">Marking Key Points</div>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                        {essay.keyPoints.map((kp, i) => (
                          <li key={i}>{kp}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                      <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">Full Model Derivation</div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{essay.modelAnswer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
