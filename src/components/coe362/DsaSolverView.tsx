import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { DSA_WORKED_EXAMPLES } from '../../data/coe362PracticeData';
import { DSA_MODULE_META } from '../../data/coe362SyllabusData';
import { DsaFailedAttempt } from '../../types/coe362';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';

interface DsaSolverViewProps {
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<DsaFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type CalcKey =
  | 'complexity_analyzer'
  | 'hash_load_calc'
  | 'heap_frag_calc'
  | 'file_io_calc';

const CALC_TABS: { id: CalcKey; label: string }[] = [
  { id: 'complexity_analyzer', label: '1. Complexity & Master Theorem' },
  { id: 'hash_load_calc', label: '2. Hash Table & Load Factor' },
  { id: 'heap_frag_calc', label: '3. Heap Fragmentation & Fit' },
  { id: 'file_io_calc', label: '4. File Blocking & Disk Seeks' },
];

export const DsaSolverView: React.FC<DsaSolverViewProps> = ({
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const [activeCalc, setActiveCalc] = useState<CalcKey>(
    (initialCalcId as CalcKey) || 'complexity_analyzer'
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialCalcId === 'complexity_analyzer' ||
      initialCalcId === 'hash_load_calc' ||
      initialCalcId === 'heap_frag_calc' ||
      initialCalcId === 'file_io_calc'
    ) {
      setActiveCalc(initialCalcId);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'coe362') {
      setActiveCalc(highlightTarget.targetId as CalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`coe362-calc-btn-${highlightTarget.targetId}`)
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

  // Calc 1: Master Theorem T(n) = aT(n/b) + n^d
  const [recA, setRecA] = useState(2);
  const [recB, setRecB] = useState(2);
  const [recD, setRecD] = useState(1);
  const [nSize, setNSize] = useState(1024);

  const masterResult = useMemo(() => {
    const critExp = Math.log(recA) / Math.log(Math.max(2, recB));
    let caseDesc = '';
    let theta = '';
    if (critExp > recD + 1e-6) {
      caseDesc = 'Case 1 (Leaf-heavy recursion: log_b(a) > d)';
      theta = `Θ(n^${critExp.toFixed(2)})`;
    } else if (Math.abs(critExp - recD) <= 1e-6) {
      caseDesc = 'Case 2 (Balanced work across levels: log_b(a) = d)';
      theta = recD === 0 ? 'Θ(log n)' : recD === 1 ? 'Θ(n log n)' : `Θ(n^${recD} log n)`;
    } else {
      caseDesc = 'Case 3 (Root-heavy combine work: log_b(a) < d)';
      theta = recD === 0 ? 'Θ(1)' : recD === 1 ? 'Θ(n)' : `Θ(n^${recD})`;
    }
    const levels = Math.ceil(Math.log(Math.max(2, nSize)) / Math.log(Math.max(2, recB)));
    return { critExp, caseDesc, theta, levels };
  }, [recA, recB, recD, nSize]);

  // Calc 2: Hash Load Factor & Probe Estimates
  const [hashKeys, setHashKeys] = useState(80);
  const [hashBuckets, setHashBuckets] = useState(100);
  const hashStats = useMemo(() => {
    const alpha = Math.min(0.99, Math.max(0.01, hashKeys / Math.max(1, hashBuckets)));
    const chainUnsuccess = alpha;
    const chainSuccess = 1 + alpha / 2;
    const linearUnsuccess = 0.5 * (1 + 1 / Math.pow(1 - alpha, 2));
    const linearSuccess = 0.5 * (1 + 1 / (1 - alpha));
    return { alpha, chainUnsuccess, chainSuccess, linearUnsuccess, linearSuccess };
  }, [hashKeys, hashBuckets]);

  // Calc 3: Heap Fragmentation Calculator
  const [holeCsv, setHoleCsv] = useState('192, 96, 304, 48');
  const [reqKb, setReqKb] = useState(180);
  const fragResult = useMemo(() => {
    const holes = holeCsv
      .split(',')
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    const totalFree = holes.reduce((a, b) => a + b, 0);
    const largest = holes.reduce((a, b) => Math.max(a, b), 0);
    const fragPct = totalFree > 0 ? ((totalFree - largest) / totalFree) * 100 : 0;
    const firstFitIdx = holes.findIndex((h) => h >= reqKb);
    const eligible = holes.map((h, i) => ({ h, i })).filter((x) => x.h >= reqKb);
    const bestFit = eligible.length > 0 ? eligible.reduce((a, b) => (b.h < a.h ? b : a)) : null;
    const worstFit = eligible.length > 0 ? eligible.reduce((a, b) => (b.h > a.h ? b : a)) : null;
    return { holes, totalFree, largest, fragPct, firstFitIdx, bestFit, worstFit };
  }, [holeCsv, reqKb]);

  // Calc 4: File Blocking & Disk Seeks
  const [numRecs, setNumRecs] = useState(120000);
  const [recBytes, setRecBytes] = useState(200);
  const [blkBytes, setBlkBytes] = useState(4096);
  const [fanout, setFanout] = useState(128);
  const fileIoStats = useMemo(() => {
    const bfr = Math.max(1, Math.floor(blkBytes / Math.max(1, recBytes)));
    const blocks = Math.ceil(numRecs / bfr);
    const seqAvg = Math.ceil(blocks / 2);
    const indexLevels = blocks <= 1 ? 1 : Math.ceil(Math.log(blocks) / Math.log(Math.max(2, fanout)));
    const indexedReads = indexLevels + 1;
    return { bfr, blocks, seqAvg, indexLevels, indexedReads };
  }, [numRecs, recBytes, blkBytes, fanout]);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          COE 362 Algorithm &amp; Storage Calculators + Worked Examples
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Verify Master Theorem recurrences, hash load factors, heap external fragmentation, and disk
          block I/O calculations alongside step-by-step worked problems.
        </p>
      </div>

      {/* Calculator Tabs */}
      <div
        className={`rounded-xl border bg-white dark:bg-slate-900 p-5 space-y-5 transition-all ${
          highlightedCalcId === activeCalc
            ? 'border-violet-500 ring-2 ring-violet-500/80 dark:ring-violet-400/80'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          {CALC_TABS.map((t) => {
            const isHighlighted = highlightedCalcId === t.id;
            return (
              <button
                key={t.id}
                id={`coe362-calc-btn-${t.id}`}
                type="button"
                onClick={() => setActiveCalc(t.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeCalc === t.id
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                } ${
                  isHighlighted
                    ? 'ring-2 ring-violet-500 dark:ring-violet-400 ring-offset-1 dark:ring-offset-slate-900'
                    : ''
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {activeCalc === 'complexity_analyzer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Subproblems (a)</span>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={recA}
                  onChange={(e) => setRecA(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Split Factor (b)</span>
                <input
                  type="number"
                  min={2}
                  max={16}
                  value={recB}
                  onChange={(e) => setRecB(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Combine Exponent (d in n^d)</span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.5}
                  value={recD}
                  onChange={(e) => setRecD(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Input Size (n)</span>
                <input
                  type="number"
                  min={2}
                  max={1000000}
                  value={nSize}
                  onChange={(e) => setNSize(Math.max(2, Number(e.target.value) || 16))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
              <div className="font-mono text-sm font-bold text-slate-950 dark:text-slate-50">
                T(n) = {recA}T(n/{recB}) + Θ(n^{recD}) → {masterResult.theta}
              </div>
              <div className="text-slate-700 dark:text-slate-300">{masterResult.caseDesc}</div>
              <div className="font-mono text-slate-600 dark:text-slate-400">
                Critical exponent log_b(a) = {masterResult.critExp.toFixed(3)} · Recursion tree
                depth for n={nSize}: {masterResult.levels} levels
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'hash_load_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Stored Keys (n)</span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={hashKeys}
                  onChange={(e) => setHashKeys(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Table Buckets (M)</span>
                <input
                  type="number"
                  min={2}
                  max={10000}
                  value={hashBuckets}
                  onChange={(e) => setHashBuckets(Math.max(2, Number(e.target.value) || 10))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Load Factor (α)</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                  {hashStats.alpha.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Chaining Avg Search</div>
                <div className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {hashStats.chainSuccess.toFixed(2)} probes
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Linear Probing Search</div>
                <div className="font-mono text-base font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                  {hashStats.linearSuccess.toFixed(2)} probes
                </div>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'heap_frag_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-3 text-xs">
              <label className="block space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Free Hole Sizes in KB (comma-separated)</span>
                <input
                  type="text"
                  value={holeCsv}
                  onChange={(e) => setHoleCsv(e.target.value)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-semibold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Incoming malloc() Request (KB)</span>
                <input
                  type="number"
                  min={1}
                  value={reqKb}
                  onChange={(e) => setReqKb(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs font-mono">
              <div>
                Total Free: {fragResult.totalFree} KB · Largest Hole: {fragResult.largest} KB ·
                External Fragmentation: {fragResult.fragPct.toFixed(1)}%
              </div>
              <div className="text-slate-800 dark:text-slate-200">
                First-Fit:{' '}
                {fragResult.firstFitIdx >= 0
                  ? `Hole #${fragResult.firstFitIdx + 1} (${fragResult.holes[fragResult.firstFitIdx]} KB)`
                  : 'Allocation Fails'}
              </div>
              <div className="text-emerald-800 dark:text-emerald-300">
                Best-Fit:{' '}
                {fragResult.bestFit
                  ? `Hole #${fragResult.bestFit.i + 1} (${fragResult.bestFit.h} KB)`
                  : 'Allocation Fails'}
              </div>
              <div className="text-amber-800 dark:text-amber-300">
                Worst-Fit:{' '}
                {fragResult.worstFit
                  ? `Hole #${fragResult.worstFit.i + 1} (${fragResult.worstFit.h} KB)`
                  : 'Allocation Fails'}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'file_io_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Records (N)</span>
                <input
                  type="number"
                  value={numRecs}
                  onChange={(e) => setNumRecs(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Record Bytes (R)</span>
                <input
                  type="number"
                  value={recBytes}
                  onChange={(e) => setRecBytes(Math.max(8, Number(e.target.value) || 64))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>Block Bytes</span>
                <input
                  type="number"
                  value={blkBytes}
                  onChange={(e) => setBlkBytes(Math.max(64, Number(e.target.value) || 4096))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1 font-semibold text-slate-700 dark:text-slate-300">
                <span>B+ Index Fanout (f)</span>
                <input
                  type="number"
                  value={fanout}
                  onChange={(e) => setFanout(Math.max(2, Number(e.target.value) || 64))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono font-bold text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Blocking Factor</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                  {fileIoStats.bfr} rec/blk
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Data Blocks (B)</div>
                <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                  {fileIoStats.blocks.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Sequential Avg</div>
                <div className="font-mono text-base font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                  {fileIoStats.seqAvg.toLocaleString()} I/Os
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-slate-500 dark:text-slate-400 font-semibold">Indexed Search</div>
                <div className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {fileIoStats.indexedReads} I/Os
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Worked Examples */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          Step-by-Step Worked Problems ({masteredExamples.length}/{DSA_WORKED_EXAMPLES.length} Mastered)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {DSA_WORKED_EXAMPLES.map((ex) => {
            const mastered = masteredExamples.includes(ex.id);
            return (
              <article
                key={ex.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {DSA_MODULE_META[ex.module].shortLabel} · {ex.catRelevance}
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
