import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { MATH2_WORKED_EXAMPLES } from '../../data/tec103PracticeData';
import { MATH2_MODULE_META } from '../../data/tec103SyllabusData';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import { Math2FailedAttempt, Math2Module } from '../../types/tec103';
import {
  analyzeComplexNumber,
  analyzeSecondOrderOde,
  computeLeibnitzBinomialCoefficients,
  evaluateLhopitalCase,
  evaluatePolarAndVolume,
  evaluateSeriesAndRatioTest,
  evaluateTaylorSeries,
  PolarCurveKind,
  solveFirstOrderLinearOde,
  TaylorFunctionKey,
} from '../../utils/tec103Math';

interface Math2SolverViewProps {
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<Math2FailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type CalcKey =
  | 'complex_demoivre'
  | 'polar_volume_calc'
  | 'ode_first_order'
  | 'ode_second_order'
  | 'series_convergence'
  | 'leibnitz_lhopital';

const CALC_TABS: { id: CalcKey; label: string; module: Math2Module }[] = [
  { id: 'complex_demoivre', label: '1. Complex & De Moivre Solver', module: Math2Module.COMPLEX_NUMBERS },
  { id: 'polar_volume_calc', label: '2. Polar Area & Volume Solver', module: Math2Module.INTEGRATION_POLAR },
  { id: 'ode_first_order', label: '3. 1st-Order & Separable ODE', module: Math2Module.DIFFERENTIAL_EQNS },
  { id: 'ode_second_order', label: '4. 2nd-Order & Euler–Cauchy ODE', module: Math2Module.DIFFERENTIAL_EQNS },
  { id: 'series_convergence', label: '5. Taylor & Series Convergence', module: Math2Module.SERIES_LIMITS },
  { id: 'leibnitz_lhopital', label: '6. Leibnitz & L’Hôpital Limits', module: Math2Module.SERIES_LIMITS },
];

export const Math2SolverView: React.FC<Math2SolverViewProps> = ({
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const [activeCalc, setActiveCalc] = useState<CalcKey>(
    (initialCalcId as CalcKey) || 'complex_demoivre'
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialCalcId === 'complex_demoivre' ||
      initialCalcId === 'polar_volume_calc' ||
      initialCalcId === 'ode_first_order' ||
      initialCalcId === 'ode_second_order' ||
      initialCalcId === 'series_convergence' ||
      initialCalcId === 'leibnitz_lhopital'
    ) {
      setActiveCalc(initialCalcId);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'tec103') {
      setActiveCalc(highlightTarget.targetId as CalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`tec103-calc-btn-${highlightTarget.targetId}`)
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

  const [cRe, setCRe] = useState(1);
  const [cIm, setCIm] = useState(1.732);
  const [cPow, setCPow] = useState(4);
  const [cRoot, setCRoot] = useState(3);
  const [qA, setQA] = useState(1);
  const [qB, setQB] = useState(4);
  const [qC, setQC] = useState(13);
  const complexOut = useMemo(
    () => analyzeComplexNumber(cRe, cIm, cPow, cRoot, qA, qB, qC),
    [cRe, cIm, cPow, cRoot, qA, qB, qC]
  );

  const [pKind, setPKind] = useState<PolarCurveKind>('cardioid');
  const [pA, setPA] = useState(2);
  const [pDeg, setPDeg] = useState(360);
  const [vA2, setVA2] = useState(0);
  const [vA1, setVA1] = useState(1);
  const [vA0, setVA0] = useState(0);
  const [vxLo, setVxLo] = useState(0);
  const [vxHi, setVxHi] = useState(3);
  const polarVolOut = useMemo(
    () => evaluatePolarAndVolume(pKind, pA, pDeg, vA2, vA1, vA0, vxLo, vxHi),
    [pKind, pA, pDeg, vA2, vA1, vA0, vxLo, vxHi]
  );

  const [fP, setFP] = useState(2);
  const [fQ, setFQ] = useState(8);
  const [fY0, setFY0] = useState(1);
  const [fX, setFX] = useState(1);
  const ode1Out = useMemo(() => solveFirstOrderLinearOde(fP, fQ, fY0, fX), [fP, fQ, fY0, fX]);

  const [sA, setSA] = useState(1);
  const [sB, setSB] = useState(4);
  const [sC, setSC] = useState(4);
  const [sF0, setSF0] = useState(6);
  const [sAlpha, setSAlpha] = useState(-2);
  const ode2Out = useMemo(
    () => analyzeSecondOrderOde(sA, sB, sC, sF0, sAlpha, 1, 0),
    [sA, sB, sC, sF0, sAlpha]
  );

  const [tFn, setTFn] = useState<TaylorFunctionKey>('exp');
  const [tOrder, setTOrder] = useState(4);
  const [tProbe, setTProbe] = useState(1);
  const [gA1, setGA1] = useState(4);
  const [gR, setGR] = useState(0.5);
  const [gD, setGD] = useState(3);
  const [gN, setGN] = useState(8);
  const taylorOut = useMemo(() => evaluateTaylorSeries(tFn, tOrder, tProbe), [tFn, tOrder, tProbe]);
  const seriesOut = useMemo(
    () => evaluateSeriesAndRatioTest(gA1, gR, gD, gN),
    [gA1, gR, gD, gN]
  );

  const [leibN, setLeibN] = useState(4);
  const [lCase, setLCase] = useState<
    'sin_over_x' | 'exp_poly' | 'one_minus_cos' | 'log_over_x'
  >('one_minus_cos');
  const [lX, setLX] = useState(0.01);
  const leibRows = useMemo(() => computeLeibnitzBinomialCoefficients(leibN), [leibN]);
  const lhopOut = useMemo(() => evaluateLhopitalCase(lCase, lX), [lCase, lX]);

  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({});
  const [flaggedExamples, setFlaggedExamples] = useState<Record<string, boolean>>({});

  const activeTabMeta = CALC_TABS.find((t) => t.id === activeCalc) ?? CALC_TABS[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          TEC 103 Interactive Calculators &amp; Worked Exam Problems
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Verify De Moivre roots, polar areas, disk volumes, 1st/2nd-order &amp; Euler–Cauchy ODEs,
          Taylor series, Leibnitz expansion, and L’Hôpital limits step by step.
        </p>
      </div>

      {/* Interactive Solvers */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CALC_TABS.map((tab) => {
              const active = activeCalc === tab.id;
              const isHighlighted = highlightedCalcId === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tec103-calc-btn-${tab.id}`}
                  type="button"
                  onClick={() => setActiveCalc(tab.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isHighlighted
                      ? 'border-orange-700 bg-orange-700 text-white ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-950'
                      : active
                      ? 'border-orange-700 bg-orange-700 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() =>
              onRecordSolverFailure({
                id: `solver-${activeTabMeta.id}`,
                title: activeTabMeta.label,
                module: activeTabMeta.module,
                source: 'calculator',
                recommendedCalc: activeTabMeta.id,
                lastReason: 'Flagged solver computation for targeted CAT practice',
              })
            }
            className="cursor-pointer rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 whitespace-nowrap shrink-0"
          >
            Flag Solver for Weak Queue
          </button>
        </div>

        {activeCalc === 'complex_demoivre' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 font-mono">
              <label className="space-y-1">
                <span>Re(z)</span>
                <input
                  type="number"
                  step={0.1}
                  value={cRe}
                  onChange={(e) => setCRe(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Im(z)</span>
                <input
                  type="number"
                  step={0.1}
                  value={cIm}
                  onChange={(e) => setCIm(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Power n</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={cPow}
                  onChange={(e) => setCPow(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Root Order m</span>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={cRoot}
                  onChange={(e) => setCRoot(Math.max(2, Math.min(8, Number(e.target.value) || 2)))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                />
              </label>
              <div className="col-span-2 grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="space-y-1">
                  <span>Quad a</span>
                  <input
                    type="number"
                    value={qA}
                    onChange={(e) => setQA(Number(e.target.value) || 1)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>Quad b</span>
                  <input
                    type="number"
                    value={qB}
                    onChange={(e) => setQB(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>Quad c</span>
                  <input
                    type="number"
                    value={qC}
                    onChange={(e) => setQC(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-1.5 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                Polar / Euler: r = {complexOut.modulus.toFixed(4)}, θ = {complexOut.argRad.toFixed(4)} rad (
                {complexOut.argDeg.toFixed(2)}°) ⇒ z = {complexOut.modulus.toFixed(3)} e^(j
                {complexOut.argRad.toFixed(3)})
              </div>
              <div>
                De Moivre z^{cPow} = {complexOut.powerN.re.toFixed(4)}{' '}
                {complexOut.powerN.im >= 0 ? '+' : '−'} j{Math.abs(complexOut.powerN.im).toFixed(4)}
              </div>
              <div>
                Principal Ln(z) ={' '}
                {complexOut.principalLog
                  ? `${complexOut.principalLog.re.toFixed(4)} ${complexOut.principalLog.im >= 0 ? '+' : '−'} j${Math.abs(complexOut.principalLog.im).toFixed(4)}`
                  : 'Undefined at z = 0'}
              </div>
              <div>
                {cRoot}-th Roots:{' '}
                {complexOut.rootsN
                  .map(
                    (rt) =>
                      `w${rt.k}=${rt.re.toFixed(2)}${rt.im >= 0 ? '+' : '−'}j${Math.abs(rt.im).toFixed(2)}`
                  )
                  .join(' | ')}
              </div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                Quadratic Δ = {complexOut.quadraticDiscriminant.toFixed(2)} ⇒{' '}
                {complexOut.quadraticRoots.join(' ; ')}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'polar_volume_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-6 space-y-3 font-mono">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span>Polar Curve</span>
                  <select
                    value={pKind}
                    onChange={(e) => setPKind(e.target.value as PolarCurveKind)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                  >
                    <option value="cardioid">r = a(1+cosθ)</option>
                    <option value="rose2">r = a cos(2θ)</option>
                    <option value="rose3">r = a cos(3θ)</option>
                    <option value="circle_cos">r = a cos(θ)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span>a</span>
                  <input
                    type="number"
                    step={0.5}
                    value={pA}
                    onChange={(e) => setPA(Number(e.target.value) || 1)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>θ_max (deg)</span>
                  <input
                    type="number"
                    min={0}
                    max={360}
                    step={15}
                    value={pDeg}
                    onChange={(e) => setPDeg(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                  />
                </label>
              </div>
              <div className="grid grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="space-y-1">
                  <span>a₂</span>
                  <input
                    type="number"
                    step={0.25}
                    value={vA2}
                    onChange={(e) => setVA2(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>a₁</span>
                  <input
                    type="number"
                    step={0.25}
                    value={vA1}
                    onChange={(e) => setVA1(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>a₀</span>
                  <input
                    type="number"
                    step={0.25}
                    value={vA0}
                    onChange={(e) => setVA0(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>x_a</span>
                  <input
                    type="number"
                    step={0.5}
                    value={vxLo}
                    onChange={(e) => setVxLo(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>x_b</span>
                  <input
                    type="number"
                    step={0.5}
                    value={vxHi}
                    onChange={(e) => setVxHi(Number(e.target.value) || 1)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
              </div>
            </div>
            <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-2 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                Polar Sector Area ½∫₀^{pDeg}° r² dθ = {polarVolOut.polarArea.toFixed(4)} (
                {(polarVolOut.polarArea / Math.PI).toFixed(3)}π)
              </div>
              <div>
                Cartesian Planar Area ∫y dx = {polarVolOut.planarArea.toFixed(4)} sq. units
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Volume of Revolution π∫y² dx = {polarVolOut.revolutionVolume.toFixed(4)} (
                {(polarVolOut.revolutionVolume / Math.PI).toFixed(3)}π cubic units)
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'ode_first_order' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-4 gap-2 font-mono">
              <label className="space-y-1">
                <span>P (y′ + Py = Q)</span>
                <input
                  type="number"
                  step={0.5}
                  value={fP}
                  onChange={(e) => setFP(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Q</span>
                <input
                  type="number"
                  step={0.5}
                  value={fQ}
                  onChange={(e) => setFQ(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>y(0)</span>
                <input
                  type="number"
                  step={0.5}
                  value={fY0}
                  onChange={(e) => setFY0(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Eval x</span>
                <input
                  type="number"
                  step={0.25}
                  value={fX}
                  onChange={(e) => setFX(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-1.5 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                Integrating Factor: {ode1Out.integratingFactorFormula} ⇒ μ({fX}) ={' '}
                {ode1Out.muAtX.toFixed(4)}
              </div>
              <div>Separable Separation: {ode1Out.separableCheck}</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Explicit Solution at x = {fX}: y({fX}) = {ode1Out.yAtX.toFixed(5)}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'ode_second_order' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-5 gap-2 font-mono">
              <label className="space-y-1">
                <span>a</span>
                <input
                  type="number"
                  step={0.5}
                  value={sA}
                  onChange={(e) => setSA(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>b</span>
                <input
                  type="number"
                  step={0.5}
                  value={sB}
                  onChange={(e) => setSB(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>c</span>
                <input
                  type="number"
                  step={0.5}
                  value={sC}
                  onChange={(e) => setSC(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>F₀</span>
                <input
                  type="number"
                  step={0.5}
                  value={sF0}
                  onChange={(e) => setSF0(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>α</span>
                <input
                  type="number"
                  step={0.5}
                  value={sAlpha}
                  onChange={(e) => setSAlpha(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                />
              </label>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-1.5 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                {ode2Out.regime} · {ode2Out.rootsText}
              </div>
              <div>Complementary: {ode2Out.complementaryForm}</div>
              <div>Particular Integral: {ode2Out.particularForm}</div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                Euler–Cauchy (ax²y″+bxy′+cy=0): {ode2Out.eulerCauchyCharEq} ⇒ {ode2Out.eulerCauchyRoots}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'series_convergence' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 space-y-3 font-mono">
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span>Function</span>
                  <select
                    value={tFn}
                    onChange={(e) => setTFn(e.target.value as TaylorFunctionKey)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                  >
                    <option value="exp">e^x</option>
                    <option value="sin">sin(x)</option>
                    <option value="cos">cos(x)</option>
                    <option value="ln1px">ln(1+x)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span>Order N</span>
                  <input
                    type="number"
                    min={1}
                    max={11}
                    value={tOrder}
                    onChange={(e) => setTOrder(Math.max(1, Math.min(11, Number(e.target.value) || 1)))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>x Probe</span>
                  <input
                    type="number"
                    step={0.1}
                    value={tProbe}
                    onChange={(e) => setTProbe(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                  />
                </label>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="space-y-1">
                  <span>a₁</span>
                  <input
                    type="number"
                    value={gA1}
                    onChange={(e) => setGA1(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>r (GP)</span>
                  <input
                    type="number"
                    step={0.1}
                    value={gR}
                    onChange={(e) => setGR(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>d (AP)</span>
                  <input
                    type="number"
                    step={0.5}
                    value={gD}
                    onChange={(e) => setGD(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>N</span>
                  <input
                    type="number"
                    min={1}
                    value={gN}
                    onChange={(e) => setGN(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-1.5 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                Maclaurin: {taylorOut.polynomialFormula} · {taylorOut.radiusText}
              </div>
              <div>
                f({tProbe}) = {taylorOut.exactAtProbe.toFixed(6)} · P_{tOrder}({tProbe}) ={' '}
                {taylorOut.approxAtProbe.toFixed(6)} · |Error| = {taylorOut.absError.toExponential(2)}
              </div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                AP S_{gN} = {seriesOut.apSum.toFixed(3)} · GP S_{gN} = {seriesOut.gpSumFinite.toFixed(5)} ·
                Infinite GP:{' '}
                {seriesOut.gpConverges && seriesOut.gpInfiniteSum !== null
                  ? `Converges to ${seriesOut.gpInfiniteSum.toFixed(4)}`
                  : 'Diverges (|r| ≥ 1)'}
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'leibnitz_lhopital' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
            <div className="lg:col-span-5 space-y-3 font-mono">
              <label className="block space-y-1">
                <span>Leibnitz Order n for (u·v)^(n) (1 ≤ n ≤ 6)</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={leibN}
                  onChange={(e) => setLeibN(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 tabular-nums"
                />
              </label>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="space-y-1">
                  <span>L’Hôpital Limit</span>
                  <select
                    value={lCase}
                    onChange={(e) =>
                      setLCase(
                        e.target.value as
                          | 'sin_over_x'
                          | 'exp_poly'
                          | 'one_minus_cos'
                          | 'log_over_x'
                      )
                    }
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                  >
                    <option value="one_minus_cos">(1 − cos x) / x²</option>
                    <option value="sin_over_x">sin(x) / x</option>
                    <option value="exp_poly">(e^x − 1 − x) / x²</option>
                    <option value="log_over_x">ln(x) / x (x→∞)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span>Near x</span>
                  <input
                    type="number"
                    step={0.01}
                    value={lX}
                    onChange={(e) => setLX(Number(e.target.value) || 0.01)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center tabular-nums"
                  />
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 font-mono space-y-2 tabular-nums">
              <div className="font-bold text-orange-800 dark:text-orange-200">
                (u·v)^({leibN}) = {leibRows.map((r) => r.term).join(' + ')}
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                <div>{lhopOut.expression} · Form: {lhopOut.indeterminateForm}</div>
                <div className="font-bold text-slate-900 dark:text-slate-100">{lhopOut.afterRule}</div>
                <div>
                  Exact = {lhopOut.exactLimit} · Numeric near x = {lhopOut.numericEval.toFixed(6)}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Step-by-Step Worked Examples */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          TEC 103 Worked Exam Problems
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {MATH2_WORKED_EXAMPLES.map((ex) => {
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
                      <div className="text-xs font-medium text-orange-700 dark:text-orange-300">
                        {MATH2_MODULE_META[ex.module].shortLabel} · {ex.catRelevance}
                      </div>
                      <h3 className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                        {ex.title}
                      </h3>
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
                      {mastered ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {ex.problemStatement}
                  </p>

                  {open && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2.5 text-xs">
                      <div className="font-mono text-slate-700 dark:text-slate-300">
                        Equations: {ex.governingEquations.join('  |  ')}
                      </div>
                      {ex.steps.map((st, idx) => (
                        <div key={idx} className="border-t border-slate-200 dark:border-slate-800 pt-2">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{st.label}</div>
                          <div className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                            {st.calculation}
                          </div>
                          {st.note && (
                            <div className="text-slate-600 dark:text-slate-400 mt-0.5">{st.note}</div>
                          )}
                        </div>
                      ))}
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-2 font-bold text-orange-900 dark:text-orange-200">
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
