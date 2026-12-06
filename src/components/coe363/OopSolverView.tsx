import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { OOP_WORKED_EXAMPLES } from '../../data/coe363PracticeData';
import { OOP_MODULE_META } from '../../data/coe363SyllabusData';
import { OopFailedAttempt } from '../../types/coe363';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';

interface OopSolverViewProps {
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<OopFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type CalcKey = 'cohesion_coupling_calc' | 'vtable_calc' | 'event_queue_calc';

const CALC_TABS: { id: CalcKey; label: string }[] = [
  { id: 'cohesion_coupling_calc', label: '1. Modularity: Cohesion & Coupling' },
  { id: 'vtable_calc', label: '2. vtable Slots & Object Footprint' },
  { id: 'event_queue_calc', label: '3. Windows Event Queue Latency' },
];

export const OopSolverView: React.FC<OopSolverViewProps> = ({
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const [activeCalc, setActiveCalc] = useState<CalcKey>(
    (initialCalcId as CalcKey) || 'vtable_calc'
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialCalcId === 'cohesion_coupling_calc' ||
      initialCalcId === 'vtable_calc' ||
      initialCalcId === 'event_queue_calc'
    ) {
      setActiveCalc(initialCalcId);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'coe363') {
      setActiveCalc(highlightTarget.targetId as CalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`coe363-calc-btn-${highlightTarget.targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      const clearTimer = window.setTimeout(() => {
        setHighlightedCalcId((cur) => (cur === highlightTarget.targetId ? null : cur));
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [highlightTarget]);

  // Calc 1: Coupling & Cohesion
  const [publicAttrs, setPublicAttrs] = useState(0);
  const [externalDeps, setExternalDeps] = useState(3);
  const [singleRespMethods, setSingleRespMethods] = useState(5);
  const [unrelatedMethods, setUnrelatedMethods] = useState(1);

  const modularityMetrics = useMemo(() => {
    const totalMethods = Math.max(1, singleRespMethods + unrelatedMethods);
    const cohesionPct = (singleRespMethods / totalMethods) * 100;
    const couplingScore = externalDeps + publicAttrs * 3;
    const rating =
      cohesionPct >= 80 && couplingScore <= 4
        ? 'Clean Modular Design (High Cohesion, Low Coupling)'
        : cohesionPct < 60 || couplingScore > 8
          ? 'Tightly Coupled / Low Cohesion — Refactor via SRP & Encapsulation'
          : 'Moderate Modularity — Hide public fields behind interfaces';
    return { cohesionPct, couplingScore, rating };
  }, [publicAttrs, externalDeps, singleRespMethods, unrelatedMethods]);

  // Calc 2: vtable & Subclass Layout
  const [baseFieldsBytes, setBaseFieldsBytes] = useState(8);
  const [derivedFieldsBytes, setDerivedFieldsBytes] = useState(16);
  const [virtualMethodsCount, setVirtualMethodsCount] = useState(4);
  const [subclassCount, setSubclassCount] = useState(5);

  const vtableStats = useMemo(() => {
    const derivedSize = 8 + baseFieldsBytes + derivedFieldsBytes; // 8B vptr
    const vtableTableBytesPerClass = virtualMethodsCount * 8;
    const totalVtableMemory = vtableTableBytesPerClass * subclassCount;
    return { derivedSize, vtableTableBytesPerClass, totalVtableMemory };
  }, [baseFieldsBytes, derivedFieldsBytes, virtualMethodsCount, subclassCount]);

  // Calc 3: Windows Event Loop Responsiveness
  const [eventsPerSec, setEventsPerSec] = useState(60);
  const [handlerMs, setHandlerMs] = useState(4);
  const eventStats = useMemo(() => {
    const utilizationPct = (eventsPerSec * handlerMs) / 10; // ms / 1000ms * 100
    const status =
      handlerMs > 50
        ? 'UI Freeze Risk (>50 ms blocks WM_PAINT — move to worker thread)'
        : utilizationPct > 85
          ? 'Queue Backlog Building'
          : 'Responsive Interactive GUI (<16.6 ms frame budget)';
    return { utilizationPct, status };
  }, [eventsPerSec, handlerMs]);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          COE 363 OOP Architecture Evaluators &amp; Worked Examples
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Evaluate class cohesion/coupling, 64-bit vtable memory layout, and Windows GUI message loop
          responsiveness alongside step-by-step worked problems.
        </p>
      </div>

      <div
        className={`rounded-xl border bg-white dark:bg-slate-900 p-5 space-y-5 transition-all ${
          highlightedCalcId === activeCalc
            ? 'border-cyan-500 ring-2 ring-cyan-500/80 dark:ring-cyan-400/80'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          {CALC_TABS.map((t) => {
            const isHighlighted = highlightedCalcId === t.id;
            return (
              <button
                key={t.id}
                id={`coe363-calc-btn-${t.id}`}
                type="button"
                onClick={() => setActiveCalc(t.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeCalc === t.id
                    ? 'border-cyan-600 bg-cyan-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                } ${
                  isHighlighted
                    ? 'ring-2 ring-cyan-500 dark:ring-cyan-400 ring-offset-1 dark:ring-offset-slate-900'
                    : ''
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {activeCalc === 'cohesion_coupling_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Public Mutable Fields</span>
                <input
                  type="number"
                  min={0}
                  value={publicAttrs}
                  onChange={(e) => setPublicAttrs(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>External Class Dependencies</span>
                <input
                  type="number"
                  min={0}
                  value={externalDeps}
                  onChange={(e) => setExternalDeps(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Core Domain Methods</span>
                <input
                  type="number"
                  min={1}
                  value={singleRespMethods}
                  onChange={(e) => setSingleRespMethods(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Unrelated Helper Methods</span>
                <input
                  type="number"
                  min={0}
                  value={unrelatedMethods}
                  onChange={(e) => setUnrelatedMethods(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50">
                Cohesion: {modularityMetrics.cohesionPct.toFixed(0)}% · Coupling Fan-Out Score:{' '}
                {modularityMetrics.couplingScore}
              </div>
              <div className="text-slate-700 dark:text-slate-300">{modularityMetrics.rating}</div>
            </div>
          </div>
        )}

        {activeCalc === 'vtable_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Base Fields (Bytes)</span>
                <input
                  type="number"
                  min={0}
                  step={8}
                  value={baseFieldsBytes}
                  onChange={(e) => setBaseFieldsBytes(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Derived Fields (Bytes)</span>
                <input
                  type="number"
                  min={0}
                  step={8}
                  value={derivedFieldsBytes}
                  onChange={(e) => setDerivedFieldsBytes(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Virtual Methods</span>
                <input
                  type="number"
                  min={1}
                  value={virtualMethodsCount}
                  onChange={(e) => setVirtualMethodsCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Derived Classes</span>
                <input
                  type="number"
                  min={1}
                  value={subclassCount}
                  onChange={(e) => setSubclassCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">`sizeof(Derived)`</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                  {vtableStats.derivedSize} B
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Each Class vtable</div>
                <div className="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                  {vtableStats.vtableTableBytesPerClass} B
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Total Static vtables</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                  {vtableStats.totalVtableMemory} B
                </div>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'event_queue_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>OS Events / sec</span>
                <input
                  type="number"
                  min={1}
                  value={eventsPerSec}
                  onChange={(e) => setEventsPerSec(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Avg Handler Time (ms)</span>
                <input
                  type="number"
                  min={1}
                  value={handlerMs}
                  onChange={(e) => setHandlerMs(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5 text-xs">
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50">
                GUI Thread Utilization: {eventStats.utilizationPct.toFixed(1)}%
              </div>
              <div className="text-slate-700 dark:text-slate-300">{eventStats.status}</div>
            </div>
          </div>
        )}
      </div>

      {/* Worked Examples */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          Step-by-Step OOP Worked Problems ({masteredExamples.length}/{OOP_WORKED_EXAMPLES.length} Mastered)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {OOP_WORKED_EXAMPLES.map((ex) => {
            const mastered = masteredExamples.includes(ex.id);
            return (
              <article
                key={ex.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {OOP_MODULE_META[ex.module].shortLabel} · {ex.catRelevance}
                    </div>
                    <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">{ex.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(ex.id)}
                    className={`cursor-pointer inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold shrink-0 ${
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

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{ex.problemStatement}</p>

                <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
                  {ex.steps.map((s) => (
                    <div key={s.label} className="rounded border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{s.label}</div>
                      <div className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">{s.calculation}</div>
                      {s.note && <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s.note}</div>}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300">{ex.finalAnswer}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onRecordSolverFailure({
                        id: ex.id,
                        title: ex.title,
                        module: ex.module,
                        source: 'example',
                        lastReason: 'Flagged for weak-topic review',
                      })
                    }
                    className="cursor-pointer text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:underline"
                  >
                    Flag for Review
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
