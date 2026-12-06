import React, { useState } from 'react';
import { Compass, Layers } from 'lucide-react';

const FUNCTION_TYPES = [
  {
    name: 'Constant & Step Functions',
    definition: 'f(x) = c  |  u(t) = 0 (t < 0), 1 (t ≥ 0)',
    property: 'Constant has zero slope; Unit Step introduces a jump discontinuity at t = 0.',
    usage: 'Turning on DC sources and switch inputs in circuits & control systems.',
  },
  {
    name: 'Linear & Quadratic Polynomials',
    definition: 'P₁(x) = mx + c  |  P₂(x) = ax² + bx + c',
    property: 'Discriminant Δ = b² − 4ac classifies 2 distinct, repeated, or complex roots.',
    usage: '2nd-order damping ratios and characteristic polynomials.',
  },
  {
    name: 'Even vs. Odd Functions',
    definition: 'Even: f(−x) = f(x)  |  Odd: f(−x) = −f(x)',
    property: 'cos x, cosh x, x² are even; sin x, sinh x, x³ are odd; f = ½[f(x)+f(−x)] + ½[f(x)−f(−x)].',
    usage: 'Halving Fourier integral terms and checking waveform symmetry.',
  },
  {
    name: 'Composite & Inverse Mappings',
    definition: '(f ∘ g)(x) = f(g(x))  |  f⁻¹(f(x)) = x',
    property: 'Inverse exists iff f is bijective (one-to-one and onto); (f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹.',
    usage: 'Inverting logarithmic dB scales, exponential decays, and matrix transforms.',
  },
];

const VECTOR_MATRIX_CHEATSHEET = [
  { topic: 'Unit Vector', formula: 'û = v / |v|', condition: '|v| = √(v_x² + v_y² + v_z²) ≠ 0', meaning: 'Pure direction vector of length 1' },
  { topic: 'Ratio Theorem', formula: 'OP = (n·OA + m·OB)/(m + n)', condition: 'AP : PB = m : n', meaning: 'Internal section division point' },
  { topic: 'Scalar (Dot) Product', formula: 'a · b = |a||b|cosθ', condition: 'a · b = 0 ⇔ a ⊥ b', meaning: 'Work W = F·d & projection' },
  { topic: 'Vector (Cross) Product', formula: '|a × b| = |a||b|sinθ', condition: 'a × b = 0 ⇔ a ∥ b', meaning: 'Parallelogram area & Torque τ = r × F' },
  { topic: 'n×n Matrix Inverse', formula: 'A⁻¹ = adj(A) / det(A)', condition: 'det(A) ≠ 0 (full rank n)', meaning: 'Unique solution x = A⁻¹b' },
  { topic: "Cramer's Rule", formula: 'x_i = det(A_i) / det(A)', condition: 'det(A) ≠ 0', meaning: 'Replace column i with RHS b' },
  { topic: 'Doolittle LU Solve', formula: 'A = L·U ⇒ Ly = b, Ux = y', condition: 'All leading pivots ≠ 0', meaning: 'Re-usable triangular factors' },
  { topic: 'Eigenmodes & Nullspace', formula: 'det(A − λI) = 0 ; Ax = 0', condition: 'Non-trivial x ≠ 0 ⇔ det = 0', meaning: 'Invariant modal axes & stability' },
];

export const MathBenchView: React.FC = () => {
  const [tableTab, setTableTab] = useState<'functions' | 'vectors_matrices'>('functions');

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          TEC 101 Formula Sheet &amp; Structural Reference Bench
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Quick-access engineering reference for polynomial families, function mappings,
          hyperbolic identities, vector mechanics, and linear matrix theorems.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-rose-700 dark:text-rose-300" />
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              {tableTab === 'functions'
                ? 'Functions, Polynomials & Mapping Properties'
                : 'Vector Mechanics & Matrix Algebra Master Table'}
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 self-start">
            <button
              type="button"
              onClick={() => setTableTab('functions')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                tableTab === 'functions'
                  ? 'bg-rose-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              Functions &amp; Mappings
            </button>
            <button
              type="button"
              onClick={() => setTableTab('vectors_matrices')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                tableTab === 'vectors_matrices'
                  ? 'bg-rose-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              Vectors &amp; Matrices
            </button>
          </div>
        </div>

        {tableTab === 'functions' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FUNCTION_TYPES.map((fn) => (
              <div
                key={fn.name}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2"
              >
                <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{fn.name}</div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs font-semibold text-rose-900 dark:text-rose-200">
                  {fn.definition}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{fn.property}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Usage: {fn.usage}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                  <th className="px-3.5 py-2.5 text-left font-bold">Topic</th>
                  <th className="px-3.5 py-2.5 text-left font-bold">Canonical Formula</th>
                  <th className="px-3.5 py-2.5 text-left font-bold">Validity Condition</th>
                  <th className="px-3.5 py-2.5 text-left font-bold">Meaning / Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {VECTOR_MATRIX_CHEATSHEET.map((row) => (
                  <tr key={row.topic} className="bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.topic}</td>
                    <td className="px-3.5 py-2.5 font-mono text-rose-800 dark:text-rose-300 font-semibold">{row.formula}</td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-300">{row.condition}</td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Downstream Bridge Notice */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-rose-700 dark:text-rose-300" />
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            How TEC 101 Powers Upper-Year Engineering Courses
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-teal-800 dark:text-teal-300">3rd Year · ECE 341 EM Waves</div>
            <p className="text-slate-600 dark:text-slate-400">
              Vector dot/cross products drive Poynting vector S = E × H, while 3×3 eigenvalues split ferrite tensor modes μ_±.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-sky-800 dark:text-sky-300">4th Year · ECE 433 Control II</div>
            <p className="text-slate-600 dark:text-slate-400">
              Partial fractions invert Laplace G(s), and eigenvalues/rank govern state-space controllability &amp; pole placement.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-emerald-800 dark:text-emerald-300">4th Year · ECE 471 Power II</div>
            <p className="text-slate-600 dark:text-slate-400">
              LU factorization, Gaussian elimination &amp; matrix inverses solve Y_bus load flow, Z_bus faults, and WLS state estimation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
