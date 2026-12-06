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
import { MathLabType } from '../../types/tec101';
import {
  analyzeEigen2x2,
  analyzeMatrix3x3,
  analyzeVectors,
  evaluateCubicSyntheticDivision,
  evaluateSetOperations,
  evaluateTrigAndHyperbolic,
} from '../../utils/tec101Math';

interface MathLabsViewProps {
  activeLab: MathLabType;
  onSelectLab: (lab: MathLabType) => void;
  onOpenTheory: (subTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays') => void;
  highlightTarget?: SearchHighlightTarget | null;
}

const LAB_CATALOG: { id: MathLabType; title: string; subtitle: string }[] = [
  {
    id: MathLabType.SET_POLYNOMIAL,
    title: '1. Set Algebra & Remainder Theorem Lab',
    subtitle: 'Venn De Morgan check & synthetic polynomial division',
  },
  {
    id: MathLabType.TRIG_HYPERBOLIC,
    title: '2. Circular, Hyperbolic & Exp/Log Lab',
    subtitle: 'Compare sin/cos vs sinh/cosh/tanh, e^x & ln(x)',
  },
  {
    id: MathLabType.VECTOR_MECHANICS,
    title: '3. Vector Products, Ratio & Mechanics Lab',
    subtitle: 'Dot/cross geometry, Ratio Theorem & torque τ = r×F',
  },
  {
    id: MathLabType.MATRIX_EIGEN_LU,
    title: '4. Gauss, LU, Cramer & Eigenmodes Lab',
    subtitle: '3×3 row ops, A=LU, inverse & 2×2 eigenvectors',
  },
];

const UNIVERSE = [1, 2, 3, 4, 5, 6, 7, 8];

export const MathLabsView: React.FC<MathLabsViewProps> = ({
  activeLab,
  onSelectLab,
  onOpenTheory,
  highlightTarget,
}) => {
  const [highlightedLabId, setHighlightedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'tec101') {
      setHighlightedLabId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`tec101-lab-card-${highlightTarget.targetId}`)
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

  // Lab 1: Set Algebra & Cubic Remainder/Factor Lab
  const [setAItems, setSetAItems] = useState<number[]>([1, 2, 3, 4]);
  const [setBItems, setSetBItems] = useState<number[]>([3, 4, 5, 6]);
  const [polyA3, setPolyA3] = useState(1);
  const [polyA2, setPolyA2] = useState(-2);
  const [polyA1, setPolyA1] = useState(-5);
  const [polyA0, setPolyA0] = useState(6);
  const [divisorRoot, setDivisorRoot] = useState(1);

  const setResult = useMemo(
    () => evaluateSetOperations(UNIVERSE, setAItems, setBItems),
    [setAItems, setBItems]
  );

  const synResult = useMemo(
    () => evaluateCubicSyntheticDivision(polyA3, polyA2, polyA1, polyA0, divisorRoot),
    [polyA3, polyA2, polyA1, polyA0, divisorRoot]
  );

  const toggleElement = (which: 'A' | 'B', val: number) => {
    const setter = which === 'A' ? setSetAItems : setSetBItems;
    setter((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val].sort((x, y) => x - y)
    );
  };

  // Lab 2: Trig, Hyperbolic & Exp/Log Lab
  const [curveMode, setCurveMode] = useState<'hyperbolic' | 'trig' | 'explog'>('hyperbolic');
  const [cursorX, setCursorX] = useState(1.1);
  const curveEval = useMemo(() => evaluateTrigAndHyperbolic(cursorX), [cursorX]);

  // Lab 3: Vector & Mechanics Lab
  const [ax, setAx] = useState(3);
  const [ay, setAy] = useState(2);
  const [az, setAz] = useState(0);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(4);
  const [bz, setBz] = useState(0);
  const [ratioM, setRatioM] = useState(2);
  const [ratioN, setRatioN] = useState(1);

  const vecOut = useMemo(
    () => analyzeVectors({ x: ax, y: ay, z: az }, { x: bx, y: by, z: bz }, ratioM, ratioN),
    [ax, ay, az, bx, by, bz, ratioM, ratioN]
  );

  // Lab 4: Matrix 3x3 (LU/Gauss/Cramer) & 2x2 Eigen
  const [matA, setMatA] = useState<number[][]>([
    [2, 1, 1],
    [4, 3, 3],
    [8, 7, 9],
  ]);
  const [vecB, setVecB] = useState<number[]>([4, 10, 24]);
  const [e2a, setE2a] = useState(4);
  const [e2b, setE2b] = useState(1);
  const [e2c, setE2c] = useState(2);
  const [e2d, setE2d] = useState(3);

  const matOut = useMemo(() => analyzeMatrix3x3(matA, vecB), [matA, vecB]);
  const eigOut = useMemo(() => analyzeEigen2x2(e2a, e2b, e2c, e2d), [e2a, e2b, e2c, e2d]);

  const updateMatCell = (r: number, c: number, val: number) => {
    setMatA((prev) =>
      prev.map((row, ri) => row.map((cell, ci) => (ri === r && ci === c ? val : cell)))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            TEC 101 Interactive Engineering Mathematics Labs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Visualize De Morgan set duality, polynomial roots, circular vs. hyperbolic curves,
            3D vector torque/projections, LU factorization, and 2×2 eigenvectors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenTheory('essays')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0 whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Proofs &amp; Derivations</span>
        </button>
      </div>

      {/* Lab Picker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {LAB_CATALOG.map((item) => {
          const active = activeLab === item.id;
          const isHighlighted = highlightedLabId === item.id;
          return (
            <button
              key={item.id}
              id={`tec101-lab-card-${item.id}`}
              type="button"
              onClick={() => onSelectLab(item.id)}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-rose-600 bg-rose-50/70 dark:bg-rose-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              } ${
                isHighlighted
                  ? 'ring-2 ring-rose-500 dark:ring-rose-400 ring-offset-1 dark:ring-offset-slate-950'
                  : ''
              }`}
            >
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{item.title}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-2xl transition-all ${
          highlightedLabId === activeLab
            ? 'ring-2 ring-rose-500/80 dark:ring-rose-400/80 ring-offset-2 dark:ring-offset-slate-950 p-1 -m-1'
            : ''
        }`}
      >
        {/* LAB 1: SET ALGEBRA & POLYNOMIAL SYNTHETIC DIVISION */}
        {activeLab === MathLabType.SET_POLYNOMIAL && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* Panel A: Set Operations & Venn */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-start gap-2.5">
                  <Sigma className="h-5 w-5 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                      A. Venn Diagram &amp; De Morgan&apos;s Law Lab
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Toggle integers in Universal Set U = {'{1..8}'} for Sets A and B.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSetAItems([1, 2, 3, 4]);
                    setSetBItems([3, 4, 5, 6]);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <svg viewBox="0 0 420 200" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <rect x="12" y="12" width="396" height="176" rx="10" fill="var(--theme-surface)" stroke="var(--theme-border)" />
                <text x="24" y="30" fontSize="11" fontWeight="bold" fill="var(--theme-muted)" fontFamily="monospace">
                  U = {'{1..8}'} · Outside (A∪B)&apos; = {'{' + setResult.deMorganUnionLHS.join(',') + '}'}
                </text>
                <circle cx="165" cy="108" r="64" fill="rgba(190, 18, 60, 0.14)" stroke="#be123c" strokeWidth="2" />
                <circle cx="255" cy="108" r="64" fill="rgba(2, 132, 199, 0.14)" stroke="#0284c7" strokeWidth="2" />
                <text x="120" y="54" fontSize="11" fontWeight="bold" fill="#be123c" fontFamily="monospace">
                  A − B
                </text>
                <text x="195" y="54" fontSize="11" fontWeight="bold" fill="var(--theme-text)" fontFamily="monospace">
                  A ∩ B
                </text>
                <text x="268" y="54" fontSize="11" fontWeight="bold" fill="#0284c7" fontFamily="monospace">
                  B − A
                </text>
                <text x="135" y="114" textAnchor="middle" fontSize="13" fontWeight="bold" fill="var(--theme-text)" fontFamily="monospace">
                  {setResult.diffAB.join(', ') || '∅'}
                </text>
                <text x="210" y="114" textAnchor="middle" fontSize="13" fontWeight="bold" fill="var(--theme-text)" fontFamily="monospace">
                  {setResult.intersection.join(', ') || '∅'}
                </text>
                <text x="285" y="114" textAnchor="middle" fontSize="13" fontWeight="bold" fill="var(--theme-text)" fontFamily="monospace">
                  {setResult.diffBA.join(', ') || '∅'}
                </text>
              </svg>

              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-rose-700 dark:text-rose-300 w-12">Set A:</span>
                  {UNIVERSE.map((n) => (
                    <button
                      key={`A-${n}`}
                      type="button"
                      onClick={() => toggleElement('A', n)}
                      className={`cursor-pointer rounded border px-2 py-1 font-mono font-semibold ${
                        setAItems.includes(n)
                          ? 'border-rose-600 bg-rose-700 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-sky-700 dark:text-sky-300 w-12">Set B:</span>
                  {UNIVERSE.map((n) => (
                    <button
                      key={`B-${n}`}
                      type="button"
                      onClick={() => toggleElement('B', n)}
                      className={`cursor-pointer rounded border px-2 py-1 font-mono font-semibold ${
                        setBItems.includes(n)
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1 text-xs font-mono">
                <div>A ∪ B = {'{' + setResult.union.join(', ') + '}'}</div>
                <div>A ∩ B = {'{' + setResult.intersection.join(', ') + '}'}</div>
                <div>A&apos; = {'{' + setResult.complementA.join(', ') + '}'} · B&apos; = {'{' + setResult.complementB.join(', ') + '}'}</div>
                <div className="font-bold text-emerald-700 dark:text-emerald-300">
                  De Morgan Check: (A ∪ B)&apos; = A&apos; ∩ B&apos; = {'{' + setResult.deMorganUnionRHS.join(', ') + '}'} {setResult.deMorganVerified ? '✓' : '✗'}
                </div>
              </div>
            </section>

            {/* Panel B: Remainder & Factor Theorem Synthetic Division */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  B. Remainder &amp; Factor Theorem Synthetic Division
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Divide cubic P(x) = a₃x³ + a₂x² + a₁x + a₀ by linear divisor (x − c).
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {[
                  { label: 'a₃ (x³)', val: polyA3, set: setPolyA3 },
                  { label: 'a₂ (x²)', val: polyA2, set: setPolyA2 },
                  { label: 'a₁ (x)', val: polyA1, set: setPolyA1 },
                  { label: 'a₀ (const)', val: polyA0, set: setPolyA0 },
                ].map((c) => (
                  <label key={c.label} className="block space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{c.label}</span>
                    <input
                      type="number"
                      value={c.val}
                      onChange={(e) => c.set(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                    />
                  </label>
                ))}
              </div>

              <label className="block space-y-1 text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Divisor Root c in (x − c)</span>
                  <span className="font-mono tabular-nums text-rose-700 dark:text-rose-300">
                    c = {divisorRoot} ({divisorRoot >= 0 ? `x − ${divisorRoot}` : `x + ${Math.abs(divisorRoot)}`})
                  </span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={1}
                  value={divisorRoot}
                  onChange={(e) => setDivisorRoot(Number(e.target.value))}
                  className="w-full accent-rose-700"
                />
              </label>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs font-mono tabular-nums">
                <div className="font-sans font-bold text-slate-900 dark:text-slate-100">
                  Quotient &amp; Remainder Identity:
                </div>
                <div>
                  Q(x) = {synResult.quotientCoeffs[0]}x² + ({synResult.quotientCoeffs[1]})x + ({synResult.quotientCoeffs[2]})
                </div>
                <div>
                  Remainder R = P({divisorRoot}) = <span className="font-bold">{synResult.remainder}</span>
                </div>
                <div
                  className={`font-sans font-bold pt-1 ${
                    synResult.isFactor
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {synResult.isFactor
                    ? `Factor Theorem Confirmed: P(${divisorRoot}) = 0 ⇒ (x − (${divisorRoot})) divides P(x) cleanly!`
                    : `Not a factor: Remainder R = ${synResult.remainder} ≠ 0.`}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* LAB 2: TRIG, HYPERBOLIC, EXP & LOG */}
        {activeLab === MathLabType.TRIG_HYPERBOLIC && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-start gap-2.5">
                <Activity className="h-5 w-5 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                    Circular Trig vs. Hyperbolic &amp; Exponential/Logarithmic Plotter
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Inspect Even/Odd symmetry, catenary <span className="font-mono">cosh²x − sinh²x = 1</span>, and inverse <span className="font-mono">e^x / ln(x)</span> reflections.
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 self-start">
                {(
                  [
                    { id: 'hyperbolic', label: 'sinh / cosh / tanh' },
                    { id: 'trig', label: 'sin / cos' },
                    { id: 'explog', label: 'e^x & ln(x)' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCurveMode(m.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                      curveMode === m.id ? 'bg-rose-700 text-white' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
                <svg viewBox="0 0 600 250" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <line x1="40" y1="125" x2="560" y2="125" stroke="var(--theme-wire-muted)" strokeWidth="1" />
                  <line x1="300" y1="20" x2="300" y2="230" stroke="var(--theme-wire-muted)" strokeWidth="1" />
                  {(() => {
                    const p1: string[] = [];
                    const p2: string[] = [];
                    const p3: string[] = [];
                    for (let i = 0; i <= 100; i++) {
                      const xVal = -3.2 + (i / 100) * 6.4;
                      const px = 40 + (i / 100) * 520;
                      let y1 = 0;
                      let y2 = 0;
                      let y3: number | null = null;
                      if (curveMode === 'hyperbolic') {
                        y1 = Math.sinh(xVal);
                        y2 = Math.cosh(xVal);
                        y3 = Math.tanh(xVal);
                      } else if (curveMode === 'trig') {
                        y1 = Math.sin(xVal);
                        y2 = Math.cos(xVal);
                      } else {
                        y1 = Math.exp(xVal);
                        y2 = xVal > 0.08 ? Math.log(xVal) : NaN;
                      }
                      const mapY = (v: number) => Math.max(15, Math.min(235, 125 - v * 28));
                      p1.push(`${px.toFixed(1)},${mapY(y1).toFixed(1)}`);
                      if (Number.isFinite(y2)) {
                        p2.push(`${px.toFixed(1)},${mapY(y2).toFixed(1)}`);
                      }
                      if (y3 !== null) {
                        p3.push(`${px.toFixed(1)},${mapY(y3).toFixed(1)}`);
                      }
                    }
                    const curPx = 40 + ((cursorX + 3.2) / 6.4) * 520;
                    return (
                      <>
                        <polyline fill="none" stroke="#be123c" strokeWidth="2.5" points={p1.join(' ')} />
                        <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points={p2.join(' ')} />
                        {p3.length > 0 && (
                          <polyline fill="none" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" points={p3.join(' ')} />
                        )}
                        <line x1={curPx} y1="20" x2={curPx} y2="230" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 3" />
                        <text x={Math.min(490, curPx + 6)} y="34" fontSize="11" fontWeight="bold" fill="#b45309" fontFamily="monospace">
                          x = {cursorX.toFixed(2)}
                        </text>
                      </>
                    );
                  })()}
                  <text x="410" y="242" fontSize="10" fill="#be123c" fontFamily="monospace">
                    {curveMode === 'hyperbolic' ? 'sinh(x)' : curveMode === 'trig' ? 'sin(x)' : 'e^x'}
                  </text>
                  <text x="475" y="242" fontSize="10" fill="#0284c7" fontFamily="monospace">
                    {curveMode === 'hyperbolic' ? 'cosh(x)' : curveMode === 'trig' ? 'cos(x)' : 'ln(x)'}
                  </text>
                  {curveMode === 'hyperbolic' && (
                    <text x="535" y="242" fontSize="10" fill="#0d9488" fontFamily="monospace">
                      tanh(x)
                    </text>
                  )}
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>Evaluation Point (x)</span>
                      <span className="font-mono tabular-nums">{cursorX.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.05}
                      value={cursorX}
                      onChange={(e) => setCursorX(Number(e.target.value))}
                      className="w-full accent-rose-700"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">sinh(x) / cosh(x)</div>
                    <div className="font-bold text-rose-800 dark:text-rose-300 mt-0.5">
                      {curveEval.sinhX.toFixed(3)} / {curveEval.coshX.toFixed(3)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">tanh(x)</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{curveEval.tanhX.toFixed(4)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">sin(x) / cos(x)</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                      {curveEval.sinX.toFixed(3)} / {curveEval.cosX.toFixed(3)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">e^x / ln(x)</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                      {curveEval.expX.toFixed(2)} / {curveEval.lnX !== null ? curveEval.lnX.toFixed(3) : 'undef'}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 text-xs font-mono">
                  cosh²x − sinh²x = {(curveEval.coshX ** 2 - curveEval.sinhX ** 2).toFixed(6)} (exact = 1)
                </div>
              </div>
            </div>
          </section>
        )}

        {/* LAB 3: VECTORS & MECHANICS */}
        {activeLab === MathLabType.VECTOR_MECHANICS && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Compass className="h-5 w-5 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  3D Vector Products, Ratio Theorem &amp; Torque/Work Mechanics Lab
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Adjust vectors <span className="font-mono">a</span> (or lever r) and <span className="font-mono">b</span> (or force F) plus section ratio <span className="font-mono">m:n</span>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
                <svg viewBox="-120 -120 240 240" className="w-full max-h-[300px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <line x1="-115" y1="0" x2="115" y2="0" stroke="var(--theme-border)" strokeWidth="1" />
                  <line x1="0" y1="-115" x2="0" y2="115" stroke="var(--theme-border)" strokeWidth="1" />
                  {(() => {
                    const sc = 16;
                    const axp = ax * sc;
                    const ayp = -ay * sc;
                    const bxp = bx * sc;
                    const byp = -by * sc;
                    const px = vecOut.ratioPoint.x * sc;
                    const py = -vecOut.ratioPoint.y * sc;
                    return (
                      <>
                        {/* Parallelogram spanned by a and b */}
                        <polygon
                          points={`0,0 ${axp},${ayp} ${axp + bxp},${ayp + byp} ${bxp},${byp}`}
                          fill="rgba(190, 18, 60, 0.08)"
                          stroke="var(--theme-border)"
                          strokeDasharray="3 3"
                        />
                        {/* Segment AB & Ratio Point P */}
                        <line x1={axp} y1={ayp} x2={bxp} y2={byp} stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
                        <line x1="0" y1="0" x2={axp} y2={ayp} stroke="#be123c" strokeWidth="2.5" />
                        <line x1="0" y1="0" x2={bxp} y2={byp} stroke="#0284c7" strokeWidth="2.5" />
                        <circle cx={axp} cy={ayp} r="3.5" fill="#be123c" />
                        <circle cx={bxp} cy={byp} r="3.5" fill="#0284c7" />
                        <circle cx={px} cy={py} r="4.5" fill="#0d9488" />
                        <text x={axp + 4} y={ayp - 4} fontSize="10" fontWeight="bold" fill="#be123c" fontFamily="monospace">
                          A({ax},{ay})
                        </text>
                        <text x={bxp + 4} y={byp - 4} fontSize="10" fontWeight="bold" fill="#0284c7" fontFamily="monospace">
                          B({bx},{by})
                        </text>
                        <text x={px + 5} y={py + 12} fontSize="10" fontWeight="bold" fill="#0f766e" fontFamily="monospace">
                          P({vecOut.ratioPoint.x.toFixed(1)},{vecOut.ratioPoint.y.toFixed(1)})
                        </text>
                      </>
                    );
                  })()}
                </svg>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                    <div className="font-sans text-[11px] text-slate-500">a · b (Work)</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50">{vecOut.dot.toFixed(2)}</div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                    <div className="font-sans text-[11px] text-slate-500">Angle θ</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50">{vecOut.angleDeg.toFixed(1)}°</div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
                    <div className="font-sans text-[11px] text-slate-500">|a × b| (Area / |τ|)</div>
                    <div className="font-bold text-rose-700 dark:text-rose-300">{vecOut.crossMag.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4 text-xs">
                <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4">
                  <label className="space-y-1">
                    <span className="font-semibold text-rose-700 dark:text-rose-300">a_x</span>
                    <input type="number" value={ax} onChange={(e) => setAx(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-rose-700 dark:text-rose-300">a_y</span>
                    <input type="number" value={ay} onChange={(e) => setAy(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-rose-700 dark:text-rose-300">a_z</span>
                    <input type="number" value={az} onChange={(e) => setAz(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-sky-700 dark:text-sky-300">b_x</span>
                    <input type="number" value={bx} onChange={(e) => setBx(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-sky-700 dark:text-sky-300">b_y</span>
                    <input type="number" value={by} onChange={(e) => setBy(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-sky-700 dark:text-sky-300">b_z</span>
                    <input type="number" value={bz} onChange={(e) => setBz(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4">
                  <label className="space-y-1">
                    <span className="font-semibold">Ratio m</span>
                    <input type="number" min={1} value={ratioM} onChange={(e) => setRatioM(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Ratio n</span>
                    <input type="number" min={1} value={ratioN} onChange={(e) => setRatioN(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono" />
                  </label>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 font-mono space-y-1.5 tabular-nums">
                  <div>Unit â = ({vecOut.unitA.x.toFixed(3)}, {vecOut.unitA.y.toFixed(3)}, {vecOut.unitA.z.toFixed(3)})</div>
                  <div>Cross a×b = ({vecOut.cross.x.toFixed(2)}, {vecOut.cross.y.toFixed(2)}, {vecOut.cross.z.toFixed(2)})</div>
                  <div>Scalar Proj of a on b = {vecOut.scalarProjAonB.toFixed(3)}</div>
                  <div>Ratio Point P ({ratioM}:{ratioN}) = ({vecOut.ratioPoint.x.toFixed(2)}, {vecOut.ratioPoint.y.toFixed(2)}, {vecOut.ratioPoint.z.toFixed(2)})</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* LAB 4: MATRICES, GAUSS, LU, CRAMER & EIGENMODES */}
        {activeLab === MathLabType.MATRIX_EIGEN_LU && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* 3x3 LU, Gauss, Cramer, Rank */}
            <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Grid className="h-5 w-5 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                    A. 3×3 Determinant, Rank, Cramer, Gauss Row Ops &amp; LU Factorization
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Edit matrix A and vector b to compute rank, inverse, homogeneous nullspace status, and Doolittle A = LU.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                {matA.map((row, r) => (
                  <React.Fragment key={r}>
                    {row.map((val, c) => (
                      <input
                        key={`${r}-${c}`}
                        type="number"
                        value={val}
                        onChange={(e) => updateMatCell(r, c, Number(e.target.value) || 0)}
                        className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center"
                      />
                    ))}
                    <input
                      type="number"
                      value={vecB[r]}
                      onChange={(e) => {
                        const v = Number(e.target.value) || 0;
                        setVecB((prev) => prev.map((item, idx) => (idx === r ? v : item)));
                      }}
                      className="rounded border border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30 px-2 py-1.5 text-center font-bold"
                    />
                  </React.Fragment>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                  <div className="font-sans text-[11px] text-slate-500">det(A)</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50">{matOut.detA.toFixed(3)}</div>
                </div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                  <div className="font-sans text-[11px] text-slate-500">rank(A)</div>
                  <div className="font-bold text-slate-950 dark:text-slate-50">{matOut.rank} / 3</div>
                </div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5 col-span-2">
                  <div className="font-sans text-[11px] text-slate-500">Solution x = [x₁, x₂, x₃]ᵀ</div>
                  <div className="font-bold text-rose-700 dark:text-rose-300">
                    {matOut.solution
                      ? `[${matOut.solution.map((v) => v.toFixed(3)).join(', ')}]`
                      : 'Singular (det = 0)'}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1.5 font-mono">
                <div className="font-sans font-bold text-slate-900 dark:text-slate-100">
                  Homogeneous System Ax = 0: <span className="text-rose-700 dark:text-rose-300">{matOut.homogeneousStatus}</span>
                </div>
                {matOut.luValid && matOut.luL && matOut.luU && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="font-sans text-[11px] font-semibold text-slate-500">Lower Triangular L</div>
                      {matOut.luL.map((row, i) => (
                        <div key={i}>[{row.map((v) => v.toFixed(2)).join(', ')}]</div>
                      ))}
                    </div>
                    <div>
                      <div className="font-sans text-[11px] font-semibold text-slate-500">Upper Triangular U</div>
                      {matOut.luU.map((row, i) => (
                        <div key={i}>[{row.map((v) => v.toFixed(2)).join(', ')}]</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 2x2 Eigenvalue & Eigenvector */}
            <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  B. 2×2 Eigenvalues &amp; Eigenvectors
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Explore characteristic roots <span className="font-mono">det(A − λI) = 0</span>.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <input type="number" value={e2a} onChange={(e) => setE2a(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-center" />
                <input type="number" value={e2b} onChange={(e) => setE2b(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-center" />
                <input type="number" value={e2c} onChange={(e) => setE2c(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-center" />
                <input type="number" value={e2d} onChange={(e) => setE2d(Number(e.target.value) || 0)} className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-center" />
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs font-mono space-y-1.5 tabular-nums">
                <div>trace(A) = {eigOut.trace} · det(A) = {eigOut.det}</div>
                <div className="font-bold text-rose-700 dark:text-rose-300">λ₁ = {eigOut.lambda1Label}</div>
                <div className="font-bold text-sky-700 dark:text-sky-300">λ₂ = {eigOut.lambda2Label}</div>
                {eigOut.v1 && eigOut.v2 && (
                  <>
                    <div>v₁ = [{eigOut.v1[0].toFixed(3)}, {eigOut.v1[1].toFixed(3)}]ᵀ</div>
                    <div>v₂ = [{eigOut.v2[0].toFixed(3)}, {eigOut.v2[1].toFixed(3)}]ᵀ</div>
                  </>
                )}
                <div className="font-sans text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                  {eigOut.homogeneousNullspaceNote}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
