import React, { useState } from 'react';
import { Compass, Layers } from 'lucide-react';

const COMPLEX_AND_SERIES_CARDS = [
  {
    name: "Euler's Identity & Circular Exponentials",
    definition: 'e^(jθ) = cosθ + jsinθ  |  cosθ = ½(e^(jθ)+e^(−jθ))  |  sinθ = (e^(jθ)−e^(−jθ))/(2j)',
    property: 'Multiplying by e^(jθ) rotates by θ; De Moivre extracts n distinct roots separated by 2π/n.',
    usage: 'AC phasor impedance, modulated RF carriers, and sinusoidal ODE steady states.',
  },
  {
    name: 'Complex Logarithm (Multi-Valued & Principal)',
    definition: 'Ln(z) = ln|z| + j Arg(z) ,  Arg ∈ (−π, π]  ;  ln(z) = ln|z| + j(θ + 2πk)',
    property: 'Turns negative real and complex values into explicit real magnitude + imaginary angle.',
    usage: 'Solving e^z = w, transmission-line propagation γ = α + jβ, and Bode phase.',
  },
  {
    name: 'Maclaurin & Taylor Series Expansions',
    definition: 'e^x = Σ xⁿ/n!  |  sin x = Σ (−1)ⁿ x^(2n+1)/(2n+1)!  |  ln(1+x) = Σ (−1)^(n−1) xⁿ/n',
    property: 'Power series converge inside |x − a| < R where R = lim |c_n / c_{n+1}|.',
    usage: 'Small-angle linearization, L’Hôpital shortcuts, and state-transition e^(At) matrices.',
  },
  {
    name: "Leibnitz's Theorem & L'Hôpital's Rule",
    definition: '(uv)^(n) = Σ C(n,k) u^(n−k) v^(k)  |  lim f/g (0/0 or ∞/∞) = lim f′/g′',
    property: 'Choose polynomial factor as v so higher derivatives v^(k) vanish rapidly.',
    usage: 'Resolving 0/0 limits and power-series recurrence relations for differential equations.',
  },
];

const ODE_AND_INTEGRAL_CHEATSHEET = [
  {
    topic: 'Planar Area & Volume of Revolution',
    formula: 'A = ∫_a^b |f(x)−g(x)| dx  ;  V_x = π ∫_a^b y² dx',
    condition: 'Disk/Washer orthogonal to axis of rotation',
    meaning: 'Cross-sectional area πy² integrated along rotation axis',
  },
  {
    topic: 'Polar Sector Area',
    formula: 'A = ½ ∫_{θ₁}^{θ₂} [r(θ)]² dθ',
    condition: 'Sweep θ without overlapping negative lobes',
    meaning: 'Sum of infinitesimal triangular sector wedges',
  },
  {
    topic: '1st-Order Separable ODE',
    formula: '∫ (1/g(y)) dy = ∫ f(x) dx + C',
    condition: 'Right-hand side factors cleanly into f(x)·g(y)',
    meaning: 'Direct separation of dependent and independent variables',
  },
  {
    topic: '1st-Order Linear Integrating Factor',
    formula: 'μ(x) = e^{∫ P(x)dx} ,  μy = ∫ μ(x)Q(x) dx + C',
    condition: "Normalized y' + P(x)y = Q(x)",
    meaning: 'Turns left-hand side into exact derivative (μy)′',
  },
  {
    topic: '2nd-Order Constant Coeff (y_c + y_p)',
    formula: 'ar² + br + c = 0 ;  y_p = x^s · trial(g)',
    condition: 's = multiplicity of forcing root in auxiliary eqn',
    meaning: 'Superposition of natural damping modes + forced response',
  },
  {
    topic: 'Euler–Cauchy (Alar–Cauchy) ODE',
    formula: 'a m(m−1) + bm + c = 0  (x = e^t)',
    condition: 'Variable coefficients ax²y′′ + bxy′ + cy = g(x)',
    meaning: 'Repeated root uses ln(x): (C₁ + C₂ ln x)x^m',
  },
];

export const Math2BenchView: React.FC = () => {
  const [tableTab, setTableTab] = useState<'complex_series' | 'odes_integrals'>('complex_series');

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          TEC 103 Formula Sheet &amp; Analytical Reference Bench
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Quick-access engineering reference for Euler&apos;s formula, De Moivre roots, complex logs,
          polar sector &amp; volume integrals, ODE templates, Taylor series, Leibnitz, and L&apos;Hôpital.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-orange-700 dark:text-orange-300" />
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              {tableTab === 'complex_series'
                ? 'Complex Analysis, Taylor Series & Limit Theorems'
                : 'Polar Integration & Differential Equations Master Table'}
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 self-start">
            <button
              type="button"
              onClick={() => setTableTab('complex_series')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                tableTab === 'complex_series'
                  ? 'bg-orange-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              Complex &amp; Series
            </button>
            <button
              type="button"
              onClick={() => setTableTab('odes_integrals')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                tableTab === 'odes_integrals'
                  ? 'bg-orange-700 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              Integrals &amp; ODEs
            </button>
          </div>
        </div>

        {tableTab === 'complex_series' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COMPLEX_AND_SERIES_CARDS.map((card) => (
              <div
                key={card.name}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2"
              >
                <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{card.name}</div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs font-semibold text-orange-900 dark:text-orange-200">
                  {card.definition}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{card.property}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Usage: {card.usage}</p>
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
                  <th className="px-3.5 py-2.5 text-left font-bold">Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {ODE_AND_INTEGRAL_CHEATSHEET.map((row) => (
                  <tr key={row.topic} className="bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.topic}</td>
                    <td className="px-3.5 py-2.5 font-mono text-orange-800 dark:text-orange-300 font-semibold">{row.formula}</td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-300">{row.condition}</td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-orange-700 dark:text-orange-300" />
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            How TEC 103 Powers Upper-Year Electrical &amp; Control Engineering
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-teal-800 dark:text-teal-300">3rd Yr · ECE 341 EM Waves</div>
            <p className="text-slate-600 dark:text-slate-400">
              Euler complex exponentials e^(jωt−γz) convert wave PDEs into complex skin depth and Fresnel phasors.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-sky-800 dark:text-sky-300">4th Yr · ECE 423 Comms</div>
            <p className="text-slate-600 dark:text-slate-400">
              Exponential circular functions and complex envelopes define QAM constellations and Fourier spectra.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-sky-800 dark:text-sky-300">4th Yr · ECE 433 Control</div>
            <p className="text-slate-600 dark:text-slate-400">
              Constant-coeff auxiliary roots classify overdamped vs. underdamped closed-loop responses.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
            <div className="font-bold text-emerald-800 dark:text-emerald-300">4th Yr · ECE 471 Power</div>
            <p className="text-slate-600 dark:text-slate-400">
              De Moivre 1∠120° phasors and trapezoidal ODE integration power sequence networks and EMTP transients.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
