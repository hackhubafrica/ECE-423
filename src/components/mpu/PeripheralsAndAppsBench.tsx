import React, { useMemo, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import {
  compute8253Timer,
  computeAdcDac,
  decode8255ControlWord,
} from '../../utils/microprocessorMath';

interface PeripheralsAndAppsBenchProps {
  initialSubTab?: 'keypad_pio' | 'ppi_8255' | 'pit_8253' | 'adc_stepper';
  externalCw8255?: number;
  onCw8255Change?: (cw: number) => void;
}

// Common-cathode 7-segment pattern bits: [g, f, e, d, c, b, a]
const SEVEN_SEG_MAP: Record<string, { bits: number; segs: string }> = {
  '0': { bits: 0x3f, segs: 'abcdef' },
  '1': { bits: 0x06, segs: 'bc' },
  '2': { bits: 0x5b, segs: 'abdeg' },
  '3': { bits: 0x4f, segs: 'abcdg' },
  '4': { bits: 0x66, segs: 'bcfg' },
  '5': { bits: 0x6d, segs: 'acdfg' },
  '6': { bits: 0x7d, segs: 'acdefg' },
  '7': { bits: 0x07, segs: 'abc' },
  '8': { bits: 0x7f, segs: 'abcdefg' },
  '9': { bits: 0x6f, segs: 'abcdfg' },
  A: { bits: 0x77, segs: 'abcefg' },
  B: { bits: 0x7c, segs: 'cdefg' },
  C: { bits: 0x39, segs: 'adef' },
  D: { bits: 0x5e, segs: 'bcdeg' },
  E: { bits: 0x79, segs: 'adefg' },
  F: { bits: 0x71, segs: 'aefg' },
};

const STEPPER_SEQUENCES: Record<'wave' | 'full' | 'half', number[]> = {
  wave: [0b0001, 0b0010, 0b0100, 0b1000],
  full: [0b0011, 0b0110, 0b1100, 0b1001],
  half: [0b0001, 0b0011, 0b0010, 0b0110, 0b0100, 0b1100, 0b1000, 0b1001],
};

export const PeripheralsAndAppsBench: React.FC<PeripheralsAndAppsBenchProps> = ({
  initialSubTab = 'keypad_pio',
  externalCw8255,
  onCw8255Change,
}) => {
  const [subTab, setSubTab] = useState<'keypad_pio' | 'ppi_8255' | 'pit_8253' | 'adc_stepper'>(
    initialSubTab
  );

  // 1. Exam Q7 Keypad -> Z80 PIO -> 7-Segment LED
  const [pressedKey, setPressedKey] = useState<string>('5');
  const [commonCathode, setCommonCathode] = useState<boolean>(true);
  const keyNumeric = parseInt(pressedKey, 16);
  const segEntry = SEVEN_SEG_MAP[pressedKey] ?? SEVEN_SEG_MAP['0'];
  const portBHexByte = commonCathode ? segEntry.bits : (~segEntry.bits) & 0x7f;

  // 2. 8255 PPI Control Word
  const [internalCw8255, setInternalCw8255] = useState<number>(0x90); // Mode 0, PA In, PB Out, PC Out
  const cw8255 = externalCw8255 !== undefined ? externalCw8255 : internalCw8255;
  const decoded8255 = useMemo(() => decode8255ControlWord(cw8255), [cw8255]);

  const updateCw8255 = (nextCw: number) => {
    const byte = nextCw & 0xff;
    setInternalCw8255(byte);
    onCw8255Change?.(byte);
  };

  const toggleCwBit = (bitIdx: number) => {
    updateCw8255(cw8255 ^ (1 << bitIdx));
  };

  // 3. 8253 PIT Timer
  const [pitClockHz, setPitClockHz] = useState<number>(2_000_000);
  const [pitDesiredHz, setPitDesiredHz] = useState<number>(1000);
  const [pitBcd, setPitBcd] = useState<boolean>(false);
  const [pitMode, setPitMode] = useState<number>(3);
  const pitCalc = useMemo(
    () =>
      compute8253Timer({
        clockHz: pitClockHz,
        desiredHz: pitDesiredHz,
        bcdMode: pitBcd,
      }),
    [pitClockHz, pitDesiredHz, pitBcd]
  );

  // 4. ADC / DAC & 4-Phase Stepper Motor
  const [adcBits, setAdcBits] = useState<number>(8);
  const [vRef, setVRef] = useState<number>(5.12);
  const [vIn, setVIn] = useState<number>(2.5);
  const [dacCode, setDacCode] = useState<number>(128);
  const adcCalc = useMemo(
    () => computeAdcDac({ bits: adcBits, vRef, vIn, dacCode }),
    [adcBits, vRef, vIn, dacCode]
  );

  const [stepMode, setStepMode] = useState<'wave' | 'full' | 'half'>('full');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const seq = STEPPER_SEQUENCES[stepMode];
  const currentCoilBits = seq[stepIdx % seq.length];
  const stepAngleDeg =
    stepMode === 'half'
      ? ((stepIdx % seq.length) * 45) % 360
      : ((stepIdx % seq.length) * 90) % 360;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Z80 PIO Keypad→7-Seg, 8255 PPI, 8253 PIT, ADC/DAC &amp; Stepper Motor Bench
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Simulate Exam Q7 keypad display via Z80 PIO, build Intel 8255 control words, size 8253 timers, and step a 4-phase stepper motor.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
          {[
            { id: 'keypad_pio', label: '1. Exam Q7 Keypad → 7-Seg' },
            { id: 'ppi_8255', label: '2. 8255 PPI Builder' },
            { id: 'pit_8253', label: '3. 8253 PIT Timer' },
            { id: 'adc_stepper', label: '4. ADC/DAC & Stepper' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setSubTab(t.id as 'keypad_pio' | 'ppi_8255' | 'pit_8253' | 'adc_stepper')
              }
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 1. EXAM Q7 Z80 PIO KEYPAD -> 7-SEGMENT DISPLAY                   */}
      {/* ================================================================= */}
      {subTab === 'keypad_pio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              Push-Button Keypad (Port A Input)
            </div>
            <div className="grid grid-cols-4 gap-2">
              {Object.keys(SEVEN_SEG_MAP).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPressedKey(k)}
                  className={`cursor-pointer rounded-lg border py-2.5 font-mono text-sm font-bold transition-colors ${
                    pressedKey === k
                      ? 'border-amber-700 bg-amber-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCommonCathode((v) => !v)}
              className="cursor-pointer w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              LED Polarity: {commonCathode ? 'Common Cathode (Active 1)' : 'Common Anode (Active 0)'}
            </button>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-950 dark:text-slate-50">Z80 PIO Signal &amp; Register Trace</div>
            <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Port A Input (84H)</div>
                <div className="text-sm font-bold text-slate-950 dark:text-slate-50">
                  {keyNumeric.toString(16).toUpperCase().padStart(2, '0')}H
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{keyNumeric.toString(2).padStart(8, '0')}₂</div>
              </div>
              <div className="rounded border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
                <div className="font-sans text-[10px] font-semibold text-emerald-900 dark:text-emerald-200">Port B Output (85H)</div>
                <div className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                  {portBHexByte.toString(16).toUpperCase().padStart(2, '0')}H
                </div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">{portBHexByte.toString(2).padStart(8, '0')}₂</div>
              </div>
            </div>

            <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 space-y-1">
              <div>; Init Z80 PIO Simple I/O (86H=Ctrl A, 87H=Ctrl B)</div>
              <div>LD A, 4FH &nbsp;; Port A Mode 1/Input (or CFH+FFH Mode 3)</div>
              <div>OUT (86H), A</div>
              <div>LD A, 0FH &nbsp;; Port B Mode 0 Output</div>
              <div>OUT (87H), A</div>
              <div>POLL: IN A, (84H) → Lookup 7-Seg → OUT (85H), A</div>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 p-5 space-y-2">
            <svg viewBox="0 0 120 180" className="w-28 h-40" role="img" aria-label={`7-segment display showing ${pressedKey}`}>
              {[
                { key: 'a', x: 30, y: 15, w: 60, h: 12 },
                { key: 'b', x: 92, y: 29, w: 12, h: 54 },
                { key: 'c', x: 92, y: 95, w: 12, h: 54 },
                { key: 'd', x: 30, y: 151, w: 60, h: 12 },
                { key: 'e', x: 16, y: 95, w: 12, h: 54 },
                { key: 'f', x: 16, y: 29, w: 12, h: 54 },
                { key: 'g', x: 30, y: 83, w: 60, h: 12 },
              ].map((s) => {
                const lit = segEntry.segs.includes(s.key);
                return (
                  <rect
                    key={s.key}
                    x={s.x}
                    y={s.y}
                    width={s.w}
                    height={s.h}
                    rx={4}
                    fill={lit ? '#ef4444' : '#1e293b'}
                  />
                );
              })}
            </svg>
            <div className="font-mono text-xs text-slate-300">
              Active Segments: <strong className="text-white">{segEntry.segs.toUpperCase()}</strong>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. INTEL 8255 PPI CONTROL WORD BUILDER                            */}
      {/* ================================================================= */}
      {subTab === 'ppi_8255' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '90H: Mode 0 (PA In, PB/PC Out)', val: 0x90 },
                { label: '80H: Mode 0 (All Output)', val: 0x80 },
                { label: '9BH: Mode 0 (All Input)', val: 0x9b },
                { label: 'A4H: Mode 1 Handshake', val: 0xa4 },
                { label: '09H: BSR Set PC4=1', val: 0x09 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => updateCw8255(p.val)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-semibold ${
                    cw8255 === p.val
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="font-mono text-sm font-bold text-indigo-900 dark:text-indigo-200">
              Control Word = {cw8255.toString(16).toUpperCase().padStart(2, '0')}H (
              {cw8255.toString(2).padStart(8, '0')}₂)
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 font-mono text-xs">
            {[
              { b: 7, lbl: 'D7 ModeFlag' },
              { b: 6, lbl: 'D6 GrpA M1' },
              { b: 5, lbl: 'D5 GrpA M0' },
              { b: 4, lbl: 'D4 PA Dir' },
              { b: 3, lbl: 'D3 PC_hi' },
              { b: 2, lbl: 'D2 GrpB M' },
              { b: 1, lbl: 'D1 PB Dir' },
              { b: 0, lbl: 'D0 PC_lo' },
            ].map((bit) => {
              const on = Boolean((cw8255 >> bit.b) & 1);
              return (
                <button
                  key={bit.b}
                  type="button"
                  onClick={() => toggleCwBit(bit.b)}
                  className={`cursor-pointer rounded-lg border p-2.5 text-center transition-colors ${
                    on
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{bit.lbl}</div>
                  <div className="text-base font-bold mt-0.5">{on ? '1' : '0'}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-4 space-y-2 text-xs">
            <div className="font-bold text-emerald-950 dark:text-emerald-100">{decoded8255.summary}</div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 font-mono">
              <div className="rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Group A</div>
                <div className="font-bold">{decoded8255.groupAMode}</div>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Port A (00)</div>
                <div className="font-bold">{decoded8255.portADir}</div>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Port B (01)</div>
                <div className="font-bold">{decoded8255.portBDir}</div>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">PC Upper</div>
                <div className="font-bold">{decoded8255.portCHiDir}</div>
              </div>
              <div className="rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">PC Lower</div>
                <div className="font-bold">{decoded8255.portCLoDir}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. INTEL 8253 PIT TIMER / COUNTER                                 */}
      {/* ================================================================= */}
      {subTab === 'pit_8253' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
          <div className="lg:col-span-5 space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4">
            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Input Clock f_clk (Hz)
              </span>
              <input
                type="number"
                value={pitClockHz}
                onChange={(e) => setPitClockHz(Number(e.target.value) || 1)}
                className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
              />
            </label>
            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Output Frequency f_out (Hz)
              </span>
              <input
                type="number"
                value={pitDesiredHz}
                onChange={(e) => setPitDesiredHz(Number(e.target.value) || 1)}
                className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">8253 Mode</span>
                <select
                  value={pitMode}
                  onChange={(e) => setPitMode(Number(e.target.value))}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                >
                  <option value={0}>Mode 0 (Int Terminal)</option>
                  <option value={2}>Mode 2 (Rate Gen)</option>
                  <option value={3}>Mode 3 (Square Wave)</option>
                </select>
              </label>
              <label className="block">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Count Format</span>
                <select
                  value={pitBcd ? 'bcd' : 'bin'}
                  onChange={(e) => setPitBcd(e.target.value === 'bcd')}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
                >
                  <option value="bin">Binary (16-bit)</option>
                  <option value="bcd">BCD (Max 9999)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
              <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/35 p-3">
                <div className="font-sans text-[10px] font-semibold text-indigo-900 dark:text-indigo-200">Divisor Count N</div>
                <div className="text-base font-bold text-indigo-950 dark:text-indigo-100">{pitCalc.clampedN}</div>
                <div className="text-[11px] text-indigo-800 dark:text-indigo-300">{pitCalc.hexN}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Load LSB First</div>
                <div className="text-base font-bold text-slate-950 dark:text-slate-50">{pitCalc.lsbHex}</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">Load MSB Second</div>
                <div className="text-base font-bold text-slate-950 dark:text-slate-50">{pitCalc.msbHex}</div>
              </div>
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3">
                <div className="font-sans text-[10px] font-semibold text-emerald-900 dark:text-emerald-200">Actual f_out</div>
                <div className="text-base font-bold text-emerald-950 dark:text-emerald-100">{pitCalc.actualHz.toFixed(1)} Hz</div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">T = {pitCalc.periodMs.toFixed(2)} ms</div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
              <div>
                ; Counter 0 Control Word (LSB then MSB, Mode {pitMode}, {pitBcd ? 'BCD' : 'Binary'})
              </div>
              <div>
                LD A, {((0x30 | ((pitMode & 0x07) << 1) | (pitBcd ? 1 : 0)) & 0xff).toString(16).toUpperCase().padStart(2, '0')}H
                &nbsp;; OUT (CW_PORT), A
              </div>
              <div>LD A, {pitCalc.lsbHex} &nbsp;; OUT (C0_PORT), A (LSB)</div>
              <div>LD A, {pitCalc.msbHex} &nbsp;; OUT (C0_PORT), A (MSB)</div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. ADC / DAC QUANTIZATION + 4-PHASE STEPPER MOTOR                 */}
      {/* ================================================================= */}
      {subTab === 'adc_stepper' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
          {/* ADC/DAC Panel */}
          <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 space-y-3">
            <div className="font-bold text-sm text-slate-950 dark:text-slate-50">ADC &amp; DAC Conversion Analyzer</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="block">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Bits (n)</span>
                <select
                  value={adcBits}
                  onChange={(e) => setAdcBits(Number(e.target.value))}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono"
                >
                  {[4, 6, 8, 10, 12].map((b) => (
                    <option key={b} value={b}>{b}-bit</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">V_ref (V)</span>
                <input
                  type="number"
                  step="0.01"
                  value={vRef}
                  onChange={(e) => setVRef(Number(e.target.value) || 5)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono"
                />
              </label>
              <label className="block">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">ADC V_in (V)</span>
                <input
                  type="number"
                  step="0.05"
                  value={vIn}
                  onChange={(e) => setVIn(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono"
                />
              </label>
              <label className="block">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">DAC Code</span>
                <input
                  type="number"
                  value={dacCode}
                  onChange={(e) => setDacCode(Number(e.target.value) || 0)}
                  className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">1 LSB Step (ΔV = V_ref/2ⁿ)</div>
                <div className="text-sm font-bold text-slate-950 dark:text-slate-50">{adcCalc.lsbStepMv.toFixed(2)} mV</div>
              </div>
              <div className="rounded border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/35 p-2.5">
                <div className="font-sans text-[10px] text-indigo-900 dark:text-indigo-200">ADC Output Code</div>
                <div className="text-sm font-bold text-indigo-950 dark:text-indigo-100">
                  {adcCalc.adcCode} ({adcCalc.adcHex})
                </div>
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">Quantized V / Error</div>
                <div className="text-sm font-bold text-slate-950 dark:text-slate-50">
                  {adcCalc.quantizedV.toFixed(3)} V ({adcCalc.quantErrorMv.toFixed(1)} mV)
                </div>
              </div>
              <div className="rounded border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
                <div className="font-sans text-[10px] text-emerald-900 dark:text-emerald-200">DAC Output Voltage</div>
                <div className="text-sm font-bold text-emerald-950 dark:text-emerald-100">{adcCalc.dacOutV.toFixed(3)} V</div>
              </div>
            </div>
          </div>

          {/* 4-Phase Stepper Motor Bench */}
          <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm text-slate-950 dark:text-slate-50">4-Phase Stepper Motor Controller</div>
              <div className="flex gap-1">
                {(['wave', 'full', 'half'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setStepMode(m);
                      setStepIdx(0);
                    }}
                    className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-semibold capitalize ${
                      stepMode === m
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <svg viewBox="0 0 180 180" className="w-36 h-36 shrink-0" role="img" aria-label="4-phase stepper rotor">
                <circle cx="90" cy="90" r="66" fill="var(--theme-surface-muted)" stroke="var(--theme-border)" strokeWidth="1.5" />
                {[
                  { name: 'A', bit: 0, x: 90, y: 20 },
                  { name: 'B', bit: 1, x: 160, y: 90 },
                  { name: 'A̅', bit: 2, x: 90, y: 160 },
                  { name: 'B̅', bit: 3, x: 20, y: 90 },
                ].map((coil) => {
                  const on = Boolean((currentCoilBits >> coil.bit) & 1);
                  return (
                    <g key={coil.name}>
                      <circle
                        cx={coil.x}
                        cy={coil.y}
                        r={13}
                        fill={on ? '#f59e0b' : 'var(--theme-surface)'}
                        stroke={on ? '#b45309' : 'var(--theme-muted)'}
                        strokeWidth={1.6}
                      />
                      <text
                        x={coil.x}
                        y={coil.y + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="monospace"
                        fill={on ? '#ffffff' : 'var(--theme-wire)'}
                      >
                        {coil.name}
                      </text>
                    </g>
                  );
                })}
                {/* Rotor Arrow */}
                <g transform={`translate(90,90) rotate(${stepAngleDeg})`}>
                  <line x1="0" y1="16" x2="0" y2="-40" stroke="var(--theme-wire)" strokeWidth="3.5" strokeLinecap="round" />
                  <polygon points="0,-46 -6,-34 6,-34" fill="#dc2626" />
                  <circle cx="0" cy="0" r="7" fill="var(--theme-text)" />
                </g>
              </svg>

              <div className="flex-1 space-y-2.5 font-mono tabular-nums">
                <div>
                  <span className="font-sans text-slate-600 dark:text-slate-400">Out Port Byte: </span>
                  <strong className="text-sm text-slate-950 dark:text-slate-50">
                    0{currentCoilBits.toString(16).toUpperCase()}H ({currentCoilBits.toString(2).padStart(4, '0')}₂)
                  </strong>
                </div>
                <div>
                  <span className="font-sans text-slate-600 dark:text-slate-400">Rotor Angle: </span>
                  <strong className="text-sm text-indigo-900 dark:text-indigo-200">{stepAngleDeg}°</strong>
                  <span className="font-sans text-slate-500 dark:text-slate-400 ml-1">(Step #{stepIdx})</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1 font-sans">
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => i + 1)}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    <StepForward className="w-3.5 h-3.5" />
                    <span>Step CW</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => (i - 1 + seq.length * 100) % seq.length)}
                    className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    Step CCW
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepIdx(0)}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Zero</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
