import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { MATH_WORKED_EXAMPLES } from '../../data/tec101PracticeData';
import { MATH_MODULE_META } from '../../data/tec101SyllabusData';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import { MathFailedAttempt } from '../../types/tec101';
import {
  analyzeEigen2x2,
  analyzeMatrix3x3,
  analyzeVectors,
  evaluateCubicSyntheticDivision,
  evaluateTrigAndHyperbolic,
  solvePartialFractions,
} from '../../utils/tec101Math';

interface MathSolverViewProps {
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<MathFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type CalcKey =
  | 'partial_fractions'
  | 'poly_remainder'
  | 'trig_hyperbolic_calc'
  | 'vector_products_calc'
  | 'matrix_3x3_calc'
  | 'eigen_2x2_calc';

const CALC_TABS: { id: CalcKey; label: string }[] = [
  { id: 'partial_fractions', label: '1. Partial Fractions' },
  { id: 'poly_remainder', label: '2. Remainder & Factor Theorem' },
  { id: 'trig_hyperbolic_calc', label: '3. Hyperbolic & Log Solver' },
  { id: 'vector_products_calc', label: '4. Vector Products & Ratio' },
  { id: 'matrix_3x3_calc', label: '5. Cramer, Gauss & LU (3×3)' },
  { id: 'eigen_2x2_calc', label: '6. 2×2 Eigenvalue Solver' },
];

export const MathSolverView: React.FC<MathSolverViewProps> = ({
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const [activeCalc, setActiveCalc] = useState<CalcKey>(
    (initialCalcId as CalcKey) || 'partial_fractions'
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialCalcId === 'partial_fractions' ||
      initialCalcId === 'poly_remainder' ||
      initialCalcId === 'trig_hyperbolic_calc' ||
      initialCalcId === 'vector_products_calc' ||
      initialCalcId === 'matrix_3x3_calc' ||
      initialCalcId === 'eigen_2x2_calc'
    ) {
      setActiveCalc(initialCalcId);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'tec101') {
      setActiveCalc(highlightTarget.targetId as CalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`tec101-calc-btn-${highlightTarget.targetId}`)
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

  // 1. Partial fractions
  const [pfP, setPfP] = useState(5);
  const [pfQ, setPfQ] = useState(1);
  const [pfR1, setPfR1] = useState(1);
  const [pfR2, setPfR2] = useState(-2);
  const pfOut = useMemo(() => solvePartialFractions(pfP, pfQ, pfR1, pfR2), [pfP, pfQ, pfR1, pfR2]);

  // 2. Remainder & Factor
  const [c3, setC3] = useState(2);
  const [c2, setC2] = useState(-3);
  const [c1, setC1] = useState(1);
  const [c0, setC0] = useState(-5);
  const [cRoot, setCRoot] = useState(2);
  const remOut = useMemo(
    () => evaluateCubicSyntheticDivision(c3, c2, c1, c0, cRoot),
    [c3, c2, c1, c0, cRoot]
  );

  // 3. Trig / Hyperbolic / Log
  const [hypX, setHypX] = useState(1.25);
  const hypOut = useMemo(() => evaluateTrigAndHyperbolic(hypX), [hypX]);

  // 4. Vector Products & Ratio
  const [vax, setVax] = useState(1);
  const [vay, setVay] = useState(2);
  const [vaz, setVaz] = useState(0);
  const [vbx, setVbx] = useState(2);
  const [vby, setVby] = useState(-3);
  const [vbz, setVbz] = useState(1);
  const [vm, setVm] = useState(2);
  const [vn, setVn] = useState(1);
  const vecOut = useMemo(
    () => analyzeVectors({ x: vax, y: vay, z: vaz }, { x: vbx, y: vby, z: vbz }, vm, vn),
    [vax, vay, vaz, vbx, vby, vbz, vm, vn]
  );

  // 5. Matrix 3x3
  const [mA, setMA] = useState<number[][]>([
    [2, 1, 1],
    [4, 3, 3],
    [8, 7, 9],
  ]);
  const [mB, setMB] = useState<number[]>([4, 10, 24]);
  const matOut = useMemo(() => analyzeMatrix3x3(mA, mB), [mA, mB]);

  // 6. Eigen 2x2
  const [ea, setEa] = useState(5);
  const [eb, setEb] = useState(2);
  const [ec, setEc] = useState(2);
  const [ed, setEd] = useState(2);
  const eigOut = useMemo(() => analyzeEigen2x2(ea, eb, ec, ed), [ea, eb, ec, ed]);

  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({});
  const [flaggedExamples, setFlaggedExamples] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          TEC 101 Step-by-Step Solvers &amp; Worked Exam Problems
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Verify partial fractions, synthetic division remainders, hyperbolic identities, vector
          products, Cramer/Gauss/LU 3×3 systems, and 2×2 eigenmodes.
        </p>
      </div>

      {/* Calculator Bench */}
      <section
        className={`rounded-xl border bg-white dark:bg-slate-900 p-5 space-y-5 transition-all ${
          highlightedCalcId === activeCalc
            ? 'border-rose-500 ring-2 ring-rose-500/80 dark:ring-rose-400/80'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          {CALC_TABS.map((tab) => {
            const active = activeCalc === tab.id;
            const isHighlighted = highlightedCalcId === tab.id;
            return (
              <button
                key={tab.id}
                id={`tec101-calc-btn-${tab.id}`}
                type="button"
                onClick={() => setActiveCalc(tab.id)}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-rose-700 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                } ${
                  isHighlighted
                    ? 'ring-2 ring-rose-500 dark:ring-rose-400 ring-offset-1 dark:ring-offset-slate-900'
                    : ''
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeCalc === 'partial_fractions' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Numerator p (px+q)</span>
                <input type="number" value={pfP} onChange={(e) => setPfP(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Numerator q</span>
                <input type="number" value={pfQ} onChange={(e) => setPfQ(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Root r₁ in (x − r₁)</span>
                <input type="number" value={pfR1} onChange={(e) => setPfR1(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Root r₂ in (x − r₂)</span>
                <input type="number" value={pfR2} onChange={(e) => setPfR2(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono" />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs font-mono">
              <div className="font-sans font-bold text-rose-700 dark:text-rose-300">{pfOut.caseLabel}</div>
              <div className="text-sm font-bold text-slate-950 dark:text-slate-50">{pfOut.decompositionText}</div>
              <div className="space-y-1 pt-1 text-slate-700 dark:text-slate-300 font-sans">
                {pfOut.steps.map((s, i) => (
                  <div key={i}>{s}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'poly_remainder' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 grid grid-cols-5 gap-2 text-xs">
              {[
                { label: 'a₃', val: c3, set: setC3 },
                { label: 'a₂', val: c2, set: setC2 },
                { label: 'a₁', val: c1, set: setC1 },
                { label: 'a₀', val: c0, set: setC0 },
                { label: 'Root c', val: cRoot, set: setCRoot },
              ].map((f) => (
                <label key={f.label} className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{f.label}</span>
                  <input type="number" value={f.val} onChange={(e) => f.set(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-2 font-mono" />
                </label>
              ))}
            </div>
            <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5 text-xs font-mono">
              <div>Quotient Q(x) = {remOut.quotientCoeffs[0]}x² + ({remOut.quotientCoeffs[1]})x + ({remOut.quotientCoeffs[2]})</div>
              <div className="font-bold text-rose-700 dark:text-rose-300">Remainder R = P({cRoot}) = {remOut.remainder}</div>
              <div className="font-sans text-slate-700 dark:text-slate-300">
                Factor status: {remOut.isFactor ? 'Exact factor (Remainder = 0)' : 'Non-zero remainder'}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'trig_hyperbolic_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 text-xs space-y-2">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Argument x (radians)</span>
                <input type="number" step={0.1} value={hypX} onChange={(e) => setHypX(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono" />
              </label>
            </div>
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500">sinh(x) / cosh(x)</div>
                <div className="font-bold mt-0.5">{hypOut.sinhX.toFixed(4)} / {hypOut.coshX.toFixed(4)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500">tanh(x)</div>
                <div className="font-bold mt-0.5">{hypOut.tanhX.toFixed(4)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500">sin(x) / cos(x)</div>
                <div className="font-bold mt-0.5">{hypOut.sinX.toFixed(4)} / {hypOut.cosX.toFixed(4)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500">e^x / ln(x)</div>
                <div className="font-bold mt-0.5">{hypOut.expX.toFixed(3)} / {hypOut.lnX !== null ? hypOut.lnX.toFixed(4) : 'N/A'}</div>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'vector_products_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-4 gap-2 font-mono">
              <input type="number" value={vax} onChange={(e) => setVax(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="ax" />
              <input type="number" value={vay} onChange={(e) => setVay(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="ay" />
              <input type="number" value={vaz} onChange={(e) => setVaz(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="az" />
              <input type="number" min={1} value={vm} onChange={(e) => setVm(Math.max(1, Number(e.target.value) || 1))} className="rounded border border-rose-300 dark:border-rose-700 px-2 py-1.5" title="Ratio m" />
              <input type="number" value={vbx} onChange={(e) => setVbx(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="bx" />
              <input type="number" value={vby} onChange={(e) => setVby(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="by" />
              <input type="number" value={vbz} onChange={(e) => setVbz(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5" placeholder="bz" />
              <input type="number" min={1} value={vn} onChange={(e) => setVn(Math.max(1, Number(e.target.value) || 1))} className="rounded border border-rose-300 dark:border-rose-700 px-2 py-1.5" title="Ratio n" />
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 font-mono space-y-1 tabular-nums">
              <div>a · b = {vecOut.dot.toFixed(3)} · Angle θ = {vecOut.angleDeg.toFixed(2)}°</div>
              <div>a × b = ({vecOut.cross.x.toFixed(2)}, {vecOut.cross.y.toFixed(2)}, {vecOut.cross.z.toFixed(2)}) · |a×b| = {vecOut.crossMag.toFixed(3)}</div>
              <div>Ratio Point P ({vm}:{vn}) = ({vecOut.ratioPoint.x.toFixed(3)}, {vecOut.ratioPoint.y.toFixed(3)}, {vecOut.ratioPoint.z.toFixed(3)})</div>
            </div>
          </div>
        )}

        {activeCalc === 'matrix_3x3_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-4 gap-1.5 font-mono">
              {mA.map((row, r) => (
                <React.Fragment key={r}>
                  {row.map((val, c) => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      value={val}
                      onChange={(e) => {
                        const nv = Number(e.target.value) || 0;
                        setMA((p) => p.map((rw, ri) => rw.map((cl, ci) => (ri === r && ci === c ? nv : cl))));
                      }}
                      className="rounded border border-slate-300 dark:border-slate-700 px-2 py-1.5 text-center"
                    />
                  ))}
                  <input
                    type="number"
                    value={mB[r]}
                    onChange={(e) => {
                      const nv = Number(e.target.value) || 0;
                      setMB((p) => p.map((it, ri) => (ri === r ? nv : it)));
                    }}
                    className="rounded border border-rose-300 dark:border-rose-700 px-2 py-1.5 text-center font-bold"
                  />
                </React.Fragment>
              ))}
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 font-mono space-y-1 tabular-nums">
              <div>det(A) = {matOut.detA.toFixed(3)} · Cramer D_x={matOut.cramerDx.toFixed(2)}, D_y={matOut.cramerDy.toFixed(2)}, D_z={matOut.cramerDz.toFixed(2)}</div>
              <div className="font-bold text-rose-700 dark:text-rose-300">
                x = {matOut.solution ? `[${matOut.solution.map((v) => v.toFixed(4)).join(', ')}]ᵀ` : 'Singular (no unique inverse)'}
              </div>
              <div>Homogeneous Ax=0: {matOut.homogeneousStatus}</div>
            </div>
          </div>
        )}

        {activeCalc === 'eigen_2x2_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-4 grid grid-cols-2 gap-2 font-mono">
              <input type="number" value={ea} onChange={(e) => setEa(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-3 py-2 text-center" />
              <input type="number" value={eb} onChange={(e) => setEb(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-3 py-2 text-center" />
              <input type="number" value={ec} onChange={(e) => setEc(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-3 py-2 text-center" />
              <input type="number" value={ed} onChange={(e) => setEd(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 px-3 py-2 text-center" />
            </div>
            <div className="lg:col-span-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 font-mono space-y-1 tabular-nums">
              <div>λ² − ({eigOut.trace})λ + ({eigOut.det}) = 0</div>
              <div className="font-bold text-rose-700 dark:text-rose-300">
                λ₁ = {eigOut.lambda1Label} · λ₂ = {eigOut.lambda2Label}
              </div>
              {eigOut.v1 && eigOut.v2 && (
                <div>
                  v₁ = [{eigOut.v1[0].toFixed(3)}, {eigOut.v1[1].toFixed(3)}]ᵀ · v₂ = [{eigOut.v2[0].toFixed(3)}, {eigOut.v2[1].toFixed(3)}]ᵀ
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Step-by-Step Worked Examples */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">Worked Exam Problems</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {MATH_WORKED_EXAMPLES.map((ex) => {
            const mastered = masteredExamples.includes(ex.id);
            const open = !!revealedSteps[ex.id];
            return (
              <div
                key={ex.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-medium text-rose-700 dark:text-rose-300">
                        {MATH_MODULE_META[ex.module].shortLabel} · {ex.catRelevance}
                      </div>
                      <h3 className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">{ex.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(ex.id)}
                      className={`cursor-pointer inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        mastered
                          ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {mastered ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                      <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{ex.problemStatement}</p>

                  {open && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2.5 text-xs">
                      <div className="font-mono text-slate-700 dark:text-slate-300">
                        Equations: {ex.governingEquations.join('  |  ')}
                      </div>
                      {ex.steps.map((st, idx) => (
                        <div key={idx} className="border-t border-slate-200 dark:border-slate-800 pt-2">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{st.label}</div>
                          <div className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">{st.calculation}</div>
                          {st.note && <div className="text-slate-600 dark:text-slate-400 mt-0.5">{st.note}</div>}
                        </div>
                      ))}
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-2 font-bold text-rose-900 dark:text-rose-200">
                        Final Answer: {ex.finalAnswer}
                      </div>
                      <div className="text-amber-800 dark:text-amber-300">Exam Trap: {ex.examTrap}</div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSteps((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
                  >
                    {open ? 'Hide Solution' : 'Show Full Solution'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlaggedExamples((prev) => ({ ...prev, [ex.id]: true }));
                      onRecordSolverFailure({
                        id: ex.id,
                        title: ex.title,
                        module: ex.module,
                        source: 'example',
                        lastReason: 'Flagged worked problem for extra review',
                      });
                    }}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      flaggedExamples[ex.id]
                        ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {flaggedExamples[ex.id] ? 'In Weak Queue' : 'Flag Difficult'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
