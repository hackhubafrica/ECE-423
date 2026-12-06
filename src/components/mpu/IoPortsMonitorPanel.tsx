import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, RotateCcw } from 'lucide-react';
import { decode8255ControlWord } from '../../utils/microprocessorMath';

export interface Ppi8255BenchState {
  basePort: number; // e.g. 0x80 -> PA=80H, PB=81H, PC=82H, CWR=83H
  modeSetWord: number; // Last D7=1 mode control word (default 0x90)
  lastCwrWord: number; // Last CWR byte written (Mode Set or BSR)
  paOutLatch: number;
  paExtIn: number;
  pbOutLatch: number;
  pbExtIn: number;
  pcOutLatch: number;
  pcExtIn: number;
  lastEvent: string;
}

export const INITIAL_PPI_8255_STATE: Ppi8255BenchState = {
  basePort: 0x80,
  modeSetWord: 0x90, // Mode 0: PA=In, PB=Out, PC_hi=Out, PC_lo=Out
  lastCwrWord: 0x90,
  paOutLatch: 0x00,
  paExtIn: 0x55,
  pbOutLatch: 0x0f,
  pbExtIn: 0x00,
  pcOutLatch: 0xa5,
  pcExtIn: 0x00,
  lastEvent: 'Mode 0 (90H): PA configured as Input, PB & PC as Outputs.',
};

export function applyPpi8255Write(
  prev: Ppi8255BenchState,
  offset: 0 | 1 | 2 | 3,
  value: number,
  sourceLabel: string
): Ppi8255BenchState {
  const byte = value & 0xff;
  const hex = `${byte.toString(16).toUpperCase().padStart(2, '0')}H`;
  const portHex = `${((prev.basePort + offset) & 0xff)
    .toString(16)
    .toUpperCase()
    .padStart(2, '0')}H`;

  if (offset === 0) {
    return {
      ...prev,
      paOutLatch: byte,
      lastEvent: `${sourceLabel}: Write PA (${portHex}) ← ${hex}`,
    };
  }
  if (offset === 1) {
    return {
      ...prev,
      pbOutLatch: byte,
      lastEvent: `${sourceLabel}: Write PB (${portHex}) ← ${hex}`,
    };
  }
  if (offset === 2) {
    return {
      ...prev,
      pcOutLatch: byte,
      lastEvent: `${sourceLabel}: Write PC (${portHex}) ← ${hex}`,
    };
  }

  // Offset 3: Control Word Register (D7=1 Mode Set vs D7=0 BSR)
  if ((byte & 0x80) !== 0) {
    return {
      ...prev,
      modeSetWord: byte,
      lastCwrWord: byte,
      // Real 8255 clears output latches on Mode Set write
      paOutLatch: 0x00,
      pbOutLatch: 0x00,
      pcOutLatch: 0x00,
      lastEvent: `${sourceLabel}: CWR (${portHex}) Mode Set ← ${hex}`,
    };
  }

  // BSR Mode: modify single bit PC0..PC7 in pcOutLatch without changing Mode Set
  const bit = (byte >> 1) & 0x07;
  const setBit = Boolean(byte & 0x01);
  const nextPc = setBit ? prev.pcOutLatch | (1 << bit) : prev.pcOutLatch & ~(1 << bit);
  return {
    ...prev,
    lastCwrWord: byte,
    pcOutLatch: nextPc & 0xff,
    lastEvent: `${sourceLabel}: BSR (${portHex}) PC${bit} ← ${setBit ? '1' : '0'}`,
  };
}

export function readPpi8255EffectivePorts(state: Ppi8255BenchState) {
  const decoded = decode8255ControlWord(state.modeSetWord);
  const paIsOut = decoded.portADir === 'Output';
  const pbIsOut = decoded.portBDir === 'Output';
  const pcHiIsOut = decoded.portCHiDir === 'Output';
  const pcLoIsOut = decoded.portCLoDir === 'Output';

  const paVal = (paIsOut ? state.paOutLatch : state.paExtIn) & 0xff;
  const pbVal = (pbIsOut ? state.pbOutLatch : state.pbExtIn) & 0xff;
  const pcVal =
    (((pcHiIsOut ? state.pcOutLatch : state.pcExtIn) & 0xf0) |
      ((pcLoIsOut ? state.pcOutLatch : state.pcExtIn) & 0x0f)) &
    0xff;

  return {
    decoded,
    paIsOut,
    pbIsOut,
    pcHiIsOut,
    pcLoIsOut,
    paVal,
    pbVal,
    pcVal,
  };
}

function fmtHex2(v: number): string {
  return `${(v & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`;
}

function fmtBin8Grouped(v: number): string {
  const b = (v & 0xff).toString(2).padStart(8, '0');
  return `${b.slice(0, 4)} ${b.slice(4)}`;
}

function parseHexByte(raw: string): number | null {
  const cleaned = raw.trim().replace(/^0x/i, '').replace(/h$/i, '').replace(/[^0-9a-f]/gi, '');
  if (!cleaned) return null;
  const n = parseInt(cleaned, 16);
  return Number.isNaN(n) ? null : n & 0xff;
}

interface IoPortsMonitorPanelProps {
  state: Ppi8255BenchState;
  onChange: React.Dispatch<React.SetStateAction<Ppi8255BenchState>>;
  accentTheme: 'indigo' | 'amber';
}

export const IoPortsMonitorPanel: React.FC<IoPortsMonitorPanelProps> = ({
  state,
  onChange,
  accentTheme,
}) => {
  const [expanded, setExpanded] = useState<boolean>(true);

  const { decoded, paIsOut, pbIsOut, pcHiIsOut, pcLoIsOut, paVal, pbVal, pcVal } =
    readPpi8255EffectivePorts(state);

  const handleToggleBit = (port: 'PA' | 'PB' | 'PC', bitIdx: number) => {
    onChange((prev) => {
      const dec = decode8255ControlWord(prev.modeSetWord);
      if (port === 'PA') {
        const isOut = dec.portADir === 'Output';
        const nextVal = ((isOut ? prev.paOutLatch : prev.paExtIn) ^ (1 << bitIdx)) & 0xff;
        return {
          ...prev,
          ...(isOut ? { paOutLatch: nextVal } : { paExtIn: nextVal }),
          lastEvent: `Manual ${isOut ? 'Output Latch' : 'External Input'} PA${bitIdx} → ${
            (nextVal >> bitIdx) & 1
          } (${fmtHex2(nextVal)})`,
        };
      }
      if (port === 'PB') {
        const isOut = dec.portBDir === 'Output';
        const nextVal = ((isOut ? prev.pbOutLatch : prev.pbExtIn) ^ (1 << bitIdx)) & 0xff;
        return {
          ...prev,
          ...(isOut ? { pbOutLatch: nextVal } : { pbExtIn: nextVal }),
          lastEvent: `Manual ${isOut ? 'Output Latch' : 'External Input'} PB${bitIdx} → ${
            (nextVal >> bitIdx) & 1
          } (${fmtHex2(nextVal)})`,
        };
      }
      // PC bit-level nibble direction
      const bitIsOut = bitIdx >= 4 ? dec.portCHiDir === 'Output' : dec.portCLoDir === 'Output';
      const nextOut = bitIsOut ? (prev.pcOutLatch ^ (1 << bitIdx)) & 0xff : prev.pcOutLatch;
      const nextIn = !bitIsOut ? (prev.pcExtIn ^ (1 << bitIdx)) & 0xff : prev.pcExtIn;
      const effectivePc =
        (((dec.portCHiDir === 'Output' ? nextOut : nextIn) & 0xf0) |
          ((dec.portCLoDir === 'Output' ? nextOut : nextIn) & 0x0f)) &
        0xff;
      return {
        ...prev,
        pcOutLatch: nextOut,
        pcExtIn: nextIn,
        lastEvent: `Manual ${bitIsOut ? 'Output Latch' : 'External Input'} PC${bitIdx} → ${
          (effectivePc >> bitIdx) & 1
        } (${fmtHex2(effectivePc)})`,
      };
    });
  };

  const applyManualHexWrite = (port: 'PA' | 'PB' | 'PC', parsed: number) => {
    onChange((prev) => {
      const dec = decode8255ControlWord(prev.modeSetWord);
      if (port === 'PA') {
        const isOut = dec.portADir === 'Output';
        return {
          ...prev,
          ...(isOut ? { paOutLatch: parsed } : { paExtIn: parsed }),
          lastEvent: `Monitor ${isOut ? 'Output Test' : 'Input Drive'} PA = ${fmtHex2(parsed)}`,
        };
      }
      if (port === 'PB') {
        const isOut = dec.portBDir === 'Output';
        return {
          ...prev,
          ...(isOut ? { pbOutLatch: parsed } : { pbExtIn: parsed }),
          lastEvent: `Monitor ${isOut ? 'Output Test' : 'Input Drive'} PB = ${fmtHex2(parsed)}`,
        };
      }
      const nextOut =
        ((dec.portCHiDir === 'Output' ? parsed : prev.pcOutLatch) & 0xf0) |
        ((dec.portCLoDir === 'Output' ? parsed : prev.pcOutLatch) & 0x0f);
      const nextIn =
        ((dec.portCHiDir === 'Input' ? parsed : prev.pcExtIn) & 0xf0) |
        ((dec.portCLoDir === 'Input' ? parsed : prev.pcExtIn) & 0x0f);
      return {
        ...prev,
        pcOutLatch: nextOut & 0xff,
        pcExtIn: nextIn & 0xff,
        lastEvent: `Monitor Update PC = ${fmtHex2(parsed)}`,
      };
    });
  };

  const portAddress = (offset: number) => fmtHex2((state.basePort + offset) & 0xff);
  const activeBorder =
    accentTheme === 'indigo' ? 'border-indigo-200 dark:border-indigo-800/70' : 'border-amber-200 dark:border-amber-800/70';

  return (
    <section
      aria-label="I/O Ports Monitor"
      className={`rounded-xl border ${activeBorder} bg-white dark:bg-slate-900 overflow-hidden`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-slate-800 dark:text-slate-200 shrink-0" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950 dark:text-slate-50">
              I/O Ports Monitor
            </h2>
          </div>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            8255A PPI ({portAddress(0)}–{portAddress(3)})
          </span>
          <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded px-2 py-0.5">
            CWR={fmtHex2(state.modeSetWord)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            <span>Base</span>
            <select
              value={state.basePort}
              onChange={(e) => {
                const nextBase = Number(e.target.value) & 0xff;
                onChange((prev) => ({
                  ...prev,
                  basePort: nextBase,
                  lastEvent: `8255 PPI base mapped to ${fmtHex2(nextBase)}–${fmtHex2(
                    nextBase + 3
                  )}`,
                }));
              }}
              aria-label="8255 PPI Base Port Address"
              className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-[11px] font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value={0x80}>80H–83H (ECE 481 Default)</option>
              <option value={0x60}>60H–63H (Partial Lab)</option>
              <option value={0x00}>00H–03H (Low Ports)</option>
              {![0x80, 0x60, 0x00].includes(state.basePort) && (
                <option value={state.basePort}>
                  {fmtHex2(state.basePort)}–{fmtHex2(state.basePort + 3)} (Decoded Map)
                </option>
              )}
            </select>
          </label>

          <button
            type="button"
            onClick={() => onChange(INITIAL_PPI_8255_STATE)}
            className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Ports</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Expand PA/PB/PC</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Summary when collapsed */}
      {!expanded && (
        <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums bg-white dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <strong>PA</strong> ({paIsOut ? 'OUT' : 'IN'}): {fmtHex2(paVal)} (
              {fmtBin8Grouped(paVal)})
            </span>
            <span>
              <strong>PB</strong> ({pbIsOut ? 'OUT' : 'IN'}): {fmtHex2(pbVal)} (
              {fmtBin8Grouped(pbVal)})
            </span>
            <span>
              <strong>PC</strong>: {fmtHex2(pcVal)} ({fmtBin8Grouped(pcVal)})
            </span>
          </div>
          <span className="font-sans text-[11px] text-slate-600 dark:text-slate-400">{state.lastEvent}</span>
        </div>
      )}

      {/* Full PA / PB / PC Monitor */}
      {expanded && (
        <div className="p-3.5 space-y-3">
          {/* Quick Mode / Direction Preset Strip + Activity Note */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-600 dark:text-slate-400 mr-0.5">8255 Mode:</span>
              {[
                { label: '90H (PA In · PB/PC Out)', val: 0x90 },
                { label: '80H (All Output)', val: 0x80 },
                { label: '9BH (All Input)', val: 0x9b },
                { label: '89H (PA/PB Out · PC In)', val: 0x89 },
              ].map((m) => (
                <button
                  key={m.val}
                  type="button"
                  onClick={() =>
                    onChange((prev) => applyPpi8255Write(prev, 3, m.val, 'Monitor CWR'))
                  }
                  className={`cursor-pointer rounded border px-2 py-0.5 font-semibold transition-colors whitespace-nowrap ${
                    state.modeSetWord === m.val
                      ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-full">
              {state.lastEvent}
            </div>
          </div>

          {/* PA / PB / PC Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* PORT A */}
            <PortCard
              portName="PA (Port A)"
              portAddrHex={portAddress(0)}
              directionLabel={paIsOut ? 'OUTPUT (CPU → Pins)' : 'INPUT (Pins → CPU)'}
              isUniformOutput={paIsOut}
              value={paVal}
              onApplyByte={(b) => applyManualHexWrite('PA', b)}
              onToggleBit={(b) => handleToggleBit('PA', b)}
              bitIsOutputFn={() => paIsOut}
              subNote={
                paIsOut
                  ? `${decoded.groupAMode} · Driven by CPU OUT`
                  : `${decoded.groupAMode} · Latch=${fmtHex2(state.paOutLatch)}`
              }
              accent="emerald"
            />

            {/* PORT B */}
            <PortCard
              portName="PB (Port B)"
              portAddrHex={portAddress(1)}
              directionLabel={pbIsOut ? 'OUTPUT (CPU → Pins)' : 'INPUT (Pins → CPU)'}
              isUniformOutput={pbIsOut}
              value={pbVal}
              onApplyByte={(b) => applyManualHexWrite('PB', b)}
              onToggleBit={(b) => handleToggleBit('PB', b)}
              bitIsOutputFn={() => pbIsOut}
              subNote={
                pbIsOut
                  ? `${decoded.groupBMode} · Driven by CPU OUT`
                  : `${decoded.groupBMode} · Latch=${fmtHex2(state.pbOutLatch)}`
              }
              accent="indigo"
            />

            {/* PORT C */}
            <PortCard
              portName="PC (Port C)"
              portAddrHex={portAddress(2)}
              directionLabel={`Hi:${pcHiIsOut ? 'OUT' : 'IN'} · Lo:${pcLoIsOut ? 'OUT' : 'IN'}`}
              isUniformOutput={pcHiIsOut && pcLoIsOut}
              value={pcVal}
              onApplyByte={(b) => applyManualHexWrite('PC', b)}
              onToggleBit={(b) => handleToggleBit('PC', b)}
              bitIsOutputFn={(b) => (b >= 4 ? pcHiIsOut : pcLoIsOut)}
              subNote="Upper PC7–4 / Lower PC3–0 independent · BSR supported"
              accent="amber"
            />
          </div>
        </div>
      )}
    </section>
  );
};

interface PortCardProps {
  portName: string;
  portAddrHex: string;
  directionLabel: string;
  isUniformOutput: boolean;
  value: number;
  onApplyByte: (val: number) => void;
  onToggleBit: (bitIdx: number) => void;
  bitIsOutputFn: (bitIdx: number) => boolean;
  subNote: string;
  accent: 'emerald' | 'indigo' | 'amber';
}

const PortCard: React.FC<PortCardProps> = ({
  portName,
  portAddrHex,
  directionLabel,
  isUniformOutput,
  value,
  onApplyByte,
  onToggleBit,
  bitIsOutputFn,
  subNote,
  accent,
}) => {
  const [focused, setFocused] = useState<boolean>(false);
  const [draft, setDraft] = useState<string>(fmtHex2(value));

  const displayInput = focused ? draft : fmtHex2(value);

  const headerStyles =
    accent === 'emerald'
      ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
      : accent === 'indigo'
      ? 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-950 dark:text-indigo-100'
      : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100';

  const highBitStyles =
    accent === 'emerald'
      ? 'border-emerald-600 bg-emerald-600 text-white'
      : accent === 'indigo'
      ? 'border-indigo-600 bg-indigo-600 text-white'
      : 'border-amber-600 bg-amber-600 text-white';

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/35 overflow-hidden flex flex-col">
      <div className={`flex items-center justify-between gap-2 border-b px-3 py-2 ${headerStyles}`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-bold truncate">{portName}</span>
          <span className="font-mono text-[10px] font-semibold opacity-80">({portAddrHex})</span>
        </div>
        <span className="font-mono text-[10px] font-bold uppercase whitespace-nowrap">
          {directionLabel}
        </span>
      </div>

      <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
        {/* Hex & Binary Live Readout + Direct Verify Input */}
        <div className="flex items-center justify-between gap-2">
          <div className="font-mono tabular-nums">
            <div className="text-lg font-bold text-slate-950 dark:text-slate-50 leading-tight">{fmtHex2(value)}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">{fmtBin8Grouped(value)}₂</div>
          </div>

          <label className="text-right">
            <span className="block text-[9px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-0.5">
              {isUniformOutput ? 'Verify Out' : 'Drive In'}
            </span>
            <input
              type="text"
              value={displayInput}
              onFocus={() => {
                setFocused(true);
                setDraft(fmtHex2(value));
              }}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                const raw = e.target.value.toUpperCase();
                setDraft(raw);
                const parsed = parseHexByte(raw);
                if (parsed !== null) onApplyByte(parsed);
              }}
              aria-label={`${portName} hex input`}
              className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-right font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </label>
        </div>

        {/* 8 Interactive Pin / Bit Indicators (D7..D0) */}
        <div className="grid grid-cols-8 gap-1 font-mono tabular-nums">
          {[7, 6, 5, 4, 3, 2, 1, 0].map((b) => {
            const bitHigh = Boolean((value >> b) & 1);
            const bitIsOut = bitIsOutputFn(b);
            return (
              <button
                key={b}
                type="button"
                onClick={() => onToggleBit(b)}
                title={`Bit ${b} (${bitIsOut ? 'Output Pin' : 'Input Pin'}) — click to toggle`}
                className={`cursor-pointer rounded border py-1 text-center transition-colors ${
                  bitHigh
                    ? highBitStyles
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-[8px] opacity-80">b{b}</div>
                <div className="text-[11px] font-bold leading-tight">{bitHigh ? '1' : '0'}</div>
              </button>
            );
          })}
        </div>

        <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate">{subNote}</div>
      </div>
    </div>
  );
};
