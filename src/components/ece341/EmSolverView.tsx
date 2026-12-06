import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { EM_WORKED_EXAMPLES } from '../../data/ece341PracticeData';
import { EM_MODULE_META } from '../../data/ece341SyllabusData';
import { EmFailedAttempt } from '../../types/ece341';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import {
  analyzeFerriteTensor,
  analyzeFresnelInterface,
  analyzeIonizedPlasma,
  analyzeLossyMedium,
} from '../../utils/ece341Simulators';

interface EmSolverViewProps {
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<EmFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type CalcKey = 'skin_depth_calc' | 'plasma_ferrite_calc' | 'fresnel_brewster_calc';

const CALC_TABS: { id: CalcKey; label: string }[] = [
  { id: 'skin_depth_calc', label: '1. Lossy Conductor & Skin Depth Solver' },
  { id: 'plasma_ferrite_calc', label: '2. Plasma ω_p & Ferrite Tensor Solver' },
  { id: 'fresnel_brewster_calc', label: '3. Snell, Fresnel & Brewster Solver' },
];

export const EmSolverView: React.FC<EmSolverViewProps> = ({
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const [activeCalc, setActiveCalc] = useState<CalcKey>(
    (initialCalcId as CalcKey) || 'skin_depth_calc'
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialCalcId === 'skin_depth_calc' ||
      initialCalcId === 'plasma_ferrite_calc' ||
      initialCalcId === 'fresnel_brewster_calc'
    ) {
      setActiveCalc(initialCalcId);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'ece341') {
      setActiveCalc(highlightTarget.targetId as CalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`ece341-calc-btn-${highlightTarget.targetId}`)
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

  // Calc 1: Lossy Conductor & Skin Depth
  const [freqMHz, setFreqMHz] = useState(100);
  const [sigma, setSigma] = useState(5.8e7);
  const [epsR, setEpsR] = useState(1);
  const [muR, setMuR] = useState(1);

  const lossyOut = useMemo(
    () => analyzeLossyMedium(freqMHz * 1e6, sigma, epsR, muR),
    [freqMHz, sigma, epsR, muR]
  );

  // Calc 2: Plasma & Ferrite
  const [neExp11, setNeExp11] = useState(12.4);
  const [waveMHz, setWaveMHz] = useState(15);
  const plasmaOut = useMemo(
    () => analyzeIonizedPlasma(neExp11 * 1e11, waveMHz * 1e6),
    [neExp11, waveMHz]
  );

  const [ferrGHz, setFerrGHz] = useState(10);
  const [ferrH0, setFerrH0] = useState(120);
  const [ferrMs, setFerrMs] = useState(160);
  const [ferrCm, setFerrCm] = useState(2.5);
  const ferrOut = useMemo(
    () => analyzeFerriteTensor(ferrGHz, ferrH0, ferrMs, 12, ferrCm),
    [ferrGHz, ferrH0, ferrMs, ferrCm]
  );

  // Calc 3: Snell & Fresnel
  const [n1Eps, setN1Eps] = useState(1.0);
  const [n2Eps, setN2Eps] = useState(2.25);
  const [incDeg, setIncDeg] = useState(56.31);
  const fresnelOut = useMemo(
    () => analyzeFresnelInterface(n1Eps, n2Eps, incDeg),
    [n1Eps, n2Eps, incDeg]
  );

  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({});
  const [flaggedExamples, setFlaggedExamples] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
          ECE 341 Analytical Solvers &amp; Step-by-Step Worked Examples
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Compute skin depth δ, complex impedance η_c, plasma cutoff f_p, Polder tensor [μ], and
          Fresnel/Brewster coefficients, then drill exam-style worked problems.
        </p>
      </div>

      {/* Interactive Calculator Bench */}
      <section
        className={`rounded-xl border bg-white dark:bg-slate-900 p-5 space-y-5 transition-all ${
          highlightedCalcId === activeCalc
            ? 'border-teal-500 ring-2 ring-teal-500/80 dark:ring-teal-400/80'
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
                id={`ece341-calc-btn-${tab.id}`}
                type="button"
                onClick={() => setActiveCalc(tab.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                } ${
                  isHighlighted
                    ? 'ring-2 ring-teal-500 dark:ring-teal-400 ring-offset-1 dark:ring-offset-slate-900'
                    : ''
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeCalc === 'skin_depth_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Frequency (MHz)</span>
                <input
                  type="number"
                  min={0.001}
                  step={1}
                  value={freqMHz}
                  onChange={(e) => setFreqMHz(Math.max(0.001, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Conductivity σ (S/m)</span>
                <input
                  type="number"
                  min={0}
                  value={sigma}
                  onChange={(e) => setSigma(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Relative ε_r</span>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={epsR}
                  onChange={(e) => setEpsR(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Relative μ_r</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={muR}
                  onChange={(e) => setMuR(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 font-mono"
                />
              </label>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Medium Classification</div>
                <div className="font-sans font-bold text-slate-950 dark:text-slate-50 mt-0.5">{lossyOut.regime}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Loss Tangent σ/(ωε)</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {lossyOut.lossTangent > 1000
                    ? lossyOut.lossTangent.toExponential(2)
                    : lossyOut.lossTangent.toFixed(4)}
                </div>
              </div>
              <div className="rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50 dark:bg-teal-950/40 p-3">
                <div className="font-sans text-[11px] text-teal-800 dark:text-teal-300">Skin Depth δ</div>
                <div className="font-bold text-teal-950 dark:text-teal-100 mt-0.5">
                  {Number.isFinite(lossyOut.skinDepth)
                    ? lossyOut.skinDepth < 1e-3
                      ? `${(lossyOut.skinDepth * 1e6).toFixed(2)} μm`
                      : `${lossyOut.skinDepth.toFixed(4)} m`
                    : '∞'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">α / β</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {lossyOut.alpha.toExponential(2)} / {lossyOut.beta.toExponential(2)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">|η_c| ∠ θ_η</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {lossyOut.etaMag < 1
                    ? `${(lossyOut.etaMag * 1e3).toFixed(2)} mΩ`
                    : `${lossyOut.etaMag.toFixed(2)} Ω`}{' '}
                  ∠ {lossyOut.etaAngleDeg.toFixed(1)}°
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Surface R_s</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {lossyOut.surfaceResistance.toExponential(2)} Ω/sq
                </div>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'plasma_ferrite_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">Ionized Plasma Cutoff Calculator</div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">N_e (× 10¹¹ m⁻³)</span>
                  <input
                    type="number"
                    min={0.1}
                    step={0.5}
                    value={neExp11}
                    onChange={(e) => setNeExp11(Math.max(0.1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Wave Freq (MHz)</span>
                  <input
                    type="number"
                    min={0.1}
                    step={1}
                    value={waveMHz}
                    onChange={(e) => setWaveMHz(Math.max(0.1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                  />
                </label>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 font-mono tabular-nums space-y-1">
                <div>f_p = {(plasmaOut.freqPHz / 1e6).toFixed(3)} MHz (ω_p = {(plasmaOut.omegaP / 1e6).toFixed(2)} Mrad/s)</div>
                <div>ε_r,eff = {plasmaOut.epsRelEff.toFixed(4)} ({plasmaOut.propagating ? 'PROPAGATES' : 'EVANESCENT REFLECT'})</div>
                <div>v_g = {(plasmaOut.groupVelocity / 1e8).toFixed(3)} × 10⁸ m/s</div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">Ferrite Polder Tensor &amp; Faraday Rotation</div>
              <div className="grid grid-cols-4 gap-2">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">f (GHz)</span>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={ferrGHz}
                    onChange={(e) => setFerrGHz(Math.max(0.5, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">H₀ (kA/m)</span>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={ferrH0}
                    onChange={(e) => setFerrH0(Math.max(10, Number(e.target.value) || 10))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">M_s (kA/m)</span>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={ferrMs}
                    onChange={(e) => setFerrMs(Math.max(10, Number(e.target.value) || 10))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">d (cm)</span>
                  <input
                    type="number"
                    min={0.1}
                    step={0.5}
                    value={ferrCm}
                    onChange={(e) => setFerrCm(Math.max(0.1, Number(e.target.value) || 0.5))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                  />
                </label>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 font-mono tabular-nums space-y-1">
                <div>μ/μ₀ = {ferrOut.muRel.toFixed(3)} · κ/μ₀ = {ferrOut.kappaRel.toFixed(3)}</div>
                <div>μ_+/μ₀ = {ferrOut.muPlusRel.toFixed(3)} · μ_−/μ₀ = {ferrOut.muMinusRel.toFixed(3)}</div>
                <div className="font-bold text-teal-800 dark:text-teal-300">Faraday Rotation θ_F = {ferrOut.faradayRotationDeg.toFixed(2)}°</div>
              </div>
            </div>
          </div>
        )}

        {activeCalc === 'fresnel_brewster_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">ε_r1</span>
                <input
                  type="number"
                  min={1}
                  step={0.25}
                  value={n1Eps}
                  onChange={(e) => setN1Eps(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-2 font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">ε_r2</span>
                <input
                  type="number"
                  min={1}
                  step={0.25}
                  value={n2Eps}
                  onChange={(e) => setN2Eps(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-2 font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">θ_i (deg)</span>
                <input
                  type="number"
                  min={0}
                  max={89}
                  step={0.5}
                  value={incDeg}
                  onChange={(e) => setIncDeg(Math.max(0, Math.min(89, Number(e.target.value) || 0)))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-2 font-mono"
                />
              </label>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50 dark:bg-teal-950/40 p-3">
                <div className="font-sans text-[11px] text-teal-800 dark:text-teal-300">Brewster θ_B</div>
                <div className="font-bold text-teal-950 dark:text-teal-100 mt-0.5">
                  {fresnelOut.brewsterAngleDeg.toFixed(2)}°
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Refracted θ_t</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {fresnelOut.thetaTDeg !== null ? `${fresnelOut.thetaTDeg.toFixed(2)}°` : 'TIR'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Γ_⊥ (TE)</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{fresnelOut.gammaPerp.toFixed(4)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Γ_∥ (TM)</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{fresnelOut.gammaPar.toFixed(4)}</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Step-by-Step Worked Examples */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">Worked Exam Problems</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {EM_WORKED_EXAMPLES.map((ex) => {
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
                      <div className="text-xs font-medium text-teal-700 dark:text-teal-300">
                        {EM_MODULE_META[ex.module].shortLabel} · {ex.catRelevance}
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
                      {mastered ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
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
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-2 font-bold text-teal-900 dark:text-teal-200">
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
