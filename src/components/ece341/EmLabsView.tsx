import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  Radio,
  RotateCcw,
  Waves,
  Zap,
} from 'lucide-react';
import { EM_MATERIAL_PRESETS } from '../../data/ece341PracticeData';
import { EmLabType } from '../../types/ece341';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import {
  analyzeFerriteTensor,
  analyzeFresnelInterface,
  analyzeIonizedPlasma,
  analyzeLossyMedium,
  analyzeWavePolarization,
  C0,
  ETA0,
} from '../../utils/ece341Simulators';

interface EmLabsViewProps {
  activeLab: EmLabType;
  onSelectLab: (lab: EmLabType) => void;
  onOpenTheory: (subTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays') => void;
  highlightTarget?: SearchHighlightTarget | null;
}

const LAB_CATALOG: { id: EmLabType; title: string; subtitle: string }[] = [
  {
    id: EmLabType.MAXWELL_POTENTIALS,
    title: '1. Maxwell, Retarded Potentials & TEM Wave',
    subtitle: 'Lorenz condition, causal delay R/v & orthogonal E/H',
  },
  {
    id: EmLabType.CONDUCTOR_SKIN_DEPTH,
    title: '2. Lossy Media & Skin Depth Lab',
    subtitle: 'Loss tangent σ/(ωε), α, β, δ & 45° impedance lag',
  },
  {
    id: EmLabType.PLASMA_FERRITE,
    title: '3. Ionized Plasma & Ferrite Tensor Lab',
    subtitle: 'Plasma frequency ω_p cutoff & Polder [μ] Faraday rotation',
  },
  {
    id: EmLabType.FRESNEL_POLARIZATION,
    title: '4. Snell, Fresnel, Brewster & Polarization',
    subtitle: 'Oblique reflection Γ_∥/Γ_⊥, θ_B, TIR & polarization ellipse',
  },
];

function formatLength(meters: number): string {
  if (!Number.isFinite(meters)) return '∞ (Lossless)';
  if (meters >= 1) return `${meters.toFixed(3)} m`;
  if (meters >= 1e-3) return `${(meters * 1e3).toFixed(3)} mm`;
  return `${(meters * 1e6).toFixed(2)} μm`;
}

export const EmLabsView: React.FC<EmLabsViewProps> = ({
  activeLab,
  onSelectLab,
  onOpenTheory,
  highlightTarget,
}) => {
  const [highlightedLabId, setHighlightedLabId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === 'ece341') {
      setHighlightedLabId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`ece341-lab-card-${highlightTarget.targetId}`)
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

  // Lab 1: Maxwell & Retarded Potential State
  const [waveFreqMHz, setWaveFreqMHz] = useState(150);
  const [observerDistM, setObserverDistM] = useState(4.5);
  const [waveEpsR, setWaveEpsR] = useState(1.0);
  const [wavePhaseDeg, setWavePhaseDeg] = useState(0);

  const lab1Metrics = useMemo(() => {
    const v = C0 / Math.sqrt(waveEpsR);
    const fHz = waveFreqMHz * 1e6;
    const lambda = v / fHz;
    const beta = (2 * Math.PI) / lambda;
    const delayNs = (observerDistM / v) * 1e9;
    const eta = ETA0 / Math.sqrt(waveEpsR);
    const e0 = 100;
    const h0 = e0 / eta;
    const sAvg = (e0 * e0) / (2 * eta);
    return { v, lambda, beta, delayNs, eta, e0, h0, sAvg };
  }, [waveFreqMHz, observerDistM, waveEpsR]);

  // Lab 2: Lossy Media & Skin Depth State
  const [matPresetId, setMatPresetId] = useState('copper');
  const [condFreqExp, setCondFreqExp] = useState(7); // 10^7 Hz = 10 MHz
  const [customSigma, setCustomSigma] = useState(5.8e7);
  const [customEpsR, setCustomEpsR] = useState(1);

  const handleSelectMaterial = (id: string) => {
    setMatPresetId(id);
    const found = EM_MATERIAL_PRESETS.find((m) => m.id === id);
    if (found) {
      setCustomSigma(found.sigma);
      setCustomEpsR(found.epsR);
    }
  };

  const condFreqHz = Math.pow(10, condFreqExp);
  const lossyMetrics = useMemo(
    () => analyzeLossyMedium(condFreqHz, customSigma, customEpsR, 1),
    [condFreqHz, customSigma, customEpsR]
  );

  // Lab 3: Plasma & Ferrite Tensor State
  const [neScaled, setNeScaled] = useState(12.4); // * 1e11 m^-3
  const [plasmaFreqMHz, setPlasmaFreqMHz] = useState(15);
  const plasmaRes = useMemo(
    () => analyzeIonizedPlasma(neScaled * 1e11, plasmaFreqMHz * 1e6),
    [neScaled, plasmaFreqMHz]
  );

  const [ferriteFreqGHz, setFerriteFreqGHz] = useState(10);
  const [ferriteH0, setFerriteH0] = useState(120); // kA/m
  const [ferriteMs, setFerriteMs] = useState(160); // kA/m
  const [ferriteThicknessCm, setFerriteThicknessCm] = useState(2.5);
  const ferriteRes = useMemo(
    () => analyzeFerriteTensor(ferriteFreqGHz, ferriteH0, ferriteMs, 12, ferriteThicknessCm),
    [ferriteFreqGHz, ferriteH0, ferriteMs, ferriteThicknessCm]
  );

  // Lab 4: Snell, Fresnel, Brewster & Polarization State
  const [epsR1, setEpsR1] = useState(1.0);
  const [epsR2, setEpsR2] = useState(2.25);
  const [thetaIDeg, setThetaIDeg] = useState(56.3);
  const [polEx, setPolEx] = useState(1.0);
  const [polEy, setPolEy] = useState(1.0);
  const [polDeltaPhi, setPolDeltaPhi] = useState(-90);

  const fresnelRes = useMemo(
    () => analyzeFresnelInterface(epsR1, epsR2, thetaIDeg),
    [epsR1, epsR2, thetaIDeg]
  );

  const polRes = useMemo(
    () => analyzeWavePolarization(polEx, polEy, polDeltaPhi),
    [polEx, polEy, polDeltaPhi]
  );

  const fresnelCurvePoints = useMemo(() => {
    const ptsPar: string[] = [];
    const ptsPerp: string[] = [];
    for (let deg = 0; deg <= 89; deg += 2) {
      const r = analyzeFresnelInterface(epsR1, epsR2, deg);
      const x = 40 + (deg / 90) * 320;
      const yPar = 175 - Math.abs(r.gammaPar) * 145;
      const yPerp = 175 - Math.abs(r.gammaPerp) * 145;
      ptsPar.push(`${x.toFixed(1)},${yPar.toFixed(1)}`);
      ptsPerp.push(`${x.toFixed(1)},${yPerp.toFixed(1)}`);
    }
    return { ptsPar: ptsPar.join(' '), ptsPerp: ptsPerp.join(' ') };
  }, [epsR1, epsR2]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
            ECE 341 Interactive Electromagnetic Wave Labs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Simulate retarded potentials, conductor skin depth, ionized plasma cutoff, ferrite
            Polder tensors, Brewster angle extinction, and wave polarization ellipses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenTheory('essays')}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0 whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Derivations &amp; Essays</span>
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
              id={`ece341-lab-card-${item.id}`}
              type="button"
              onClick={() => onSelectLab(item.id)}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
              } ${
                isHighlighted
                  ? 'ring-2 ring-teal-500 dark:ring-teal-400 ring-offset-1 dark:ring-offset-slate-950'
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
            ? 'ring-2 ring-teal-500/80 dark:ring-teal-400/80 ring-offset-2 dark:ring-offset-slate-950 p-1 -m-1'
            : ''
        }`}
      >

      {/* LAB 1: MAXWELL & RETARDED POTENTIALS */}
      {activeLab === EmLabType.MAXWELL_POTENTIALS && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Waves className="h-5 w-5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Retarded Potentials, Lorenz Gauge &amp; TEM Plane Wave Propagation
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Observe how source disturbances at <span className="font-mono">z = 0</span> reach
                  an observer at distance <span className="font-mono">R</span> after retarded delay{' '}
                  <span className="font-mono">R/v</span>, with orthogonal{' '}
                  <span className="font-mono">E ⟂ H ⟂ k</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setWaveFreqMHz(150);
                setObserverDistM(4.5);
                setWaveEpsR(1.0);
                setWavePhaseDeg(0);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 self-start"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SVG TEM Wave + Retarded Observer */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>TEM Orthogonal Field Wavefront (+z propagation)</span>
                <span className="font-mono tabular-nums text-teal-800 dark:text-teal-300">
                  λ = {lab1Metrics.lambda.toFixed(2)} m · v_p = {(lab1Metrics.v / 1e8).toFixed(2)}×10⁸ m/s
                </span>
              </div>

              <svg viewBox="0 0 640 260" className="w-full h-auto bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                {/* z-axis */}
                <line x1="40" y1="145" x2="600" y2="145" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />
                <text x="606" y="149" fontSize="11" fill="var(--theme-muted)" fontFamily="monospace">
                  +z
                </text>
                {/* Source antenna at z=0 */}
                <line x1="40" y1="75" x2="40" y2="215" stroke="var(--theme-wire)" strokeWidth="3" />
                <text x="20" y="238" fontSize="10" fill="var(--theme-text)" fontFamily="monospace">
                  Source J(0, t′)
                </text>

                {/* E-field wave (vertical, sky) and H-field wave (oblique depth, amber) */}
                {Array.from({ length: 46 }, (_, idx) => {
                  const zFrac = idx / 45;
                  const x = 50 + zFrac * 520;
                  const zMeters = zFrac * 6.0;
                  const phi =
                    (wavePhaseDeg * Math.PI) / 180 - lab1Metrics.beta * zMeters;
                  const amp = Math.cos(phi);
                  const eTop = 145 - amp * 68;
                  const hx = x - amp * 26;
                  const hy = 145 + amp * 26;
                  return (
                    <g key={idx}>
                      <line
                        x1={x}
                        y1={145}
                        x2={x}
                        y2={eTop}
                        stroke="#0284c7"
                        strokeWidth="1.5"
                        opacity="0.7"
                      />
                      <line
                        x1={x}
                        y1={145}
                        x2={hx}
                        y2={hy}
                        stroke="#d97706"
                        strokeWidth="1.5"
                        opacity="0.75"
                      />
                    </g>
                  );
                })}

                {/* Observer marker */}
                {(() => {
                  const obsX = 50 + (observerDistM / 6.0) * 520;
                  return (
                    <g>
                      <line
                        x1={obsX}
                        y1="30"
                        x2={obsX}
                        y2="230"
                        stroke="#0d9488"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={Math.min(520, obsX - 28)}
                        y="22"
                        fontSize="11"
                        fontWeight="bold"
                        fill="#0f766e"
                        fontFamily="monospace"
                      >
                        Observer R={observerDistM.toFixed(1)}m
                      </text>
                    </g>
                  );
                })()}

                {/* Legend */}
                <text x="430" y="242" fontSize="10" fill="#0284c7" fontFamily="monospace">
                  E-field (vertical)
                </text>
                <text x="535" y="242" fontSize="10" fill="#d97706" fontFamily="monospace">
                  H-field (⊥)
                </text>
              </svg>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Retarded Delay (R/v)</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lab1Metrics.delayNs.toFixed(2)} ns
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Intrinsic η</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lab1Metrics.eta.toFixed(1)} Ω
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">H₀ (for E₀=100 V/m)</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lab1Metrics.h0.toFixed(3)} A/m
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Poynting S_avg</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lab1Metrics.sAvg.toFixed(2)} W/m²
                  </div>
                </div>
              </div>
            </div>

            {/* Sliders & Governing Equations */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3.5">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Wave Frequency (f)</span>
                    <span className="font-mono tabular-nums">{waveFreqMHz} MHz</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={5}
                    value={waveFreqMHz}
                    onChange={(e) => setWaveFreqMHz(Number(e.target.value))}
                    className="w-full accent-teal-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Observer Distance (R)</span>
                    <span className="font-mono tabular-nums">{observerDistM.toFixed(1)} m</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={6.0}
                    step={0.1}
                    value={observerDistM}
                    onChange={(e) => setObserverDistM(Number(e.target.value))}
                    className="w-full accent-teal-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Dielectric Permittivity (ε_r)</span>
                    <span className="font-mono tabular-nums">{waveEpsR.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={9.0}
                    step={0.25}
                    value={waveEpsR}
                    onChange={(e) => setWaveEpsR(Number(e.target.value))}
                    className="w-full accent-teal-700"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Source Time Phase (ωt)</span>
                    <span className="font-mono tabular-nums">{wavePhaseDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={10}
                    value={wavePhaseDeg}
                    onChange={(e) => setWavePhaseDeg(Number(e.target.value))}
                    className="w-full accent-teal-700"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs space-y-2">
                <div className="font-bold text-slate-900 dark:text-slate-100">Lorenz Gauge &amp; Non-Homogeneous Wave Laws</div>
                <div className="font-mono text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 rounded p-2.5 space-y-1">
                  <div>∇·A + με ∂V/∂t = 0 (Lorenz Condition)</div>
                  <div>∇²A − με ∂²A/∂t² = −μJ(r′, t − R/v)</div>
                  <div>∇²V − με ∂²V/∂t² = −ρ(r′, t − R/v)/ε</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAB 2: CONDUCTING MEDIA & SKIN DEPTH */}
      {activeLab === EmLabType.CONDUCTOR_SKIN_DEPTH && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Zap className="h-5 w-5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  Conducting Media Attenuation &amp; Skin Depth (δ) Visualizer
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Explore loss tangent <span className="font-mono">σ/(ωε)</span> transitions from
                  lossless dielectrics to good conductors where E leads H by 45° and decays as{' '}
                  <span className="font-mono">e^(−z/δ)</span>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {EM_MATERIAL_PRESETS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMaterial(m.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap ${
                    matPresetId === m.id
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  {m.name.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SVG Decay Curve */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-slate-800 dark:text-slate-200">
                  Exponential Envelope e^(−αz) &amp; Skin Depth Marker
                </span>
                <span className="font-mono text-teal-800 dark:text-teal-300">
                  Regime: {lossyMetrics.regime}
                </span>
              </div>

              <svg viewBox="0 0 600 230" className="w-full h-auto bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <line x1="50" y1="190" x2="560" y2="190" stroke="#94a3b8" strokeWidth="1" />
                <line x1="50" y1="25" x2="50" y2="190" stroke="#94a3b8" strokeWidth="1" />
                {/* 1/e horizontal marker */}
                <line x1="50" y1={190 - 150 * Math.exp(-1)} x2="560" y2={190 - 150 * Math.exp(-1)} stroke="var(--theme-border)" strokeDasharray="4 4" />
                <text x="12" y={194 - 150 * Math.exp(-1)} fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                  36.8%
                </text>
                <text x="16" y="42" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                  100%
                </text>

                {/* Envelope curve across 0..5 delta */}
                {(() => {
                  const envPts: string[] = [];
                  const wavePts: string[] = [];
                  const hasDecay = Number.isFinite(lossyMetrics.skinDepth);
                  for (let i = 0; i <= 100; i++) {
                    const u = (i / 100) * 5; // in units of delta (or cycles if lossless)
                    const x = 50 + (i / 100) * 500;
                    const env = hasDecay ? Math.exp(-u) : 1;
                    const yEnv = 190 - env * 150;
                    envPts.push(`${x.toFixed(1)},${yEnv.toFixed(1)}`);
                    const yWave = 190 - (0.5 + 0.5 * Math.cos(u * 2 * Math.PI) * env) * 150;
                    wavePts.push(`${x.toFixed(1)},${yWave.toFixed(1)}`);
                  }
                  const deltaX = 50 + (1 / 5) * 500;
                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth="2.5"
                        points={envPts.join(' ')}
                      />
                      <polyline
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="1.5"
                        opacity="0.7"
                        points={wavePts.join(' ')}
                      />
                      {hasDecay && (
                        <>
                          <line
                            x1={deltaX}
                            y1="25"
                            x2={deltaX}
                            y2="190"
                            stroke="#d97706"
                            strokeWidth="2"
                            strokeDasharray="4 3"
                          />
                          <text
                            x={deltaX + 6}
                            y="38"
                            fontSize="11"
                            fontWeight="bold"
                            fill="#b45309"
                            fontFamily="monospace"
                          >
                            z = δ ({formatLength(lossyMetrics.skinDepth)})
                          </text>
                        </>
                      )}
                    </>
                  );
                })()}
                <text x="480" y="212" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                  Depth (0 → 5δ)
                </text>
              </svg>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Skin Depth (δ)</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {formatLength(lossyMetrics.skinDepth)}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Loss Tangent σ/(ωε)</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lossyMetrics.lossTangent >= 1000
                      ? lossyMetrics.lossTangent.toExponential(2)
                      : lossyMetrics.lossTangent.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Impedance η_c</div>
                  <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                    {lossyMetrics.etaMag < 1
                      ? `${(lossyMetrics.etaMag * 1e3).toFixed(2)} mΩ`
                      : `${lossyMetrics.etaMag.toFixed(2)} Ω`}{' '}
                    ∠ {lossyMetrics.etaAngleDeg.toFixed(1)}°
                  </div>
                </div>
              </div>
            </div>

            {/* Sliders & Parameters */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Frequency (f)</span>
                  <span className="font-mono tabular-nums">
                    {condFreqHz >= 1e9
                      ? `${(condFreqHz / 1e9).toFixed(2)} GHz`
                      : condFreqHz >= 1e6
                      ? `${(condFreqHz / 1e6).toFixed(2)} MHz`
                      : `${(condFreqHz / 1e3).toFixed(1)} kHz`}
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={10}
                  step={0.25}
                  value={condFreqExp}
                  onChange={(e) => setCondFreqExp(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Conductivity σ (S/m)</span>
                  <input
                    type="number"
                    value={customSigma}
                    onChange={(e) => setCustomSigma(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Relative Permittivity ε_r</span>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    value={customEpsR}
                    onChange={(e) => setCustomEpsR(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Attenuation α:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {lossyMetrics.alpha.toExponential(3)} Np/m
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Phase Constant β:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {lossyMetrics.beta.toExponential(3)} rad/m
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Surface Resistance R_s:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {lossyMetrics.surfaceResistance.toExponential(3)} Ω/sq
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Phase Velocity v_p:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {lossyMetrics.phaseVelocity.toExponential(2)} m/s
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LAB 3: IONIZED GASES (PLASMA) & FERRITE TENSOR */}
      {activeLab === EmLabType.PLASMA_FERRITE && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {/* Panel A: Ionized Gas / Plasma */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Radio className="h-5 w-5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  A. Ionized Gases &amp; Plasma Angular Frequency (ω_p)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Adjust electron density N_e and wave frequency to test ionospheric cutoff (ω &lt; ω_p).
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Free Electron Density (N_e)</span>
                  <span className="font-mono tabular-nums">{neScaled.toFixed(1)} × 10¹¹ m⁻³</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  step={0.5}
                  value={neScaled}
                  onChange={(e) => setNeScaled(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Radio Wave Frequency (f)</span>
                  <span className="font-mono tabular-nums">{plasmaFreqMHz.toFixed(1)} MHz</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={40}
                  step={0.5}
                  value={plasmaFreqMHz}
                  onChange={(e) => setPlasmaFreqMHz(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>
            </div>

            <div
              className={`rounded-lg border p-3 text-xs flex items-center gap-2 font-semibold ${
                plasmaRes.propagating
                  ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
              }`}
            >
              {plasmaRes.propagating ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    PROPAGATING (ω &gt; ω_p): Wave penetrates ionized layer with ε_r,eff ={' '}
                    {plasmaRes.epsRelEff.toFixed(3)}
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    CUTOFF / REFLECTED (ω &lt; ω_p): ε_r,eff = {plasmaRes.epsRelEff.toFixed(3)} &lt; 0
                    (Evanescent α = {plasmaRes.alpha.toFixed(3)} Np/m)
                  </span>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Plasma Frequency f_p</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {(plasmaRes.freqPHz / 1e6).toFixed(2)} MHz
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Plasma Angular ω_p</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {(plasmaRes.omegaP / 1e6).toFixed(2)} Mrad/s
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Phase Velocity v_p</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {Number.isFinite(plasmaRes.phaseVelocity)
                    ? `${(plasmaRes.phaseVelocity / 1e8).toFixed(2)}×10⁸ m/s`
                    : '∞ (Cutoff)'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Group Velocity v_g</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {(plasmaRes.groupVelocity / 1e8).toFixed(2)}×10⁸ m/s
                </div>
              </div>
            </div>
          </section>

          {/* Panel B: Ferrite Permeability Tensor */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Compass className="h-5 w-5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  B. Magnetized Ferrite Polder Tensor [μ] &amp; Faraday Rotation
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Observe how DC bias H₀ produces gyrotropic off-diagonal ±jκ terms and splits RHCP/LHCP modes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>RF Freq</span>
                  <span className="font-mono tabular-nums">{ferriteFreqGHz.toFixed(1)} GHz</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={0.5}
                  value={ferriteFreqGHz}
                  onChange={(e) => setFerriteFreqGHz(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>DC Bias H₀</span>
                  <span className="font-mono tabular-nums">{ferriteH0} kA/m</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={ferriteH0}
                  onChange={(e) => setFerriteH0(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Saturation M_s</span>
                  <span className="font-mono tabular-nums">{ferriteMs} kA/m</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={350}
                  step={10}
                  value={ferriteMs}
                  onChange={(e) => setFerriteMs(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Slab Depth d</span>
                  <span className="font-mono tabular-nums">{ferriteThicknessCm.toFixed(1)} cm</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={6}
                  step={0.25}
                  value={ferriteThicknessCm}
                  onChange={(e) => setFerriteThicknessCm(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </label>
            </div>

            {/* Live Polder Tensor Matrix */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Normalized Polder Tensor [μ] / μ₀</span>
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  f₀ = {ferriteRes.omega0GHz.toFixed(2)} GHz · f_m = {ferriteRes.omegaMGHz.toFixed(2)} GHz
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-xs tabular-nums text-center">
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                  {ferriteRes.muRel.toFixed(3)}
                </div>
                <div className="rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 py-1.5 font-bold text-amber-900 dark:text-amber-200">
                  −j({ferriteRes.kappaRel.toFixed(3)})
                </div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 text-slate-500 dark:text-slate-400">0</div>
                <div className="rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 py-1.5 font-bold text-amber-900 dark:text-amber-200">
                  +j({ferriteRes.kappaRel.toFixed(3)})
                </div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                  {ferriteRes.muRel.toFixed(3)}
                </div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 text-slate-500 dark:text-slate-400">0</div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 text-slate-500 dark:text-slate-400">0</div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 text-slate-500 dark:text-slate-400">0</div>
                <div className="rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 font-bold text-slate-900 dark:text-slate-100">
                  1.000
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">μ_+ / μ₀</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{ferriteRes.muPlusRel.toFixed(3)}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">μ_− / μ₀</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">{ferriteRes.muMinusRel.toFixed(3)}</div>
              </div>
              <div className="rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50 dark:bg-teal-950/40 p-2.5">
                <div className="font-sans text-[11px] text-teal-800 dark:text-teal-300">Faraday Rot θ_F</div>
                <div className="font-bold text-teal-950 dark:text-teal-100 mt-0.5">
                  {ferriteRes.faradayRotationDeg.toFixed(1)}°
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* LAB 4: SNELL, FRESNEL, BREWSTER & POLARIZATION */}
      {activeLab === EmLabType.FRESNEL_POLARIZATION && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  A. Snell&apos;s Law, Fresnel Equations &amp; Brewster Angle Interface
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Slide incidence angle θ_i to match the Brewster angle θ_B where parallel reflection Γ_∥ vanishes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEpsR1(1.0);
                  setEpsR2(2.25);
                  setThetaIDeg(Number(analyzeFresnelInterface(1.0, 2.25, 0).brewsterAngleDeg.toFixed(1)));
                }}
                className="cursor-pointer rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap self-start"
              >
                Jump to Brewster θ_B ({fresnelRes.brewsterAngleDeg.toFixed(1)}°)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Ray Diagram + Reflectance Curve */}
              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ray Diagram */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Interface Ray Geometry</div>
                  <svg viewBox="0 0 280 230" className="w-full h-auto bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800">
                    {/* Medium 2 background */}
                    <rect x="0" y="115" width="280" height="115" fill="var(--theme-surface-muted)" />
                    {/* Interface & Normal */}
                    <line x1="0" y1="115" x2="280" y2="115" stroke="var(--theme-wire)" strokeWidth="1.5" />
                    <line x1="140" y1="15" x2="140" y2="215" stroke="#94a3b8" strokeDasharray="4 3" />
                    {(() => {
                      const radI = (fresnelRes.thetaIDeg * Math.PI) / 180;
                      const ix = 140 - Math.sin(radI) * 95;
                      const iy = 115 - Math.cos(radI) * 95;
                      const rx = 140 + Math.sin(radI) * 95;
                      const ry = 115 - Math.cos(radI) * 95;
                      const radT =
                        fresnelRes.thetaTDeg !== null
                          ? (fresnelRes.thetaTDeg * Math.PI) / 180
                          : null;
                      const tx = radT !== null ? 140 + Math.sin(radT) * 95 : 140;
                      const ty = radT !== null ? 115 + Math.cos(radT) * 95 : 115;
                      return (
                        <>
                          <line x1={ix} y1={iy} x2="140" y2="115" stroke="#0284c7" strokeWidth="2.5" />
                          <line
                            x1="140"
                            y1="115"
                            x2={rx}
                            y2={ry}
                            stroke="#d97706"
                            strokeWidth={1.5 + Math.abs(fresnelRes.gammaPerp) * 2}
                          />
                          {radT !== null ? (
                            <line x1="140" y1="115" x2={tx} y2={ty} stroke="#0d9488" strokeWidth="2.5" />
                          ) : (
                            <text x="148" y="155" fontSize="11" fontWeight="bold" fill="#dc2626">
                              TOTAL INTERNAL REFLECTION
                            </text>
                          )}
                        </>
                      );
                    })()}
                    <text x="8" y="20" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                      n₁={fresnelRes.n1.toFixed(2)}
                    </text>
                    <text x="8" y="218" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                      n₂={fresnelRes.n2.toFixed(2)}
                    </text>
                  </svg>
                </div>

                {/* Fresnel |Gamma| Curve */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">|Γ_⊥| (TE) vs |Γ_∥| (TM)</div>
                  <svg viewBox="0 0 380 210" className="w-full h-auto bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800">
                    <line x1="40" y1="175" x2="360" y2="175" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="40" y1="25" x2="40" y2="175" stroke="#94a3b8" strokeWidth="1" />
                    <polyline fill="none" stroke="#0284c7" strokeWidth="2" points={fresnelCurvePoints.ptsPerp} />
                    <polyline fill="none" stroke="#0d9488" strokeWidth="2" points={fresnelCurvePoints.ptsPar} />
                    {/* Current theta marker */}
                    {(() => {
                      const cx = 40 + (fresnelRes.thetaIDeg / 90) * 320;
                      const bx = 40 + (fresnelRes.brewsterAngleDeg / 90) * 320;
                      return (
                        <>
                          <line x1={cx} y1="25" x2={cx} y2="175" stroke="#d97706" strokeDasharray="3 3" strokeWidth="1.5" />
                          <circle cx={bx} cy="175" r="4" fill="#0d9488" />
                          <text x={bx - 12} y="192" fontSize="10" fill="#0f766e" fontFamily="monospace">
                            θ_B
                          </text>
                        </>
                      );
                    })()}
                    <text x="46" y="20" fontSize="10" fill="#0284c7" fontFamily="monospace">
                      |Γ_⊥|
                    </text>
                    <text x="95" y="20" fontSize="10" fill="#0d9488" fontFamily="monospace">
                      |Γ_∥|
                    </text>
                  </svg>
                </div>
              </div>

              {/* Controls & Readouts */}
              <div className="lg:col-span-5 space-y-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>Incidence Angle (θ_i)</span>
                      <span className="font-mono tabular-nums">{thetaIDeg.toFixed(1)}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={89}
                      step={0.5}
                      value={thetaIDeg}
                      onChange={(e) => setThetaIDeg(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Medium 1 ε_r1</span>
                      <input
                        type="number"
                        min={1}
                        step={0.25}
                        value={epsR1}
                        onChange={(e) => setEpsR1(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Medium 2 ε_r2</span>
                      <input
                        type="number"
                        min={1}
                        step={0.25}
                        value={epsR2}
                        onChange={(e) => setEpsR2(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Refracted θ_t</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                      {fresnelRes.thetaTDeg !== null ? `${fresnelRes.thetaTDeg.toFixed(2)}°` : 'TIR (None)'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Brewster / Critical</div>
                    <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                      {fresnelRes.brewsterAngleDeg.toFixed(1)}° /{' '}
                      {fresnelRes.criticalAngleDeg ? `${fresnelRes.criticalAngleDeg.toFixed(1)}°` : 'N/A'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Γ_⊥ (TE)</div>
                    <div className="font-bold text-sky-800 dark:text-sky-300 mt-0.5">{fresnelRes.gammaPerp.toFixed(3)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                    <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">Γ_∥ (TM)</div>
                    <div className="font-bold text-teal-800 dark:text-teal-300 mt-0.5">{fresnelRes.gammaPar.toFixed(3)}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Part B: Wave Polarization Ellipse */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              B. Wave Polarization Ellipse Explorer (E_x, E_y, Δφ)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 flex justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4">
                <svg viewBox="0 0 220 220" className="w-52 h-52 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                  <line x1="15" y1="110" x2="205" y2="110" stroke="var(--theme-border)" strokeWidth="1" />
                  <line x1="110" y1="15" x2="110" y2="205" stroke="var(--theme-border)" strokeWidth="1" />
                  {(() => {
                    const maxAmp = Math.max(polEx, polEy, 0.5);
                    const scale = 78 / maxAmp;
                    const pts: string[] = [];
                    const phi = (polDeltaPhi * Math.PI) / 180;
                    for (let deg = 0; deg <= 360; deg += 5) {
                      const t = (deg * Math.PI) / 180;
                      const x = 110 + polEx * Math.cos(t) * scale;
                      const y = 110 - polEy * Math.cos(t + phi) * scale;
                      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                    }
                    return (
                      <polygon
                        fill="rgba(13, 148, 136, 0.10)"
                        stroke="#0d9488"
                        strokeWidth="2.5"
                        points={pts.join(' ')}
                      />
                    );
                  })()}
                  <text x="190" y="105" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                    Ex
                  </text>
                  <text x="115" y="24" fontSize="10" fill="var(--theme-muted)" fontFamily="monospace">
                    Ey
                  </text>
                </svg>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 text-xs">
                  <label className="block space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>E_x</span>
                      <span className="font-mono tabular-nums">{polEx.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      value={polEx}
                      onChange={(e) => setPolEx(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>E_y</span>
                      <span className="font-mono tabular-nums">{polEy.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2.0}
                      step={0.1}
                      value={polEy}
                      onChange={(e) => setPolEy(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>Phase Δφ</span>
                      <span className="font-mono tabular-nums">{polDeltaPhi}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={15}
                      value={polDeltaPhi}
                      onChange={(e) => setPolDeltaPhi(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50 dark:bg-teal-950/40 p-3">
                    <div className="text-[11px] text-teal-800 dark:text-teal-300">Polarization State</div>
                    <div className="font-bold text-teal-950 dark:text-teal-100 mt-0.5">{polRes.kind}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Axial Ratio (AR)</div>
                    <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                      {Number.isFinite(polRes.axialRatio) ? polRes.axialRatio.toFixed(2) : '∞ (Linear)'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Tilt Angle τ</div>
                    <div className="font-mono font-bold text-slate-950 dark:text-slate-50 tabular-nums mt-0.5">
                      {polRes.tiltAngleDeg.toFixed(1)}°
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
      </div>
    </div>
  );
};
