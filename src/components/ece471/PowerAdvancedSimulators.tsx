import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  cFmtRect,
  computeTransformerYbus2x2,
  computeZbusShortCircuit,
  computeZipLoadStability,
  simulateEmtTrapezoidal,
  solveWlsStateEstimation,
} from '../../utils/powerMath';

// =========================================================================
// 1. TRANSFORMER 2x2 Y_BUS + ZIP LOAD & P-V STABILITY LAB
// =========================================================================
export const TransformerZipPanel: React.FC = () => {
  // Transformer 2x2 Y_bus state
  const [rPu, setRPu] = useState(0.004);
  const [xPu, setXPu] = useState(0.10);
  const [bMagPu, setBMagPu] = useState(0.02);
  const [tapA, setTapA] = useState(1.05);
  const [shiftDeg, setShiftDeg] = useState(15);
  const [vFromPu, setVFromPu] = useState(1.02);
  const [angFromDeg, setAngFromDeg] = useState(5);
  const [vToPu, setVToPu] = useState(0.99);
  const [angToDeg, setAngToDeg] = useState(-4);

  const txRes = useMemo(
    () =>
      computeTransformerYbus2x2({
        rPu,
        xPu,
        bMagPu,
        tapRatioA: tapA,
        phaseShiftDeg: shiftDeg,
        vFromPu,
        angFromDeg,
        vToPu,
        angToDeg,
        sBaseMva: 100,
      }),
    [rPu, xPu, bMagPu, tapA, shiftDeg, vFromPu, angFromDeg, vToPu, angToDeg]
  );

  // ZIP load state
  const [zPct, setZPct] = useState(40);
  const [iPct, setIPct] = useState(30);
  const [pPct, setPPct] = useState(30);
  const [vZipBus, setVZipBus] = useState(0.85);
  const [xFeeder, setXFeeder] = useState(0.32);

  const zipRes = useMemo(
    () =>
      computeZipLoadStability({
        zPct,
        iPct,
        pPct,
        vBusPu: vZipBus,
        p0Pu: 1.0,
        q0Pu: 0.25,
        eSourcePu: 1.05,
        xLinePu: xFeeder,
      }),
    [zPct, iPct, pPct, vZipBus, xFeeder]
  );

  return (
    <div className="space-y-6">
      {/* Transformer 2x2 Y_bus Block */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Tap-Changing &amp; Phase-Shifting Transformer 2×2 Y_bus Matrix
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Unlike simple series transmission lines, complex tap t = a·e^(jθ) makes Y₁₂ = −y_t / t* unequal to Y₂₁ = −y_t / t whenever phase shift θ ≠ 0°.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
            {[
              { label: 'Nominal (a=1, 0°)', a: 1.0, th: 0 },
              { label: 'OLTC Tap (a=1.05, 0°)', a: 1.05, th: 0 },
              { label: 'PST (a=1.0, +15°)', a: 1.0, th: 15 },
              { label: 'Tap+PST (a=1.05, +15°)', a: 1.05, th: 15 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTapA(p.a);
                  setShiftDeg(p.th);
                }}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-semibold whitespace-nowrap ${
                  Math.abs(tapA - p.a) < 1e-3 && Math.abs(shiftDeg - p.th) < 1e-3
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="xl:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Series r (pu)</label>
              <input
                type="number"
                step={0.001}
                min={0}
                value={rPu}
                onChange={(e) => setRPu(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Leakage x (pu)</label>
              <input
                type="number"
                step={0.01}
                min={0.01}
                value={xPu}
                onChange={(e) => setXPu(Math.max(0.01, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Magnetizing b_m</label>
              <input
                type="number"
                step={0.005}
                min={0}
                value={bMagPu}
                onChange={(e) => setBMagPu(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>

            <div className="col-span-2 sm:col-span-3 space-y-1.5 pt-1">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>Off-Nominal Tap Ratio a</span>
                <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">{tapA.toFixed(3)} pu</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={1.15}
                step={0.005}
                value={tapA}
                onChange={(e) => setTapA(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div className="col-span-2 sm:col-span-3 space-y-1.5">
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>Phase-Shift Angle θ_shift</span>
                <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">{shiftDeg.toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={shiftDeg}
                onChange={(e) => setShiftDeg(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">|V₁| From (pu)</label>
              <input
                type="number"
                step={0.01}
                value={vFromPu}
                onChange={(e) => setVFromPu(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">δ₁ (deg)</label>
              <input
                type="number"
                step={1}
                value={angFromDeg}
                onChange={(e) => setAngFromDeg(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">|V₂| / δ₂</label>
              <div className="mt-1 flex gap-1">
                <input
                  type="number"
                  step={0.01}
                  value={vToPu}
                  onChange={(e) => setVToPu(Number(e.target.value))}
                  className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1.5 font-mono tabular-nums"
                />
                <input
                  type="number"
                  step={1}
                  value={angToDeg}
                  onChange={(e) => setAngToDeg(Number(e.target.value))}
                  className="w-1/2 rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1.5 font-mono tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* 2x2 Matrix & Flow Output */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                Complex Tap t = {cFmtRect(txRes.tapComplex, 3)} | y_t = {cFmtRect(txRes.ySeries, 3)} pu
              </div>
              <div
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold ${
                  txRes.isAsymmetric
                    ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                    : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {txRes.isAsymmetric ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span className="font-mono tabular-nums">
                      Asymmetric Y₁₂ ≠ Y₂₁ (|Δ| = {txRes.offDiagAsymmetryMag.toFixed(3)} pu)
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Symmetric Off-Diagonals (Y₁₂ = Y₂₁)</span>
                  </>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 overflow-x-auto">
              <table className="w-full text-center font-mono text-xs tabular-nums border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-1.5 text-left pl-2">Y_bus Block</th>
                    <th className="py-1.5">Bus i (Tap Side)</th>
                    <th className="py-1.5">Bus j (Nominal Side)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="py-3 text-left pl-2 font-semibold text-slate-700 dark:text-slate-300">Row i</td>
                    <td className="py-3 font-bold text-slate-950 dark:text-slate-50">
                      <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">Y₁₁ = (y_t + y_m/2)/a²</div>
                      {cFmtRect(txRes.y11, 4)}
                    </td>
                    <td
                      className={`py-3 font-bold ${
                        txRes.isAsymmetric ? 'bg-amber-50/90 dark:bg-amber-950/45 text-amber-950 dark:text-amber-100' : 'text-slate-950 dark:text-slate-50'
                      }`}
                    >
                      <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">Y₁₂ = −y_t / t*</div>
                      {cFmtRect(txRes.y12, 4)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-left pl-2 font-semibold text-slate-700 dark:text-slate-300">Row j</td>
                    <td
                      className={`py-3 font-bold ${
                        txRes.isAsymmetric ? 'bg-amber-50/90 dark:bg-amber-950/45 text-amber-950 dark:text-amber-100' : 'text-slate-950 dark:text-slate-50'
                      }`}
                    >
                      <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">Y₂₁ = −y_t / t</div>
                      {cFmtRect(txRes.y21, 4)}
                    </td>
                    <td className="py-3 font-bold text-slate-950 dark:text-slate-50">
                      <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">Y₂₂ = y_t + y_m/2</div>
                      {cFmtRect(txRes.y22, 4)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">From-Bus Flow S₁₂</div>
                <div className="font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">
                  {txRes.pFromToMw.toFixed(2)} MW {txRes.qFromToMvar >= 0 ? '+' : '−'} j
                  {Math.abs(txRes.qFromToMvar).toFixed(2)} Mvar
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">To-Bus Flow S₂₁</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {txRes.pToFromMw.toFixed(2)} MW {txRes.qToFromMvar >= 0 ? '+' : '−'} j
                  {Math.abs(txRes.qToFromMvar).toFixed(2)} Mvar
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Copper + Reactive Loss</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {txRes.pLossMw.toFixed(3)} MW / {txRes.qLossMvar.toFixed(2)} Mvar
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ZIP Load & P-V Voltage Stability Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              ZIP Load Modeling (Z-I-P) &amp; P-V Voltage Stability Nose Curve
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Compare how Constant-Impedance (Z), Constant-Current (I), and Constant-Power (P) loads reshape current draw during voltage sags and shift the P-V collapse point.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
            {[
              { label: 'Feeder Mix (40/30/30)', z: 40, i: 30, p: 30 },
              { label: '100% Constant-Z', z: 100, i: 0, p: 0 },
              { label: '100% Constant-I', z: 0, i: 100, p: 0 },
              { label: '100% Constant-P', z: 0, i: 0, p: 100 },
            ].map((mix) => (
              <button
                key={mix.label}
                type="button"
                onClick={() => {
                  setZPct(mix.z);
                  setIPct(mix.i);
                  setPPct(mix.p);
                }}
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-800 dark:hover:text-emerald-300 whitespace-nowrap"
              >
                {mix.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* ZIP Sliders + KPIs */}
          <div className="xl:col-span-4 space-y-4 text-xs">
            <div className="space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4">
              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-Z Share (P ∝ V²)</span>
                  <span className="font-mono tabular-nums">{(zipRes.zFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={zPct}
                  onChange={(e) => setZPct(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-I Share (P ∝ V)</span>
                  <span className="font-mono tabular-nums">{(zipRes.iFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={iPct}
                  onChange={(e) => setIPct(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-P Share (P = const)</span>
                  <span className="font-mono tabular-nums">{(zipRes.pFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={pPct}
                  onChange={(e) => setPPct(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Operating Bus Voltage V</span>
                  <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">{vZipBus.toFixed(2)} pu</span>
                </div>
                <input
                  type="range"
                  min={0.60}
                  max={1.10}
                  step={0.01}
                  value={vZipBus}
                  onChange={(e) => setVZipBus(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Feeder Reactance X</span>
                  <span className="font-mono tabular-nums">{xFeeder.toFixed(2)} pu</span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.55}
                  step={0.01}
                  value={xFeeder}
                  onChange={(e) => setXFeeder(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 font-mono tabular-nums space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-sans">ZIP P(V) / Q(V):</span>
                <strong className="text-slate-950 dark:text-slate-50">
                  {zipRes.pAtVPu.toFixed(3)} / {zipRes.qAtVPu.toFixed(3)} pu
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-sans">ZIP Load Current |I|:</span>
                <strong className="text-emerald-800 dark:text-emerald-300">{zipRes.currentMagPu.toFixed(3)} pu</strong>
              </div>
              <div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
                <span className="text-slate-600 dark:text-slate-400 font-sans">Pure-P Nose P_max:</span>
                <strong className="text-amber-800 dark:text-amber-300">
                  {zipRes.purePMaxPu.toFixed(3)} pu (V_c={zipRes.purePVCritPu.toFixed(2)})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400 font-sans">ZIP Nose P_max:</span>
                <strong className="text-emerald-800 dark:text-emerald-300">
                  {zipRes.zipPMaxPu.toFixed(3)} pu (V_c={zipRes.zipVCritPu.toFixed(2)})
                </strong>
              </div>
            </div>
          </div>

          {/* Two Charts */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
                P-V Nose Curve: ZIP vs Pure Constant-P
              </h3>
              <div className="h-64 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={zipRes.pvNoseCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-chart-grid)" />
                    <XAxis dataKey="pLoadPu" tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: 'Nominal P₀ (pu)', position: 'insideBottom', offset: -2, fontSize: 10 }} />
                    <YAxis domain={[0, 1.15]} tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: '|V| pu', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--theme-chart-tooltip-bg)', borderColor: 'var(--theme-chart-tooltip-border)', color: 'var(--theme-text)', fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="vZipUpper" name="ZIP Upper" stroke="#047857" strokeWidth={2.5} dot={false} connectNulls={false} />
                    <Line type="monotone" dataKey="vZipLower" name="ZIP Lower" stroke="#10b981" strokeDasharray="4 3" strokeWidth={1.8} dot={false} connectNulls={false} />
                    <Line type="monotone" dataKey="vPurePUpper" name="Pure-P Upper" stroke="#d97706" strokeWidth={2} dot={false} connectNulls={false} />
                    <Line type="monotone" dataKey="vPurePLower" name="Pure-P Lower" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1.5} dot={false} connectNulls={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
                Current Draw During Voltage Sag (I vs V)
              </h3>
              <div className="h-64 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={zipRes.voltageResponseCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-chart-grid)" />
                    <XAxis dataKey="vPu" tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: 'Bus V (pu)', position: 'insideBottom', offset: -2, fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: 'pu', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--theme-chart-tooltip-bg)', borderColor: 'var(--theme-chart-tooltip-border)', color: 'var(--theme-text)', fontSize: 12, borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="iPurePPu" name="I_pureP (∝ 1/V)" stroke="#d97706" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="iZipPu" name="I_ZIP (pu)" stroke="#047857" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="pZipPu" name="P_ZIP (pu)" stroke="#0284c7" strokeDasharray="4 3" strokeWidth={1.8} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// =========================================================================
// 2. MULTI-BUS Z_BUS SHORT-CIRCUIT & IEC 60909 LAB
// =========================================================================
export const ZbusShortCircuitPanel: React.FC = () => {
  const [faultBusIdx, setFaultBusIdx] = useState<0 | 1 | 2 | 3>(2);
  const [iecC, setIecC] = useState(1.1);
  const [rfPu, setRfPu] = useState(0.0);
  const [xrRatio, setXrRatio] = useState(14);
  const [sBaseMva, setSBaseMva] = useState(100);

  const scRes = useMemo(
    () =>
      computeZbusShortCircuit({
        faultBusIdx,
        iecCFactor: iecC,
        faultResistancePu: rfPu,
        xrSystemRatio: xrRatio,
        sBaseMva,
        vBusKvList: [13.8, 132, 132, 33],
      }),
    [faultBusIdx, iecC, rfPu, xrRatio, sBaseMva]
  );

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Multi-Bus Z_bus Short-Circuit Matrix &amp; IEC 60909 Peak Fault Duty
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Inverts the 4-bus nodal susceptance matrix into Z_bus = Y_bus⁻¹ to compute bolted/resistive 3ϕ short-circuit duty I_k″, peak asymmetrical making current i_p = κ√2 I_k″, and post-fault voltage sag across every bus.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Faulted Bus k</label>
          <select
            value={faultBusIdx}
            onChange={(e) => setFaultBusIdx(Number(e.target.value) as 0 | 1 | 2 | 3)}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-semibold text-slate-900 dark:text-slate-100"
          >
            {scRes.busNames.map((nm, idx) => (
              <option key={nm} value={idx}>
                {nm}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">IEC 60909 Voltage Factor c</label>
          <select
            value={iecC}
            onChange={(e) => setIecC(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono font-semibold text-slate-900 dark:text-slate-100"
          >
            <option value={1.0}>c = 1.00 (Nominal)</option>
            <option value={1.05}>c = 1.05 (MV Max)</option>
            <option value={1.1}>c = 1.10 (HV Max Duty)</option>
          </select>
        </div>
        <div>
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span>System X/R Ratio</span>
            <span className="font-mono tabular-nums">{xrRatio}</span>
          </div>
          <input
            type="range"
            min={3}
            max={40}
            step={1}
            value={xrRatio}
            onChange={(e) => setXrRatio(Number(e.target.value))}
            className="mt-2.5 w-full accent-emerald-700"
          />
        </div>
        <div>
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span>Fault Resistance R_f</span>
            <span className="font-mono tabular-nums">{rfPu.toFixed(3)} pu</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.15}
            step={0.005}
            value={rfPu}
            onChange={(e) => setRfPu(Number(e.target.value))}
            className="mt-2.5 w-full accent-emerald-700"
          />
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono tabular-nums">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
          <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Driving-Point |Z_kk + R_f|</div>
          <div className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">{scRes.zkkMagPu.toFixed(4)} pu</div>
        </div>
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3.5">
          <div className="text-[11px] font-sans text-emerald-900 dark:text-emerald-200">Initial Sym Current I_k″</div>
          <div className="text-base font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">
            {scRes.iSymKa.toFixed(2)} kA ({scRes.iSymPu.toFixed(2)} pu)
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
          <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">IEC 60909 Peak Factor κ</div>
          <div className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">{scRes.kappaPeakFactor.toFixed(3)}</div>
        </div>
        <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5">
          <div className="text-[11px] font-sans text-amber-900 dark:text-amber-200">Asym Peak Making i_p</div>
          <div className="text-base font-bold text-amber-950 dark:text-amber-100 mt-0.5">{scRes.iPeakAsymKa.toFixed(2)} kA</div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
          <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Short-Circuit MVA</div>
          <div className="text-base font-bold text-slate-950 dark:text-slate-50 mt-0.5">
            {scRes.sFaultMva.toFixed(1)} MVA
            <button
              type="button"
              onClick={() => setSBaseMva((s) => (s === 100 ? 200 : 100))}
              className="ml-2 text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
            >
              S_b={sBaseMva}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 4x4 Z_bus Matrix */}
        <div className="xl:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100">4×4 Bus Impedance Matrix Z_bus (X pu)</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Column {faultBusIdx + 1} sets voltage sag</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center font-mono text-xs tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-1.5 text-left">Bus</th>
                  {['B1', 'B2', 'B3', 'B4'].map((b, c) => (
                    <th key={b} className={`py-1.5 ${c === faultBusIdx ? 'text-emerald-800 dark:text-emerald-300 font-bold' : ''}`}>
                      {b}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {scRes.zBusX.map((row, r) => (
                  <tr key={r}>
                    <td className={`py-2 text-left font-semibold ${r === faultBusIdx ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                      B{r + 1}
                    </td>
                    {row.map((val, c) => {
                      const isDiagFault = r === faultBusIdx && c === faultBusIdx;
                      const isColFault = c === faultBusIdx;
                      return (
                        <td
                          key={c}
                          className={`py-2 ${
                            isDiagFault
                              ? 'bg-emerald-100 dark:bg-emerald-900/50 font-bold text-emerald-950 dark:text-emerald-100 rounded'
                              : isColFault
                              ? 'bg-emerald-50/80 dark:bg-emerald-950/40 font-semibold text-emerald-900 dark:text-emerald-200'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          j{val.toFixed(4)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Post-fault voltage sag chart */}
        <div className="xl:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            Post-Fault Bus Voltage Profile: V_i^(f) = c·V₀ − Z_ik · I_f
          </h3>
          <div className="h-56 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scRes.busPostFaultV}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-chart-grid)" />
                <XAxis dataKey="busName" tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} />
                <YAxis domain={[0, 1.15]} tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--theme-chart-tooltip-bg)', borderColor: 'var(--theme-chart-tooltip-border)', color: 'var(--theme-text)', fontSize: 12, borderRadius: 8 }} />
                <ReferenceLine y={0.8} stroke="#d97706" strokeDasharray="3 3" />
                <Bar dataKey="vPostPu" name="Post-Fault |V| (pu)" fill="#047857" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// 3. DOMMEL EMTP TRAPEZOIDAL EMT SWITCHING SIMULATOR
// =========================================================================
export const EmtTrapezoidalPanel: React.FC = () => {
  const [vLineRmsKv, setVLineRmsKv] = useState(132);
  const [freqHz, setFreqHz] = useState<50 | 60>(50);
  const [closingAngleDeg, setClosingAngleDeg] = useState(90);
  const [dtUs, setDtUs] = useState(20);
  const [lSourceMh, setLSourceMh] = useState(25);
  const [cShuntUf, setCShuntUf] = useState(8);
  const [preInsertionROhm, setPreInsertionROhm] = useState(0);

  const emtRes = useMemo(
    () =>
      simulateEmtTrapezoidal({
        vLineRmsKv,
        freqHz,
        closingAngleDeg,
        dtUs,
        lSourceMh,
        rSourceOhm: 2.0,
        cShuntUf,
        preInsertionR_Ohm: preInsertionROhm,
        totalTimeMs: 25,
      }),
    [vLineRmsKv, freqHz, closingAngleDeg, dtUs, lSourceMh, cShuntUf, preInsertionROhm]
  );

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Electromagnetic Transient (EMT) Simulator — Dommel Trapezoidal Solver
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Integrates differential equations in the time domain at microsecond Δt using Norton companion conductances G_L = Δt/(2L) and G_C = 2C/Δt to capture breaker capacitor-switching overvoltages and inrush.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
          <button
            type="button"
            onClick={() => {
              setClosingAngleDeg(90);
              setPreInsertionROhm(0);
            }}
            className="cursor-pointer rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 whitespace-nowrap"
          >
            Worst-Case Peak (90°, R_pre=0)
          </button>
          <button
            type="button"
            onClick={() => {
              setClosingAngleDeg(0);
              setPreInsertionROhm(0);
            }}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Point-on-Wave Zero (0°)
          </button>
          <button
            type="button"
            onClick={() => {
              setClosingAngleDeg(90);
              setPreInsertionROhm(55);
            }}
            className="cursor-pointer rounded-lg border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap"
          >
            Pre-Insertion Resistor (55 Ω)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-4 space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">System kV_rms</label>
              <select
                value={vLineRmsKv}
                onChange={(e) => setVLineRmsKv(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
              >
                <option value={66}>66 kV</option>
                <option value={132}>132 kV</option>
                <option value={220}>220 kV</option>
                <option value={400}>400 kV</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Grid Freq</label>
              <select
                value={freqHz}
                onChange={(e) => setFreqHz(Number(e.target.value) as 50 | 60)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
              >
                <option value={50}>50 Hz</option>
                <option value={60}>60 Hz</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Breaker Closing Angle φ</span>
              <span className="font-mono tabular-nums text-emerald-800 dark:text-emerald-300">{closingAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={5}
              value={closingAngleDeg}
              onChange={(e) => setClosingAngleDeg(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>EMT Time Step Δt</span>
              <span className="font-mono tabular-nums">{dtUs} μs</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={dtUs}
              onChange={(e) => setDtUs(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Source Inductance L_s</span>
              <span className="font-mono tabular-nums">{lSourceMh} mH</span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={1}
              value={lSourceMh}
              onChange={(e) => setLSourceMh(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Shunt Bank Capacitance C</span>
              <span className="font-mono tabular-nums">{cShuntUf} μF</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={0.5}
              value={cShuntUf}
              onChange={(e) => setCShuntUf(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Pre-Insertion Damping R_pre</span>
              <span className="font-mono tabular-nums">{preInsertionROhm} Ω</span>
            </div>
            <input
              type="range"
              min={0}
              max={120}
              step={5}
              value={preInsertionROhm}
              onChange={(e) => setPreInsertionROhm(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5 font-mono tabular-nums space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Norton G_L = Δt/(2L):</span>
              <strong>{(emtRes.glS * 1e3).toFixed(4)} mS</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Norton G_C = 2C/Δt:</span>
              <strong>{emtRes.gcS.toFixed(4)} S</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Ringing Frequency f₀:</span>
              <strong>{emtRes.fRingHz.toFixed(0)} Hz</strong>
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-xs font-mono tabular-nums">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
              <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Steady Peak V_ph</div>
              <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">{emtRes.vPeakSteadyKv.toFixed(1)} kV</div>
            </div>
            <div
              className={`rounded-lg border p-3 ${
                emtRes.overvoltagePu > 1.55
                  ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/35'
                  : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35'
              }`}
            >
              <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400">Peak Switching Voltage</div>
              <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                {emtRes.maxTransientKv.toFixed(1)} kV ({emtRes.overvoltagePu.toFixed(2)} pu)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
              <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Peak Inrush Current</div>
              <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">{emtRes.peakInrushKa.toFixed(2)} kA</div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
              Time-Domain Capacitor Bus Voltage Transient (kV) vs 50/60 Hz Source
            </h3>
            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={emtRes.waveform}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-chart-grid)" />
                  <XAxis dataKey="tMs" tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: 'Time (ms)', position: 'insideBottom', offset: -2, fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }} label={{ value: 'kV', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--theme-chart-tooltip-bg)', borderColor: 'var(--theme-chart-tooltip-border)', color: 'var(--theme-text)', fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="vSteadyKv" name="Steady Source (kV)" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth={1.8} dot={false} />
                  <Line type="monotone" dataKey="vBusKv" name="EMT Bus Transient (kV)" stroke="#047857" strokeWidth={2.3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// 4. EMS WLS STATE ESTIMATION & BAD DATA DETECTION LAB
// =========================================================================
export const WlsStateEstPanel: React.FC = () => {
  const [noiseSigmaPu, setNoiseSigmaPu] = useState(0.01);
  const [badMeterIdx, setBadMeterIdx] = useState<number>(2);
  const [badErrorPu, setBadErrorPu] = useState(0.35);
  const [removeFlagged, setRemoveFlagged] = useState(false);

  const seRes = useMemo(
    () =>
      solveWlsStateEstimation({
        noiseSigmaPu,
        badMeterIdx,
        badErrorPu: badMeterIdx < 0 ? 0 : badErrorPu,
        removeFlaggedMeter: removeFlagged,
      }),
    [noiseSigmaPu, badMeterIdx, badErrorPu, removeFlagged]
  );

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            EMS Weighted Least Squares (WLS) State Estimation &amp; Bad-Data Detection
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Estimates the 4-state bus vector x = [θ₂, θ₃, |V₂|, |V₃|]ᵀ from 8 noisy SCADA/PMU measurements using Gauss-Newton Δx = (Hᵀ R⁻¹ H)⁻¹ Hᵀ R⁻¹ [z − h(x)], global χ² test, and normalized residual r_i^N bad-meter purging.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold shrink-0 ${
            seRes.badDataDetected
              ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
              : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          {seRes.badDataDetected ? (
            <>
              <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span className="font-mono tabular-nums">
                Bad Data Flagged · J = {seRes.chiSqJ.toFixed(1)} &gt; χ² = {seRes.chiSqThreshold95.toFixed(2)}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
              <span className="font-mono tabular-nums">
                Clean State Estimate · J = {seRes.chiSqJ.toFixed(2)} &lt; χ² = {seRes.chiSqThreshold95.toFixed(2)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Telemetry Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-xs">
        <div>
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span>Telemetry Noise σ</span>
            <span className="font-mono tabular-nums">{noiseSigmaPu.toFixed(3)} pu</span>
          </div>
          <input
            type="range"
            min={0.004}
            max={0.03}
            step={0.002}
            value={noiseSigmaPu}
            onChange={(e) => setNoiseSigmaPu(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-700"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Inject Gross Error Into Meter</label>
          <select
            value={badMeterIdx}
            onChange={(e) => {
              setBadMeterIdx(Number(e.target.value));
              setRemoveFlagged(false);
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-medium text-slate-900 dark:text-slate-100"
          >
            <option value={-1}>No Corrupted Meter (Gaussian Noise Only)</option>
            {seRes.meters.map((m) => (
              <option key={m.idx} value={m.idx}>
                Meter #{m.idx + 1}: {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span>Gross Error Bias</span>
            <span className="font-mono tabular-nums text-amber-800 dark:text-amber-300">
              {badMeterIdx < 0 ? '0.00' : `+${badErrorPu.toFixed(2)}`} pu
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={0.60}
            step={0.05}
            disabled={badMeterIdx < 0}
            value={badErrorPu}
            onChange={(e) => {
              setBadErrorPu(Number(e.target.value));
              setRemoveFlagged(false);
            }}
            className="mt-2 w-full accent-amber-600 disabled:opacity-40"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setRemoveFlagged((v) => !v)}
            className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors whitespace-nowrap ${
              removeFlagged
                ? 'border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                : 'bg-emerald-700 text-white hover:bg-emerald-800'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{removeFlagged ? 'Restore Purged Meter' : 'Purge Flagged Meter & Re-Solve'}</span>
          </button>
        </div>
      </div>

      {/* State Vector Comparison */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        {seRes.estStates.map((st, idx) => {
          const trueVal = seRes.trueStates[idx];
          return (
            <div key={st.label} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
              <div className="font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-400">{st.label}</div>
              <div className="text-base font-bold text-slate-950 dark:text-slate-50">
                x̂ = {st.value.toFixed(3)} {st.unit}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                True: {trueVal.value.toFixed(3)} {st.unit} · Err: {st.err >= 0 ? '+' : ''}
                {st.err.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>

      {/* 8-Meter Residual Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
              <th className="py-2.5 px-3 font-semibold"># &amp; Sensor</th>
              <th className="py-2.5 px-3 font-semibold text-right">True z</th>
              <th className="py-2.5 px-3 font-semibold text-right">Measured z</th>
              <th className="py-2.5 px-3 font-semibold text-right">Estimated h(x̂)</th>
              <th className="py-2.5 px-3 font-semibold text-right">Residual r_i</th>
              <th className="py-2.5 px-3 font-semibold text-right">Norm |r_i^N|</th>
              <th className="py-2.5 px-3 font-semibold">EMS Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
            {seRes.meters.map((m) => (
              <tr
                key={m.idx}
                className={
                  m.isRemoved
                    ? 'bg-slate-100/70 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500'
                    : m.isSuspect
                    ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                }
              >
                <td className="py-2.5 px-3 font-sans font-semibold">
                  #{m.idx + 1} · {m.label}
                </td>
                <td className="py-2.5 px-3 text-right">{m.zTrue.toFixed(3)}</td>
                <td className="py-2.5 px-3 text-right font-semibold">{m.zMeasured.toFixed(3)}</td>
                <td className="py-2.5 px-3 text-right text-emerald-800 dark:text-emerald-300">{m.zEstimated.toFixed(3)}</td>
                <td className="py-2.5 px-3 text-right">
                  {m.residual >= 0 ? '+' : ''}
                  {m.residual.toFixed(3)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold">
                  {m.isRemoved ? '—' : m.normResidual.toFixed(2)}
                </td>
                <td className="py-2.5 px-3 font-sans text-[11px] font-semibold">
                  {m.isRemoved ? (
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <Trash2 className="h-3 w-3" />
                      Purged from WLS
                    </span>
                  ) : m.isSuspect ? (
                    <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Suspect Bad Data (&gt; 3.0)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Valid
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

// =========================================================================
// 5. INTEGRATED ENERGY MANAGEMENT SIMULATION (ZIP LOAD + EMS WLS STEADY-STATE)
// =========================================================================
export const EnergyManagementSimPanel: React.FC = () => {
  // Stage 1: Steady-state ZIP Load Model Controls
  const [zPct, setZPct] = useState(40);
  const [iPct, setIPct] = useState(30);
  const [pPct, setPPct] = useState(30);
  const [vBusPu, setVBusPu] = useState(0.92);
  const [p0Pu, setP0Pu] = useState(1.0);
  const [xLinePu, setXLinePu] = useState(0.32);

  const zipRes = useMemo(
    () =>
      computeZipLoadStability({
        zPct,
        iPct,
        pPct,
        vBusPu,
        p0Pu,
        q0Pu: 0.25 * p0Pu,
        eSourcePu: 1.05,
        xLinePu,
      }),
    [zPct, iPct, pPct, vBusPu, p0Pu, xLinePu]
  );

  // Stage 2: Coupled WLS State Estimation Controls fed by ZIP steady-state power
  const [noiseSigmaPu, setNoiseSigmaPu] = useState(0.01);
  const [badMeterIdx, setBadMeterIdx] = useState<number>(2);
  const [badErrorPu, setBadErrorPu] = useState(0.35);
  const [removeFlagged, setRemoveFlagged] = useState(false);

  const seRes = useMemo(
    () =>
      solveWlsStateEstimation({
        noiseSigmaPu,
        badMeterIdx,
        badErrorPu: badMeterIdx < 0 ? 0 : badErrorPu,
        removeFlaggedMeter: removeFlagged,
        loadScalePu: zipRes.pAtVPu,
      }),
    [noiseSigmaPu, badMeterIdx, badErrorPu, removeFlagged, zipRes.pAtVPu]
  );

  const stabilityMarginPct =
    zipRes.zipPMaxPu > 0
      ? Math.max(0, ((zipRes.zipPMaxPu - zipRes.pAtVPu) / zipRes.zipPMaxPu) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Energy Management Simulation — Coupled ZIP Load &amp; WLS State Estimation
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Analyze steady-state Energy Management System operation: adjust ZIP voltage-dependent load composition to shift network power flow and voltage margin, then run Gauss-Newton WLS state estimation and bad-data detection on live SCADA telemetry.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
            {[
              { label: 'Residential Mix (40/30/30)', z: 40, i: 30, p: 30 },
              { label: 'Motor Dominant (10/10/80)', z: 10, i: 10, p: 80 },
              { label: 'Resistive Heating (85/15/0)', z: 85, i: 15, p: 0 },
            ].map((mix) => (
              <button
                key={mix.label}
                type="button"
                onClick={() => {
                  setZPct(mix.z);
                  setIPct(mix.i);
                  setPPct(mix.p);
                }}
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-800 dark:hover:text-emerald-300 whitespace-nowrap"
              >
                {mix.label}
              </button>
            ))}
          </div>
        </div>

        {/* Coupled Steady-State ZIP Controls + P-V Curve */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-4 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
              <div className="font-bold text-slate-900 dark:text-slate-100">
                Steady-State ZIP Load Modeling Controls
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-Impedance Z_p (P ∝ V²)</span>
                  <span className="font-mono tabular-nums">{(zipRes.zFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={zPct}
                  onChange={(e) => setZPct(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-Current I_p (P ∝ V)</span>
                  <span className="font-mono tabular-nums">{(zipRes.iFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={iPct}
                  onChange={(e) => setIPct(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>Constant-Power P_p (P = const)</span>
                  <span className="font-mono tabular-nums">{(zipRes.pFrac * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={pPct}
                  onChange={(e) => setPPct(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Bus V (pu)
                  </label>
                  <input
                    type="number"
                    min={0.65}
                    max={1.1}
                    step={0.01}
                    value={vBusPu}
                    onChange={(e) => setVBusPu(Math.max(0.65, Number(e.target.value)))}
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Base P₀ (pu)
                  </label>
                  <input
                    type="number"
                    min={0.4}
                    max={1.5}
                    step={0.05}
                    value={p0Pu}
                    onChange={(e) => setP0Pu(Math.max(0.4, Number(e.target.value)))}
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Feeder X (pu)
                  </label>
                  <input
                    type="number"
                    min={0.15}
                    max={0.55}
                    step={0.01}
                    value={xLinePu}
                    onChange={(e) => setXLinePu(Math.max(0.15, Number(e.target.value)))}
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  Steady ZIP P(V) / Q(V)
                </div>
                <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">
                  {zipRes.pAtVPu.toFixed(3)} / {zipRes.qAtVPu.toFixed(3)} pu
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                  P-V Collapse Margin
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                  {stabilityMarginPct.toFixed(1)}% (P_max {zipRes.zipPMaxPu.toFixed(2)})
                </div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 p-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
              Steady-State P-V Stability Envelope (ZIP Load vs Pure Constant-P)
            </h3>
            <div className="h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={zipRes.pvNoseCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-chart-grid)" />
                  <XAxis
                    dataKey="pLoadPu"
                    tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }}
                    label={{ value: 'Nominal P₀ (pu)', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--theme-chart-axis)' }}
                  />
                  <YAxis
                    domain={[0, 1.15]}
                    tick={{ fontSize: 10, fill: 'var(--theme-chart-axis)' }}
                    label={{ value: '|V| pu', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'var(--theme-chart-axis)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--theme-surface)',
                      borderColor: 'var(--theme-border)',
                      color: 'var(--theme-text)',
                      fontSize: 11,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="vZipUpper" name="ZIP Upper" stroke="#059669" strokeWidth={2.5} dot={false} connectNulls={false} />
                  <Line type="monotone" dataKey="vZipLower" name="ZIP Lower" stroke="#10b981" strokeDasharray="4 3" strokeWidth={1.8} dot={false} connectNulls={false} />
                  <Line type="monotone" dataKey="vPurePUpper" name="Pure-P Upper" stroke="#d97706" strokeWidth={2} dot={false} connectNulls={false} />
                  <Line type="monotone" dataKey="vPurePLower" name="Pure-P Lower" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1.5} dot={false} connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Coupled EMS WLS State Estimation Solver */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
              EMS WLS State Estimation Solver (Fed by Steady-State ZIP Demand: {zipRes.pAtVPu.toFixed(3)} pu)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Converged in {seRes.convergedIters} Gauss-Newton iterations over {8 - (seRes.meters.some((m) => m.isRemoved) ? 1 : 0)} active SCADA/PMU sensors (dof = {seRes.dof}).
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold shrink-0 ${
              seRes.badDataDetected
                ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200'
                : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {seRes.badDataDetected ? (
              <>
                <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <span className="font-mono tabular-nums">
                  Bad Data Detected · J = {seRes.chiSqJ.toFixed(1)} &gt; χ² = {seRes.chiSqThreshold95.toFixed(2)}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono tabular-nums">
                  Clean State Estimate · J = {seRes.chiSqJ.toFixed(2)} &lt; χ² = {seRes.chiSqThreshold95.toFixed(2)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-xs">
          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Telemetry Noise σ</span>
              <span className="font-mono tabular-nums">{noiseSigmaPu.toFixed(3)} pu</span>
            </div>
            <input
              type="range"
              min={0.004}
              max={0.03}
              step={0.002}
              value={noiseSigmaPu}
              onChange={(e) => setNoiseSigmaPu(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-700"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Corrupted Telemetry Meter
            </label>
            <select
              value={badMeterIdx}
              onChange={(e) => {
                setBadMeterIdx(Number(e.target.value));
                setRemoveFlagged(false);
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 font-medium text-slate-900 dark:text-slate-100"
            >
              <option value={-1}>None (Gaussian Noise Only)</option>
              {seRes.meters.map((m) => (
                <option key={m.idx} value={m.idx}>
                  Meter #{m.idx + 1}: {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Gross Bias Injection</span>
              <span className="font-mono tabular-nums text-amber-800 dark:text-amber-300">
                {badMeterIdx < 0 ? '0.00' : `+${badErrorPu.toFixed(2)}`} pu
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.6}
              step={0.05}
              disabled={badMeterIdx < 0}
              value={badErrorPu}
              onChange={(e) => {
                setBadErrorPu(Number(e.target.value));
                setRemoveFlagged(false);
              }}
              className="mt-2 w-full accent-amber-600 disabled:opacity-40"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setRemoveFlagged((v) => !v)}
              className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors whitespace-nowrap ${
                removeFlagged
                  ? 'border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'bg-emerald-700 text-white hover:bg-emerald-800'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{removeFlagged ? 'Restore Purged Meter' : 'Purge Flagged Meter & Re-Solve'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
          {seRes.estStates.map((st, idx) => {
            const trueVal = seRes.trueStates[idx];
            return (
              <div
                key={st.label}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-1"
              >
                <div className="font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {st.label}
                </div>
                <div className="text-base font-bold text-slate-950 dark:text-slate-50">
                  x̂ = {st.value.toFixed(3)} {st.unit}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  True: {trueVal.value.toFixed(3)} {st.unit} · Err: {st.err >= 0 ? '+' : ''}
                  {st.err.toFixed(3)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <th className="py-2.5 px-3 font-semibold"># &amp; Sensor</th>
                <th className="py-2.5 px-3 font-semibold text-right">True z</th>
                <th className="py-2.5 px-3 font-semibold text-right">Measured z</th>
                <th className="py-2.5 px-3 font-semibold text-right">Estimated h(x̂)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Residual r_i</th>
                <th className="py-2.5 px-3 font-semibold text-right">Norm |r_i^N|</th>
                <th className="py-2.5 px-3 font-semibold">EMS Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
              {seRes.meters.map((m) => (
                <tr
                  key={m.idx}
                  className={
                    m.isRemoved
                      ? 'bg-slate-100/70 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500'
                      : m.isSuspect
                      ? 'bg-amber-50/80 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                  }
                >
                  <td className="py-2.5 px-3 font-sans font-semibold">
                    #{m.idx + 1} · {m.label}
                  </td>
                  <td className="py-2.5 px-3 text-right">{m.zTrue.toFixed(3)}</td>
                  <td className="py-2.5 px-3 text-right font-semibold">{m.zMeasured.toFixed(3)}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-800 dark:text-emerald-300">
                    {m.zEstimated.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {m.residual >= 0 ? '+' : ''}
                    {m.residual.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold">
                    {m.isRemoved ? '—' : m.normResidual.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 font-sans text-[11px] font-semibold">
                    {m.isRemoved ? (
                      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <Trash2 className="h-3 w-3" />
                        Purged
                      </span>
                    ) : m.isSuspect ? (
                      <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Suspect (&gt; 3.0)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Valid
                      </span>
                    )}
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
