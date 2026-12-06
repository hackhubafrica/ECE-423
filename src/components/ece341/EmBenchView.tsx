import React, { useState } from 'react';
import { Compass, Layers } from 'lucide-react';

const MAXWELL_FORMS = [
  {
    name: "Gauss's Law (Div E)",
    differential: '∇ · D = ρ_v   (or ∇ · E = ρ_v / ε)',
    integral: '∮ D · dS = ∫ ρ_v dV = Q_enc',
    phasor: '∇ · D_s = ρ_vs',
    note: 'Electric flux diverging out of any closed volume equals total enclosed free charge.',
  },
  {
    name: "Gauss's Law for Magnetism",
    differential: '∇ · B = 0',
    integral: '∮ B · dS = 0',
    phasor: '∇ · B_s = 0',
    note: 'No magnetic monopoles exist; enables vector potential definition B = ∇ × A.',
  },
  {
    name: "Faraday's Law",
    differential: '∇ × E = −∂B / ∂t',
    integral: '∮ E · dl = −d/dt ∫ B · dS',
    phasor: '∇ × E_s = −jω μ H_s',
    note: 'Time-varying magnetic flux curls a non-conservative electric field around any loop.',
  },
  {
    name: 'Ampère–Maxwell Law (Curl B)',
    differential: '∇ × H = J + ∂D / ∂t',
    integral: '∮ H · dl = I_enc + d/dt ∫ D · dS',
    phasor: '∇ × H_s = (σ + jωε) E_s',
    note: 'Conduction current J plus displacement current ∂D/∂t satisfies ∇·J + ∂ρ/∂t = 0.',
  },
];

const REFERENCE_MEDIA = [
  { name: 'Free Space (Vacuum)', epsR: '1.0', muR: '1.0', sigma: '0', speed: '3.00 × 10⁸ m/s', eta: '376.7 Ω' },
  { name: 'Dry Air (STP)', epsR: '1.0006', muR: '1.0', sigma: '~0', speed: '2.997 × 10⁸ m/s', eta: '376.6 Ω' },
  { name: 'Fused Quartz / Glass', epsR: '3.8', muR: '1.0', sigma: '10⁻¹² S/m', speed: '1.54 × 10⁸ m/s', eta: '193.3 Ω' },
  { name: 'Distilled Water (LF)', epsR: '81.0', muR: '1.0', sigma: '10⁻⁴ S/m', speed: '3.33 × 10⁷ m/s', eta: '41.9 Ω' },
  { name: 'Seawater', epsR: '81.0', muR: '1.0', sigma: '4.0 S/m', speed: 'Dispersive', eta: 'Complex (Lossy)' },
  { name: 'Copper', epsR: '1.0', muR: '1.0', sigma: '5.8 × 10⁷ S/m', speed: '√(2ω/(μσ))', eta: '(1+j)/(σδ) ∠45°' },
  { name: 'Ionosphere F2 Layer', epsR: '1 − (ω_p/ω)²', muR: '1.0', sigma: '0 (lossless)', speed: 'v_p = c/√ε_eff', eta: 'η₀/√ε_eff' },
  { name: 'Biased Microwave Ferrite', epsR: '~12–15', muR: 'Tensor [μ]', sigma: '~10⁻⁶ S/m', speed: 'Mode-split β_±', eta: 'Gyrotropic' },
];

export const EmBenchView: React.FC = () => {
  const [formTab, setFormTab] = useState<'diff' | 'int' | 'phasor'>('diff');

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          ECE 341 Field Equations &amp; Electromagnetic Media Reference Bench
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Compare Maxwell&apos;s equations in differential, integral, and time-harmonic phasor forms
          alongside wave constants for dielectrics, conductors, plasma, and ferrites.
        </p>
      </div>

      {/* Maxwell Forms Switcher */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-teal-700 dark:text-teal-300" />
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Maxwell&apos;s Four Equations Across Formulations
            </h2>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 self-start">
            {(
              [
                { id: 'diff', label: 'Point / Differential' },
                { id: 'int', label: 'Integral Form' },
                { id: 'phasor', label: 'Phasor (e^jωt)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFormTab(t.id)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  formTab === t.id
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAXWELL_FORMS.map((eq) => (
            <div key={eq.name} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{eq.name}</div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm font-semibold text-teal-900 dark:text-teal-200">
                {formTab === 'diff'
                  ? eq.differential
                  : formTab === 'int'
                  ? eq.integral
                  : eq.phasor}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{eq.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Media Reference Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-teal-700 dark:text-teal-300" />
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Electromagnetic Constants &amp; Wave Parameters by Medium
          </h2>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                <th className="px-3.5 py-2.5 text-left font-bold">Medium</th>
                <th className="px-3.5 py-2.5 text-left font-bold">Relative ε_r</th>
                <th className="px-3.5 py-2.5 text-left font-bold">Relative μ_r</th>
                <th className="px-3.5 py-2.5 text-left font-bold">Conductivity σ</th>
                <th className="px-3.5 py-2.5 text-left font-bold">Phase Speed v_p</th>
                <th className="px-3.5 py-2.5 text-left font-bold">Intrinsic η</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {REFERENCE_MEDIA.map((row) => (
                <tr key={row.name} className="bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.name}</td>
                  <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-700 dark:text-slate-300">{row.epsR}</td>
                  <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-700 dark:text-slate-300">{row.muR}</td>
                  <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-700 dark:text-slate-300">{row.sigma}</td>
                  <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-800 dark:text-slate-200">{row.speed}</td>
                  <td className="px-3.5 py-2.5 font-mono tabular-nums text-teal-800 dark:text-teal-300 font-semibold">
                    {row.eta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
