import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Circle } from 'lucide-react';
import { MPU_WORKED_EXAMPLES } from '../../data/mpuPracticeData';
import { MPU_MODULE_META } from '../../data/mpuSyllabusData';
import {
  MpuCourseCode,
  MpuFailedAttempt,
  MpuModule,
} from '../../types/microprocessor';
import { SearchHighlightTarget } from '../../types/knowledgeGraph';
import {
  compute8253Timer,
  computeAdcDac,
  computeZ80DelayLoop,
  decode8255ControlWord,
} from '../../utils/microprocessorMath';

interface MpuSolverViewProps {
  course: MpuCourseCode;
  initialCalcId?: string;
  masteredExamples: string[];
  onToggleMastered: (id: string) => void;
  onRecordSolverFailure: (
    failure: Omit<MpuFailedAttempt, 'failCount' | 'lastFailedAt'>
  ) => void;
  highlightTarget?: SearchHighlightTarget | null;
}

type MpuCalcKey =
  | 'stack_trace'
  | 'delay_loop'
  | 'memory_sizing'
  | 'io_decoder'
  | 'timer_8253'
  | 'adc_dac';

const CALC_TABS: { id: MpuCalcKey; label: string }[] = [
  { id: 'stack_trace', label: '1. Stack & PUSH/POP' },
  { id: 'delay_loop', label: '2. Z80 Delay Loop (1s)' },
  { id: 'memory_sizing', label: '3. Memory Chip & Lines' },
  { id: 'io_decoder', label: '4. 8255 CW & Z80 PIO' },
  { id: 'timer_8253', label: '5. 8253 PIT Count' },
  { id: 'adc_dac', label: '6. ADC/DAC Quantization' },
];

export const MpuSolverView: React.FC<MpuSolverViewProps> = ({
  course,
  initialCalcId,
  masteredExamples,
  onToggleMastered,
  onRecordSolverFailure,
  highlightTarget,
}) => {
  const is382 = course === 'ece382';
  const accentBtn = is382
    ? 'bg-indigo-700 text-white hover:bg-indigo-800'
    : 'bg-amber-700 text-white hover:bg-amber-800';
  const accentText = is382 ? 'text-indigo-700 dark:text-indigo-300' : 'text-amber-700 dark:text-amber-300';
  const highlightRing = is382
    ? 'border-indigo-500 ring-2 ring-indigo-500/80 dark:ring-indigo-400/80'
    : 'border-amber-500 ring-2 ring-amber-500/80 dark:ring-amber-400/80';

  const [activeCalc, setActiveCalc] = useState<MpuCalcKey>(
    (initialCalcId as MpuCalcKey) || (is382 ? 'delay_loop' : 'io_decoder')
  );
  const [highlightedCalcId, setHighlightedCalcId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCalcId) {
      setActiveCalc(initialCalcId as MpuCalcKey);
    }
  }, [initialCalcId]);

  useEffect(() => {
    if (highlightTarget && highlightTarget.course === course) {
      setActiveCalc(highlightTarget.targetId as MpuCalcKey);
      setHighlightedCalcId(highlightTarget.targetId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`mpu-calc-btn-${course}-${highlightTarget.targetId}`)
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
  }, [highlightTarget, course]);

  // 1. Stack trace
  const [spInitHex, setSpInitHex] = useState('219A');
  const [pushCount, setPushCount] = useState(5);
  const stackTrace = useMemo(() => {
    const clean = parseInt(spInitHex.replace(/[^0-9A-Fa-f]/g, ''), 16);
    const start = Number.isNaN(clean) ? 0x219a : clean & 0xffff;
    const n = Math.max(1, Math.min(16, pushCount));
    const finalSp = (start - n * 2) & 0xffff;
    const lowByteAddr = finalSp;
    const highByteAddr = (start - 1) & 0xffff;
    return {
      startHex: `${start.toString(16).toUpperCase().padStart(4, '0')}H`,
      finalHex: `${finalSp.toString(16).toUpperCase().padStart(4, '0')}H`,
      rangeHex: `${lowByteAddr.toString(16).toUpperCase().padStart(4, '0')}H–${highByteAddr
        .toString(16)
        .toUpperCase()
        .padStart(4, '0')}H`,
      bytesUsed: n * 2,
    };
  }, [spInitHex, pushCount]);

  // 2. Delay Loop
  const [clkHz, setClkHz] = useState(1_000_000);
  const [targetSec, setTargetSec] = useState(1.0);
  const [outerN, setOuterN] = useState(108);
  const [innerN, setInnerN] = useState(250);
  const [innerLoopT, setInnerLoopT] = useState(37);
  const delayRes = useMemo(
    () =>
      computeZ80DelayLoop({
        clockHz: clkHz,
        targetSeconds: targetSec,
        outerCount: outerN,
        innerCount: innerN,
        innerLoopTStates: innerLoopT,
        outerOverheadTStates: 21,
        callRetTStates: 34,
      }),
    [clkHz, targetSec, outerN, innerN, innerLoopT]
  );

  // 3. Memory Chip Sizing
  const [memLines, setMemLines] = useState(12); // 2732 = 12
  const [baseAddrHex, setBaseAddrHex] = useState('0000');
  const memCalc = useMemo(() => {
    const m = Math.max(8, Math.min(16, memLines));
    const bytes = 1 << m;
    const baseNum = parseInt(baseAddrHex.replace(/[^0-9A-Fa-f]/g, ''), 16) || 0;
    const alignedBase = baseNum & (~(bytes - 1) & 0xffff);
    const endNum = (alignedBase + bytes - 1) & 0xffff;
    return {
      bytes,
      kb: bytes / 1024,
      decoderLines: 16 - m,
      chipPins: `A${m - 1}–A0`,
      range: `${alignedBase.toString(16).toUpperCase().padStart(4, '0')}H–${endNum
        .toString(16)
        .toUpperCase()
        .padStart(4, '0')}H`,
    };
  }, [memLines, baseAddrHex]);

  // 4. 8255 CW Hex + Z80 PIO Quick Solver
  const [cwHex, setCwHex] = useState('90');
  const cwDecoded = useMemo(() => {
    const val = parseInt(cwHex.replace(/[^0-9A-Fa-f]/g, ''), 16);
    return decode8255ControlWord(Number.isNaN(val) ? 0x90 : val);
  }, [cwHex]);

  // 5. 8253 PIT
  const [fClk8253, setFClk8253] = useState(2_000_000);
  const [fOut8253, setFOut8253] = useState(1000);
  const pitRes = useMemo(
    () => compute8253Timer({ clockHz: fClk8253, desiredHz: fOut8253, bcdMode: false }),
    [fClk8253, fOut8253]
  );

  // 6. ADC/DAC
  const [adcBits, setAdcBits] = useState(8);
  const [vRef, setVRef] = useState(5.12);
  const [vIn, setVIn] = useState(2.5);
  const adcRes = useMemo(
    () => computeAdcDac({ bits: adcBits, vRef, vIn, dacCode: 128 }),
    [adcBits, vRef, vIn]
  );

  const courseExamples = useMemo(
    () => MPU_WORKED_EXAMPLES.filter((e) => e.course === course),
    [course]
  );

  const flagCalcWeak = (calcId: string, title: string, reason: string) => {
    const mod = is382 ? MpuModule.MPU_TIMING_MEM : MpuModule.IFC_PIO_HANDSHAKE;
    onRecordSolverFailure({
      id: `calc_${course}_${calcId}`,
      title,
      module: mod,
      source: 'calculator',
      recommendedCalc: calcId,
      lastReason: reason,
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50">
          {is382
            ? 'ECE 382 Step-by-Step Solvers & Past Worked Problems'
            : 'ECE 481 CAT II / Exam Step-by-Step Solvers & Walkthroughs'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Verify stack pointers, 1-second delay loop T-states, 2732/6116 memory ranges, 8255/8253 control words, and review full CAT II / Exam derivations.
        </p>
      </div>

      {/* Interactive Parameter Calculators */}
      <section
        className={`rounded-xl border bg-white dark:bg-slate-900 p-6 space-y-5 transition-all ${
          highlightedCalcId === activeCalc
            ? highlightRing
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-4">
          {CALC_TABS.map((t) => {
            const isHighlighted = highlightedCalcId === t.id;
            return (
              <button
                key={t.id}
                id={`mpu-calc-btn-${course}-${t.id}`}
                type="button"
                onClick={() => setActiveCalc(t.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeCalc === t.id
                    ? accentBtn + ' border-transparent'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                } ${
                  isHighlighted
                    ? is382
                      ? 'ring-2 ring-indigo-500 dark:ring-indigo-400 ring-offset-1 dark:ring-offset-slate-900'
                      : 'ring-2 ring-amber-500 dark:ring-amber-400 ring-offset-1 dark:ring-offset-slate-900'
                    : ''
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 1. Stack Trace Solver */}
        {activeCalc === 'stack_trace' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
            <div className="space-y-3">
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Initial SP (Hex, e.g. 219A)</span>
                <input
                  type="text"
                  value={spInitHex}
                  onChange={(e) => setSpInitHex(e.target.value.toUpperCase())}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Number of 16-bit PUSH Instructions</span>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={pushCount}
                  onChange={(e) => setPushCount(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono"
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2 font-mono tabular-nums">
              <div>Start SP: <strong>{stackTrace.startHex}</strong></div>
              <div>Total Bytes Pushed: <strong>{stackTrace.bytesUsed} bytes</strong></div>
              <div>Occupied Stack Memory: <strong className="text-indigo-900 dark:text-indigo-200">{stackTrace.rangeHex}</strong></div>
              <div>Final SP: <strong className="text-emerald-800 dark:text-emerald-300">{stackTrace.finalHex}</strong></div>
            </div>
          </div>
        )}

        {/* 2. Delay Loop Solver */}
        {activeCalc === 'delay_loop' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Clock (Hz)</span>
                <input
                  type="number"
                  value={clkHz}
                  onChange={(e) => setClkHz(Number(e.target.value) || 1_000_000)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Target Delay (s)</span>
                <input
                  type="number"
                  step="0.1"
                  value={targetSec}
                  onChange={(e) => setTargetSec(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Outer Loop (C)</span>
                <input
                  type="number"
                  value={outerN}
                  onChange={(e) => setOuterN(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Inner Loop (B)</span>
                <input
                  type="number"
                  value={innerN}
                  onChange={(e) => setInnerN(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block col-span-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Inner T-states / iter (e.g. 6 NOPs + DJNZ = 37T)</span>
                <input
                  type="number"
                  value={innerLoopT}
                  onChange={(e) => setInnerLoopT(Number(e.target.value) || 13)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2 font-mono tabular-nums">
              <div>1 T-State Period: <strong>{delayRes.tPeriodUs.toFixed(3)} µs</strong></div>
              <div>Target Budget: <strong>{Math.round(delayRes.targetTStates).toLocaleString()} T</strong></div>
              <div>Achieved T-States: <strong>{delayRes.totalTStates.toLocaleString()} T</strong></div>
              <div>Achieved Delay: <strong className="text-emerald-800 dark:text-emerald-300">{delayRes.achievedSeconds.toFixed(4)} s</strong> ({delayRes.errorPct >= 0 ? '+' : ''}{delayRes.errorPct.toFixed(2)}%)</div>
            </div>
          </div>
        )}

        {/* 3. Memory Chip Sizing */}
        {activeCalc === 'memory_sizing' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
            <div className="space-y-3">
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Memory Chip Preset / Address Lines</span>
                <select
                  value={memLines}
                  onChange={(e) => setMemLines(Number(e.target.value))}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono"
                >
                  <option value={10}>1 KB (1024×8) — 10 lines (A9–A0)</option>
                  <option value={11}>2 KB (6116 2048×8) — 11 lines (A10–A0)</option>
                  <option value={12}>4 KB (2732 4096×8) — 12 lines (A11–A0)</option>
                  <option value={13}>8 KB (2764 8192×8) — 13 lines (A12–A0)</option>
                  <option value={14}>16 KB (16384×8) — 14 lines (A13–A0)</option>
                  <option value={15}>32 KB (62256) — 15 lines (A14–A0)</option>
                </select>
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Base Address (Hex, e.g. 0000 or 2000)</span>
                <input
                  type="text"
                  value={baseAddrHex}
                  onChange={(e) => setBaseAddrHex(e.target.value.toUpperCase())}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono"
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2 font-mono tabular-nums">
              <div>Capacity: <strong>{memCalc.bytes.toLocaleString()} bytes ({memCalc.kb} KB)</strong></div>
              <div>Chip Address Pins: <strong>{memCalc.chipPins}</strong></div>
              <div>Upper Decoder Lines: <strong>{memCalc.decoderLines} lines (A15..A{memLines})</strong></div>
              <div>Aligned Range: <strong className="text-emerald-800 dark:text-emerald-300">{memCalc.range}</strong></div>
            </div>
          </div>
        )}

        {/* 4. 8255 CW & PIO */}
        {activeCalc === 'io_decoder' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
            <label className="block">
              <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">8255 PPI Control Word (Hex, e.g. 90, 80, 9B, 09)</span>
              <input
                type="text"
                value={cwHex}
                onChange={(e) => setCwHex(e.target.value.toUpperCase())}
                className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 font-mono"
              />
            </label>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5">
              <div className="font-bold text-slate-950 dark:text-slate-50">{cwDecoded.summary}</div>
              <div className="font-mono text-slate-700 dark:text-slate-300">
                PA: {cwDecoded.portADir} · PB: {cwDecoded.portBDir} · PC_hi: {cwDecoded.portCHiDir} · PC_lo: {cwDecoded.portCLoDir}
              </div>
              <div className="text-slate-500 dark:text-slate-400 pt-1">
                Tip: For full Z80 PIO 74LS138 port decoding (84H–87H), open the 74LS138 Lab.
              </div>
            </div>
          </div>
        )}

        {/* 5. 8253 Timer */}
        {activeCalc === 'timer_8253' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Input CLK (Hz)</span>
                <input
                  type="number"
                  value={fClk8253}
                  onChange={(e) => setFClk8253(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Desired Output (Hz)</span>
                <input
                  type="number"
                  value={fOut8253}
                  onChange={(e) => setFOut8253(Number(e.target.value) || 1)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5 font-mono tabular-nums">
              <div>Divisor N = {pitRes.clampedN} (<strong>{pitRes.hexN}</strong>)</div>
              <div>Load Sequence: LSB <strong>{pitRes.lsbHex}</strong> → MSB <strong>{pitRes.msbHex}</strong></div>
              <div>Actual Output: <strong className="text-emerald-800 dark:text-emerald-300">{pitRes.actualHz.toFixed(2)} Hz</strong></div>
            </div>
          </div>
        )}

        {/* 6. ADC/DAC */}
        {activeCalc === 'adc_dac' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center text-xs">
            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Bits</span>
                <input
                  type="number"
                  value={adcBits}
                  onChange={(e) => setAdcBits(Number(e.target.value) || 8)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">V_ref (V)</span>
                <input
                  type="number"
                  step="0.01"
                  value={vRef}
                  onChange={(e) => setVRef(Number(e.target.value) || 5)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">V_in (V)</span>
                <input
                  type="number"
                  step="0.05"
                  value={vIn}
                  onChange={(e) => setVIn(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1.5 font-mono"
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5 font-mono tabular-nums">
              <div>1 LSB Step = <strong>{adcRes.lsbStepMv.toFixed(2)} mV</strong></div>
              <div>ADC Digital Code = <strong>{adcRes.adcCode} ({adcRes.adcHex})</strong></div>
              <div>Quantized = {adcRes.quantizedV.toFixed(3)} V (err {adcRes.quantErrorMv.toFixed(2)} mV)</div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() =>
              flagCalcWeak(
                activeCalc,
                CALC_TABS.find((t) => t.id === activeCalc)?.label || activeCalc,
                'Flagged calculator parameter setup for further review'
              )
            }
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Flag Formula for Weak Topics</span>
          </button>
        </div>
      </section>

      {/* Step-by-Step Worked Examples & CAT II / Exam Solutions */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          {is382 ? 'ECE 382 Worked Problems' : 'ECE 481 CAT II & Past Exam Step-by-Step Solutions'}
        </h2>
        {courseExamples.map((ex) => {
          const done = masteredExamples.includes(ex.id);
          return (
            <div
              key={ex.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`font-semibold ${accentText}`}>{ex.catRelevance}</span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="text-slate-600 dark:text-slate-400">{MPU_MODULE_META[ex.module].shortTitle}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">{ex.title}</h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
                    {ex.problemStatement}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleMastered(ex.id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      done
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    )}
                    <span>{done ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRecordSolverFailure({
                        id: ex.id,
                        title: ex.title,
                        module: ex.module,
                        source: 'example',
                        recommendedCalc: is382 ? 'delay_loop' : 'io_decoder',
                        lastReason: 'Marked worked derivation for extra practice',
                      })
                    }
                    className="cursor-pointer rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                  >
                    Flag Weak
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
                  <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">Given &amp; Find</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                    {ex.given.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
                  <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">Governing Equations</div>
                  <ul className="space-y-1 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {ex.governingEquations.map((eq) => (
                      <li key={eq}>{eq}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {ex.steps.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-3 space-y-1"
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100">{st.label}</div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-800 dark:text-slate-200">
                      {st.calculation}
                    </pre>
                    {st.note && <div className="text-[11px] text-amber-800 dark:text-amber-300">{st.note}</div>}
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3 text-xs">
                <strong className="text-emerald-950 dark:text-emerald-100">Final Answer: </strong>
                <span className="font-mono font-semibold text-emerald-900 dark:text-emerald-200">{ex.finalAnswer}</span>
              </div>

              <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3 text-xs text-amber-950 dark:text-amber-100">
                <strong>Exam Trap: </strong>
                {ex.examTrap}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
