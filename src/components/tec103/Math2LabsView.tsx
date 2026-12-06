import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Grid,
  RotateCcw,
  Sigma,
} from 'lucide-react';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import { Math2LabType } from '../../types/tec103';
import {
  analyzeComplexNumber,
  analyzeSecondOrderOde,
  evaluateLhopitalCase,
  evaluatePolarAndVolume,
  evaluateSeriesAndRatioTest,
  evaluateTaylorSeries,
  PolarCurveKind,
  solveFirstOrderLinearOde,
  TaylorFunctionKey,
} from '../../utils/tec103Math';

interface Math2LabsViewProps {
  activeLab: Math2LabType;
  onSelectLab: (lab: Math2LabType) => void;
  onOpenTheory: (subTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays') => void;
  highlightTarget?: SearchHighlightTarget | null;
}

const LAB_CATALOG: { id: Math2LabType; title: string; subtitle: string }[] = [
  {
    id: Math2LabType.ARGAND_DEMOIVRE,
    title: '1. Argand Plane, De Moivre Roots & Euler Lab',
    subtitle: 'Complex quadratics (Δ < 0), z^n, nth roots polygon, Euler & Ln(z)',
  },
  {
    id: Math2LabType.POLAR_AREA_VOLUME,
    title: '2. Polar Sectors & Volume of Revolution Lab',
    subtitle: 'Swept ½∫r² dθ polar curves alongside Cartesian disk volume π∫y² dx',
  },
  {
    id: Math2LabType.ODE_PHASE_SOLVER,
    title: '3. ODE Integrator & Euler–Cauchy Lab',
    subtitle: '1st-order μ(x), 2nd-order y_c + y_p resonance & Euler–Cauchy roots',
  },
  {
    id: Math2LabType.SERIES_TAYLOR_LHOPITAL,
    title: '4. Taylor Series, Convergence & L’Hôpital Lab',
    subtitle: 'Maclaurin partial sums, AP/GP Ratio Test & 0/0 or ∞/∞ limits',
  },
];

export const Math2LabsView: React.FC<Math2LabsViewProps> = ({
  activeLab,
  onSelectLab,
  onOpenTheory,
  highlightTarget,
}) => {
  const [highlightedLabId, setHighlightedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'tec103') {
      setHighlightedLabId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`tec103-lab-card-${highlightTarget.targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      const clearTimer = window.setTimeout(() => {
        setHighlightedLabId((cur) => (cur === highlightTarget.targetId ? null : cur));
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [highlightTarget]);

  const [zRe, setZRe] = useState(1.5);
  const [zIm, setZIm] = useState(1.5);
  const [nPower, setNPower] = useState(3);
  const [nRoot, setNRoot] = useState(4);
  const [qA, setQA] = useState(1);
  const [qB, setQB] = useState(4);
  const [qC, setQC] = useState(13);

  const complexOut = useMemo(
    () => analyzeComplexNumber(zRe, zIm, nPower, nRoot, qA, qB, qC),
    [zRe, zIm, nPower, nRoot, qA, qB, qC]
  );

  const [polarKind, setPolarKind] = useState<PolarCurveKind>('cardioid');
  const [polarA, setPolarA] = useState(2);
  const [thetaMaxDeg, setThetaMaxDeg] = useState(180);
  const [polyA2, setPolyA2] = useState(0.25);
  const [polyA1, setPolyA1] = useState(0.5);
  const [polyA0, setPolyA0] = useState(0.5);
  const [xLow, setXLow] = useState(0);
  const [xHigh, setXHigh] = useState(3);

  const polarVolOut = useMemo(
    () =>
      evaluatePolarAndVolume(
        polarKind,
        polarA,
        thetaMaxDeg,
        polyA2,
        polyA1,
        polyA0,
        xLow,
        xHigh
      ),
    [polarKind, polarA, thetaMaxDeg, polyA2, polyA1, polyA0, xLow, xHigh]
  );

  const [odeA, setOdeA] = useState(1);
  const [odeB, setOdeB] = useState(1.2);
  const [odeC, setOdeC] = useState(4);
  const [forcingAmp, setForcingAmp] = useState(2.5);
  const [forcingAlpha, setForcingAlpha] = useState(-0.5);
  const [odeY0, setOdeY0] = useState(1);
  const [odeYp0, setOdeYp0] = useState(0);
  const [firstP, setFirstP] = useState(2);
  const [firstQ, setFirstQ] = useState(6);
  const [firstY0, setFirstY0] = useState(1);
  const [firstX, setFirstX] = useState(1);

  const ode2Out = useMemo(
    () =>
      analyzeSecondOrderOde(
        odeA,
        odeB,
        odeC,
        forcingAmp,
        forcingAlpha,
        odeY0,
        odeYp0
      ),
    [odeA, odeB, odeC, forcingAmp, forcingAlpha, odeY0, odeYp0]
  );

  const ode1Out = useMemo(
    () => solveFirstOrderLinearOde(firstP, firstQ, firstY0, firstX),
    [firstP, firstQ, firstY0, firstX]
  );

  const [taylorFn, setTaylorFn] = useState<TaylorFunctionKey>('sin');
  const [taylorOrder, setTaylorOrder] = useState(5);
  const [taylorProbe, setTaylorProbe] = useState(1.4);
  const [serA1, setSerA1] = useState(3);
  const [serR, setSerR] = useState(0.5);
  const [serD, setSerD] = useState(2);
  const [serN, setSerN] = useState(6);
  const [lhopCase, setLhopCase] = useState<
    'sin_over_x' | 'exp_poly' | 'one_minus_cos' | 'log_over_x'
  >('exp_poly');
  const [lhopApproach, setLhopApproach] = useState(0.02);

  const taylorOut = useMemo(
    () => evaluateTaylorSeries(taylorFn, taylorOrder, taylorProbe),
    [taylorFn, taylorOrder, taylorProbe]
  );

  const seriesOut = useMemo(
    () => evaluateSeriesAndRatioTest(serA1, serR, serD, serN),
    [serA1, serR, serD, serN]
  );

  const lhopOut = useMemo(
    () => evaluateLhopitalCase(lhopCase, lhopApproach),
    [lhopCase, lhopApproach]
  );

  const maxCoordArgand = Math.max(
    4,
    Math.ceil(
      Math.max(
        complexOut.modulus,
        Math.min(6, complexOut.powerN.rPow),
        ...complexOut.rootsN.map((rt) => Math.hypot(rt.re, rt.im))
      ) * 1.15
    )
  );
  const toArgandSvg = (vx: number, vy: number) => {
    const cx = 210;
    const cy = 155;
    const scale = 125 / maxCoordArgand;
    return {
      sx: cx + vx * scale,
      sy: cy - vy * scale,
    };
  };

  const maxPolarR = Math.max(
    1,
    ...polarVolOut.polarPoints.map((pt) => Math.max(Math.abs(pt.x), Math.abs(pt.y)))
  );
  const toPolarSvg = (vx: number, vy: number) => {
    const cx = 165;
    const cy = 140;
    const scale = 105 / (maxPolarR * 1.15);
    return {
      sx: cx + vx * scale,
      sy: cy - vy * scale,
    };
  };

  const revLo = Math.min(xLow, xHigh);
  const revHi = Math.max(xLow, xHigh);
  const revSpan = Math.max(0.5, revHi - revLo);
  const maxRevY = Math.max(
    1.5,
    ...polarVolOut.curveSamples.map((pt) => Math.abs(pt.y))
  );
  const toRevSvg = (vx: number, vy: number) => {
    const sx = 38 + ((vx - revLo) / revSpan) * 260;
    const sy = 140 - (vy / (maxRevY * 1.18)) * 100;
    return { sx, sy };
  };

  const odeMaxY = Math.max(
    1.5,
    ...ode2Out.samples.map((s) =>
      Math.min(12, Math.max(Math.abs(s.y), Math.abs(s.yc), Math.abs(s.yp)))
    )
  );
  const toOdeSvg = (vx: number, vy: number) => {
    const clampedY = Math.max(-odeMaxY, Math.min(odeMaxY, vy));
    return {
      sx: 45 + (vx / 6) * 510,
      sy: 145 - (clampedY / (odeMaxY * 1.1)) * 115,
    };
  };

  const taylorSpanX = Math.max(0.5, taylorOut.xMax - taylorOut.xMin);
  const taylorMaxY = Math.max(
    2,
    Math.min(
      8,
      Math.max(...taylorOut.curvePoints.map((pt) => Math.abs(pt.exact))) * 1.3
    )
  );
  const toTaylorSvg = (vx: number, vy: number) => {
    const clampedY = Math.max(-taylorMaxY * 1.25, Math.min(taylorMaxY * 1.25, vy));
    return {
      sx: 45 + ((vx - taylorOut.xMin) / taylorSpanX) * 510,
      sy: 145 - (clampedY / (taylorMaxY * 1.3)) * 115,
    };
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            TEC 103 Interactive Engineering Mathematics II Labs
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Visual engineering verification for Argand planes, De Moivre roots, polar sectors,
            volumes of revolution, ODE resonance trajectories, and Taylor convergence.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenTheory('principles')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 self-start whitespace-nowrap shrink-0"
        >
          <BookOpen className="h-3.5 w-3.5 text-orange-700 dark:text-orange-300" />
          <span>Review Proofs &amp; Principles</span>
        </button>
      </div>

      {/* Lab Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {LAB_CATALOG.map((item) => {
          const isActive = activeLab === item.id;
          const isHighlighted = highlightedLabId === item.id;
          return (
            <button
              key={item.id}
              id={`tec103-lab-card-${item.id}`}
              type="button"
              onClick={() => onSelectLab(item.id)}
              className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                isHighlighted
                  ? 'border-orange-700 ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-950 bg-orange-50/70 dark:bg-orange-950/35'
                  : isActive
                  ? 'border-orange-700 bg-orange-50/70 dark:bg-orange-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              }`}
            >
              <div
                className={`text-xs font-bold ${
                  isActive
                    ? 'text-orange-800 dark:text-orange-200'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {item.title}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {item.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* LAB 1: ARGAND PLANE, DE MOIVRE & EULER LAB */}
      {activeLab === Math2LabType.ARGAND_DEMOIVRE && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                <Compass className="h-5 w-5 text-orange-700 dark:text-orange-300" />
                <span>Argand Plane, De Moivre’s Theorem &amp; Principal Complex Log</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Inspect z = x + jy in polar/Euler form, raise zⁿ, plot the n-th roots polygon, and
                verify quadratic conjugate solutions when Δ &lt; 0.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setZRe(1.5);
                setZIm(1.5);
                setNPower(3);
                setNRoot(4);
                setQA(1);
                setQB(4);
                setQC(13);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Complex</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Complex Vector z = x + jy &amp; De Moivre Exponent
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Real part x = Re(z)</span>
                    <span className="font-bold">{zRe.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-3.5}
                    max={3.5}
                    step={0.1}
                    value={zRe}
                    onChange={(e) => setZRe(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Imaginary part y = Im(z)</span>
                    <span className="font-bold">{zIm.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-3.5}
                    max={3.5}
                    step={0.1}
                    value={zIm}
                    onChange={(e) => setZIm(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="block space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Power n (zⁿ)
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={nPower}
                      onChange={(e) => setNPower(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Roots order m (z^(1/m))
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={8}
                      value={nRoot}
                      onChange={(e) => setNRoot(Math.max(2, Math.min(8, Number(e.target.value) || 2)))}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Real-Coefficient Quadratic: ax² + bx + c = 0
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>a</span>
                    <input
                      type="number"
                      value={qA}
                      onChange={(e) => setQA(Number(e.target.value) || 1)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>b</span>
                    <input
                      type="number"
                      value={qB}
                      onChange={(e) => setQB(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>c</span>
                    <input
                      type="number"
                      value={qC}
                      onChange={(e) => setQC(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
                <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums pt-1">
                  Δ = b² − 4ac = {complexOut.quadraticDiscriminant.toFixed(2)} ⇒{' '}
                  <span className="font-bold text-orange-800 dark:text-orange-200">
                    {complexOut.quadraticRoots.join(' , ')}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3">
                <svg
                  viewBox="0 0 420 310"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Argand diagram showing complex vector z and De Moivre roots polygon"
                >
                  <line x1="25" y1="155" x2="395" y2="155" stroke="var(--theme-border)" strokeWidth="1.2" />
                  <line x1="210" y1="15" x2="210" y2="295" stroke="var(--theme-border)" strokeWidth="1.2" />
                  <text x="382" y="148" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                    Re
                  </text>
                  <text x="216" y="26" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                    Im (j)
                  </text>

                  {/* Root modulus circle */}
                  {complexOut.modulus > 0 && (
                    <circle
                      cx={210}
                      cy={155}
                      r={(Math.pow(complexOut.modulus, 1 / nRoot) * 125) / maxCoordArgand}
                      fill="none"
                      stroke="#0284c7"
                      strokeDasharray="4 4"
                      strokeWidth="1.2"
                      opacity={0.75}
                    />
                  )}

                  {/* Polygon connecting nth roots */}
                  {complexOut.rootsN.length >= 2 && (
                    <polygon
                      points={complexOut.rootsN
                        .map((rt) => {
                          const p = toArgandSvg(rt.re, rt.im);
                          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                        })
                        .join(' ')}
                      fill="rgba(2,132,199,0.08)"
                      stroke="#0284c7"
                      strokeWidth="1.6"
                    />
                  )}

                  {/* z vector */}
                  {(() => {
                    const p = toArgandSvg(zRe, zIm);
                    return (
                      <>
                        <line x1={210} y1={155} x2={p.sx} y2={p.sy} stroke="#c2410c" strokeWidth="2.5" />
                        <circle cx={p.sx} cy={p.sy} r={5.5} fill="#c2410c" />
                        <text
                          x={p.sx + 7}
                          y={p.sy - 6}
                          className="fill-orange-800 dark:fill-orange-200 text-[10px] font-mono font-bold"
                        >
                          z
                        </text>
                      </>
                    );
                  })()}

                  {/* nth roots markers */}
                  {complexOut.rootsN.map((rt) => {
                    const p = toArgandSvg(rt.re, rt.im);
                    return (
                      <g key={rt.k}>
                        <circle cx={p.sx} cy={p.sy} r={4} fill="#0284c7" />
                        <text
                          x={p.sx + 5}
                          y={p.sy + 10}
                          className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono"
                        >
                          w{rt.k}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-slate-100">Polar &amp; Euler Form</div>
                  <div>|z| = {complexOut.modulus.toFixed(4)}</div>
                  <div>
                    Arg(z) = {complexOut.argRad.toFixed(4)} rad ({complexOut.argDeg.toFixed(1)}°)
                  </div>
                  <div className="text-orange-800 dark:text-orange-200 font-bold">
                    z = {complexOut.modulus.toFixed(2)} e^(j{complexOut.argRad.toFixed(2)})
                  </div>
                  <div>
                    e^(jθ) = {complexOut.eulerCos.toFixed(3)} + j({complexOut.eulerSin.toFixed(3)})
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    De Moivre z^{nPower} &amp; Ln(z)
                  </div>
                  <div className="text-orange-800 dark:text-orange-200 font-bold">
                    z^{nPower} = {complexOut.powerN.re.toFixed(3)} {complexOut.powerN.im >= 0 ? '+' : '−'} j
                    {Math.abs(complexOut.powerN.im).toFixed(3)}
                  </div>
                  <div>
                    Principal Ln(z) ={' '}
                    {complexOut.principalLog
                      ? `${complexOut.principalLog.re.toFixed(3)} ${complexOut.principalLog.im >= 0 ? '+' : '−'} j${Math.abs(complexOut.principalLog.im).toFixed(3)}`
                      : 'Undefined at z = 0'}
                  </div>
                  <div>Circular: cos θ = (e^(jθ)+e^(−jθ))/2</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAB 2: POLAR SECTORS & VOLUME OF REVOLUTION */}
      {activeLab === Math2LabType.POLAR_AREA_VOLUME && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                <Activity className="h-5 w-5 text-orange-700 dark:text-orange-300" />
                <span>Polar Coordinates Sector Area &amp; Volume of Revolution</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Sweep θ to integrate A = ½∫r² dθ on polar curves, and revolve y(x) = a₂x² + a₁x + a₀
                around the x-axis for disk volume V = π∫y² dx.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPolarKind('cardioid');
                setPolarA(2);
                setThetaMaxDeg(180);
                setPolyA2(0.25);
                setPolyA1(0.5);
                setPolyA0(0.5);
                setXLow(0);
                setXHigh(3);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Integrals</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Polar Panel */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  Polar Sector Sweep: A = ½ ∫₀^θ_max r² dθ
                </span>
                <select
                  value={polarKind}
                  onChange={(e) => setPolarKind(e.target.value as PolarCurveKind)}
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold"
                >
                  <option value="cardioid">Cardioid: r = a(1 + cosθ)</option>
                  <option value="rose2">4-Petal Rose: r = a cos(2θ)</option>
                  <option value="rose3">3-Petal Rose: r = a cos(3θ)</option>
                  <option value="circle_cos">Offset Circle: r = a cos(θ)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Scale a</span>
                    <span className="font-bold">{polarA.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={4}
                    step={0.1}
                    value={polarA}
                    onChange={(e) => setPolarA(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Sweep θ_max</span>
                    <span className="font-bold">{thetaMaxDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={360}
                    step={5}
                    value={thetaMaxDeg}
                    onChange={(e) => setThetaMaxDeg(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
              </div>

              <svg
                viewBox="0 0 330 280"
                className="w-full h-auto rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                role="img"
                aria-label="Polar curve and shaded sector area"
              >
                <line x1="15" y1="140" x2="315" y2="140" stroke="var(--theme-border)" strokeWidth="1" />
                <line x1="165" y1="15" x2="165" y2="265" stroke="var(--theme-border)" strokeWidth="1" />
                <polygon
                  points={polarVolOut.sectorArcPoints
                    .map((pt) => {
                      const s = toPolarSvg(pt.x, pt.y);
                      return `${s.sx.toFixed(1)},${s.sy.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="rgba(194,65,12,0.18)"
                  stroke="none"
                />
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2"
                  points={polarVolOut.polarPoints
                    .map((pt) => {
                      const s = toPolarSvg(pt.x, pt.y);
                      return `${s.sx.toFixed(1)},${s.sy.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              </svg>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs font-mono tabular-nums">
                Swept Polar Area A ={' '}
                <span className="font-bold text-orange-800 dark:text-orange-200">
                  {polarVolOut.polarArea.toFixed(4)} sq. units
                </span>{' '}
                ({(polarVolOut.polarArea / Math.PI).toFixed(3)}π)
              </div>
            </div>

            {/* Planar Area & Volume of Revolution Panel */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Cartesian Area &amp; Disk Volume: y = a₂x² + a₁x + a₀
              </div>

              <div className="grid grid-cols-5 gap-2 text-xs font-mono">
                <label className="space-y-1">
                  <span>a₂</span>
                  <input
                    type="number"
                    step={0.1}
                    value={polyA2}
                    onChange={(e) => setPolyA2(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>a₁</span>
                  <input
                    type="number"
                    step={0.1}
                    value={polyA1}
                    onChange={(e) => setPolyA1(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>a₀</span>
                  <input
                    type="number"
                    step={0.1}
                    value={polyA0}
                    onChange={(e) => setPolyA0(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>x_a</span>
                  <input
                    type="number"
                    step={0.5}
                    value={xLow}
                    onChange={(e) => setXLow(Number(e.target.value) || 0)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
                <label className="space-y-1">
                  <span>x_b</span>
                  <input
                    type="number"
                    step={0.5}
                    value={xHigh}
                    onChange={(e) => setXHigh(Number(e.target.value) || 1)}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                  />
                </label>
              </div>

              <svg
                viewBox="0 0 330 280"
                className="w-full h-auto rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                role="img"
                aria-label="Planar profile and mirrored revolution envelope around x axis"
              >
                <line x1="20" y1="140" x2="315" y2="140" stroke="var(--theme-border)" strokeWidth="1.2" />
                <text x="275" y="133" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
                  Axis (y=0)
                </text>
                {/* Mirrored envelope showing volume of revolution around x-axis */}
                {polarVolOut.curveSamples.length > 1 && (
                  <>
                    <polygon
                      points={[
                        ...polarVolOut.curveSamples.map((pt) => {
                          const p = toRevSvg(pt.x, pt.y);
                          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                        }),
                        ...[...polarVolOut.curveSamples].reverse().map((pt) => {
                          const p = toRevSvg(pt.x, -pt.y);
                          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                        }),
                      ].join(' ')}
                      fill="rgba(2,132,199,0.12)"
                      stroke="none"
                    />
                    <polyline
                      fill="none"
                      stroke="#c2410c"
                      strokeWidth="2.4"
                      points={polarVolOut.curveSamples
                        .map((pt) => {
                          const p = toRevSvg(pt.x, pt.y);
                          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                        })
                        .join(' ')}
                    />
                    <polyline
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                      points={polarVolOut.curveSamples
                        .map((pt) => {
                          const p = toRevSvg(pt.x, -pt.y);
                          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                        })
                        .join(' ')}
                    />
                  </>
                )}
              </svg>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs font-mono tabular-nums">
                <div>
                  Planar Area ∫y dx ={' '}
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {polarVolOut.planarArea.toFixed(4)}
                  </span>
                </div>
                <div>
                  Disk Volume π∫y² dx ={' '}
                  <span className="font-bold text-orange-800 dark:text-orange-200">
                    {polarVolOut.revolutionVolume.toFixed(4)}
                  </span>{' '}
                  ({(polarVolOut.revolutionVolume / Math.PI).toFixed(3)}π)
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAB 3: ODE PHASE, INTEGRATING FACTOR & EULER-CAUCHY */}
      {activeLab === Math2LabType.ODE_PHASE_SOLVER && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                <Grid className="h-5 w-5 text-orange-700 dark:text-orange-300" />
                <span>ODE Integrator: Constant Coefficients, Particular Integral &amp; Euler–Cauchy</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Simulate ay″ + by′ + cy = F₀e^(αx) via RK4 to separate homogeneous transient y_c(x)
                from forced particular integral y_p(x), plus Euler–Cauchy &amp; 1st-order μ(x).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOdeA(1);
                setOdeB(1.2);
                setOdeC(4);
                setForcingAmp(2.5);
                setForcingAlpha(-0.5);
                setOdeY0(1);
                setOdeYp0(0);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset ODE</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  2nd-Order ODE: ay″ + by′ + cy = F₀e^(αx)
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>a</span>
                    <input
                      type="number"
                      step={0.2}
                      value={odeA}
                      onChange={(e) => setOdeA(Number(e.target.value) || 1)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>b</span>
                    <input
                      type="number"
                      step={0.2}
                      value={odeB}
                      onChange={(e) => setOdeB(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>c</span>
                    <input
                      type="number"
                      step={0.5}
                      value={odeC}
                      onChange={(e) => setOdeC(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>Forcing F₀</span>
                    <input
                      type="number"
                      step={0.5}
                      value={forcingAmp}
                      onChange={(e) => setForcingAmp(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Exponent α</span>
                    <input
                      type="number"
                      step={0.25}
                      value={forcingAlpha}
                      onChange={(e) => setForcingAlpha(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>y(0)</span>
                    <input
                      type="number"
                      step={0.5}
                      value={odeY0}
                      onChange={(e) => setOdeY0(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>y′(0)</span>
                    <input
                      type="number"
                      step={0.5}
                      value={odeYp0}
                      onChange={(e) => setOdeYp0(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  1st-Order Linear Integrating Factor: y′ + P·y = Q
                </div>
                <div className="grid grid-cols-4 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>P</span>
                    <input
                      type="number"
                      step={0.5}
                      value={firstP}
                      onChange={(e) => setFirstP(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Q</span>
                    <input
                      type="number"
                      step={0.5}
                      value={firstQ}
                      onChange={(e) => setFirstQ(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>y(0)</span>
                    <input
                      type="number"
                      step={0.5}
                      value={firstY0}
                      onChange={(e) => setFirstY0(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>x</span>
                    <input
                      type="number"
                      step={0.25}
                      value={firstX}
                      onChange={(e) => setFirstX(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
                <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums space-y-0.5">
                  <div>{ode1Out.integratingFactorFormula} · Separable check: {ode1Out.separableCheck}</div>
                  <div className="font-bold text-orange-800 dark:text-orange-200">
                    μ({firstX}) = {ode1Out.muAtX.toFixed(4)} · y({firstX}) = {ode1Out.yAtX.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Trajectory y(x) = y_c(x) + y_p(x) on [0, 6]
                  </span>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-orange-800 dark:text-orange-200 font-semibold">
                      <span className="h-0.5 w-4 bg-orange-700 inline-block" /> Total y(x)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-semibold">
                      <span className="h-0.5 w-4 bg-sky-600 inline-block" /> Particular y_p(x)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-semibold">
                      <span className="h-0.5 w-4 bg-slate-500 inline-block" /> Complementary y_c(x)
                    </span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 580 280"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Second-order ODE total, complementary, and particular trajectory plot"
                >
                  <line x1="45" y1="145" x2="555" y2="145" stroke="var(--theme-border)" strokeWidth="1.2" />
                  <line x1="45" y1="20" x2="45" y2="260" stroke="var(--theme-border)" strokeWidth="1.2" />

                  <polyline
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    points={ode2Out.samples
                      .map((s) => {
                        const p = toOdeSvg(s.x, s.yc);
                        return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="1.8"
                    strokeDasharray="2 3"
                    points={ode2Out.samples
                      .map((s) => {
                        const p = toOdeSvg(s.x, s.yp);
                        return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#c2410c"
                    strokeWidth="2.6"
                    points={ode2Out.samples
                      .map((s) => {
                        const p = toOdeSvg(s.x, s.y);
                        return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs font-mono space-y-1.5 tabular-nums">
                <div className="font-bold text-orange-800 dark:text-orange-200">
                  Regime: {ode2Out.regime} (Δ = {ode2Out.discriminant.toFixed(2)}) · {ode2Out.rootsText}
                </div>
                <div>{ode2Out.complementaryForm}</div>
                <div className="text-sky-800 dark:text-sky-200 font-semibold">{ode2Out.particularForm}</div>
                <div className="pt-1 border-t border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  Euler–Cauchy Companion (ax²y″ + bxy′ + cy = 0): {ode2Out.eulerCauchyCharEq} ⇒{' '}
                  {ode2Out.eulerCauchyRoots}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAB 4: TAYLOR SERIES, CONVERGENCE & L'HOPITAL */}
      {activeLab === Math2LabType.SERIES_TAYLOR_LHOPITAL && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50 flex items-center gap-2">
                <Sigma className="h-5 w-5 text-orange-700 dark:text-orange-300" />
                <span>Taylor/Maclaurin Approximation, Series Tests &amp; L’Hôpital Explorer</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Compare Maclaurin polynomial P_N(x) against f(x) visually, test geometric/power-series
                convergence, and evaluate indeterminate 0/0 or ∞/∞ limits.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTaylorFn('sin');
                setTaylorOrder(5);
                setTaylorProbe(1.4);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Series</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Maclaurin Polynomial P_N(x) Order &amp; Function
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'exp', label: 'e^x' },
                      { id: 'sin', label: 'sin x' },
                      { id: 'cos', label: 'cos x' },
                      { id: 'ln1px', label: 'ln(1+x)' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setTaylorFn(btn.id)}
                      className={`cursor-pointer rounded border px-2 py-1.5 font-mono font-semibold ${
                        taylorFn === btn.id
                          ? 'border-orange-700 bg-orange-700 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Polynomial Order N</span>
                    <span className="font-bold">N = {taylorOrder}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={11}
                    step={1}
                    value={taylorOrder}
                    onChange={(e) => setTaylorOrder(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Probe Point x</span>
                    <span className="font-bold">{taylorProbe.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={taylorOut.xMin + 0.05}
                    max={taylorOut.xMax - 0.05}
                    step={0.05}
                    value={Math.max(taylorOut.xMin + 0.05, Math.min(taylorOut.xMax - 0.05, taylorProbe))}
                    onChange={(e) => setTaylorProbe(Number(e.target.value))}
                    className="w-full accent-orange-700"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  AP / GP Convergence &amp; L’Hôpital Explorer
                </div>
                <div className="grid grid-cols-4 gap-2 font-mono">
                  <label className="space-y-1">
                    <span>a₁</span>
                    <input
                      type="number"
                      value={serA1}
                      onChange={(e) => setSerA1(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>r (GP)</span>
                    <input
                      type="number"
                      step={0.1}
                      value={serR}
                      onChange={(e) => setSerR(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>d (AP)</span>
                    <input
                      type="number"
                      step={0.5}
                      value={serD}
                      onChange={(e) => setSerD(Number(e.target.value) || 0)}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-center tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>N terms</span>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={serN}
                      onChange={(e) => setSerN(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 text-center tabular-nums"
                    />
                  </label>
                </div>
                <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums space-y-0.5">
                  <div>
                    AP S_{serN} = {seriesOut.apSum.toFixed(2)} · GP S_{serN} ={' '}
                    {seriesOut.gpSumFinite.toFixed(4)}
                  </div>
                  <div className="font-bold text-orange-800 dark:text-orange-200">
                    GP Infinite Sum:{' '}
                    {seriesOut.gpConverges && seriesOut.gpInfiniteSum !== null
                      ? `Converges (|r|<1) to ${seriesOut.gpInfiniteSum.toFixed(4)}`
                      : 'Diverges (|r| ≥ 1)'}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={lhopCase}
                      onChange={(e) =>
                        setLhopCase(
                          e.target.value as
                            | 'sin_over_x'
                            | 'exp_poly'
                            | 'one_minus_cos'
                            | 'log_over_x'
                        )
                      }
                      className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono"
                    >
                      <option value="exp_poly">(e^x − 1 − x) / x²</option>
                      <option value="sin_over_x">sin(x) / x</option>
                      <option value="one_minus_cos">(1 − cos x) / x²</option>
                      <option value="log_over_x">ln(x) / x (x→∞)</option>
                    </select>
                    <input
                      type="number"
                      step={0.01}
                      value={lhopApproach}
                      onChange={(e) => setLhopApproach(Number(e.target.value) || 0.01)}
                      className="w-20 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-center font-mono tabular-nums"
                    />
                  </div>
                  <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    Form {lhopOut.indeterminateForm} ⇒ {lhopOut.afterRule} (Numeric:{' '}
                    {lhopOut.numericEval.toFixed(5)})
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Exact f(x) vs. Maclaurin Polynomial P_{taylorOrder}(x)
                  </span>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-semibold">
                      <span className="h-0.5 w-4 bg-sky-600 inline-block" /> Exact f(x)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-orange-800 dark:text-orange-200 font-semibold">
                      <span className="h-0.5 w-4 bg-orange-700 inline-block" /> Taylor P_{taylorOrder}(x)
                    </span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 580 280"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Comparison between exact function and Maclaurin polynomial approximation"
                >
                  <line x1="45" y1="145" x2="555" y2="145" stroke="var(--theme-border)" strokeWidth="1.2" />
                  <line
                    x1={toTaylorSvg(0, 0).sx}
                    y1="20"
                    x2={toTaylorSvg(0, 0).sx}
                    y2="260"
                    stroke="var(--theme-border)"
                    strokeWidth="1.2"
                  />

                  <polyline
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.4"
                    points={taylorOut.curvePoints
                      .map((pt) => {
                        const p = toTaylorSvg(pt.x, pt.exact);
                        return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#c2410c"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                    points={taylorOut.curvePoints
                      .map((pt) => {
                        const p = toTaylorSvg(pt.x, pt.taylor);
                        return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                  {(() => {
                    const pExact = toTaylorSvg(taylorProbe, taylorOut.exactAtProbe);
                    const pApprox = toTaylorSvg(taylorProbe, taylorOut.approxAtProbe);
                    return (
                      <>
                        <line
                          x1={pExact.sx}
                          y1={pExact.sy}
                          x2={pApprox.sx}
                          y2={pApprox.sy}
                          stroke="#d97706"
                          strokeWidth="2"
                        />
                        <circle cx={pExact.sx} cy={pExact.sy} r={4.5} fill="#0284c7" />
                        <circle cx={pApprox.sx} cy={pApprox.sy} r={4.5} fill="#c2410c" />
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs font-mono space-y-1 tabular-nums">
                <div>Series: {taylorOut.polynomialFormula} · Convergence: {taylorOut.radiusText}</div>
                <div className="font-bold text-orange-800 dark:text-orange-200">
                  At x = {taylorProbe.toFixed(2)}: f(x) = {taylorOut.exactAtProbe.toFixed(5)} · P_{taylorOrder}(x) ={' '}
                  {taylorOut.approxAtProbe.toFixed(5)} · |Error| = {taylorOut.absError.toExponential(2)}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
