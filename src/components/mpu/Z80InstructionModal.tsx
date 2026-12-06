import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCopy,
  Clock,
  Copy,
  Cpu,
  Layers,
  Sliders,
  X,
} from 'lucide-react';
import { Z80IsaEntry } from '../../data/mpuSyllabusData';

interface Z80InstructionModalProps {
  entry: Z80IsaEntry;
  onClose: () => void;
  onOpenStepperLab: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalCount?: number;
}

const CLOCK_OPTIONS = [
  { label: '1 MHz', mhz: 1 },
  { label: '2.5 MHz', mhz: 2.5 },
  { label: '4 MHz', mhz: 4 },
  { label: '6 MHz', mhz: 6 },
] as const;

interface FlagBitMeta {
  bit: number;
  symbol: string;
  name: string;
  key?: keyof Z80IsaEntry['flagEffects'];
  role: string;
}

const FLAG_BITS: FlagBitMeta[] = [
  { bit: 7, symbol: 'S', name: 'Sign', key: 's', role: 'Copies MSB (bit 7) of 8-bit result (1 = negative)' },
  { bit: 6, symbol: 'Z', name: 'Zero', key: 'z', role: 'Set to 1 when result equals 00H' },
  { bit: 5, symbol: 'X', name: 'Bit 5 (F5)', role: 'Undocumented copy of bit 5 (not used in standard tests)' },
  { bit: 4, symbol: 'H', name: 'Half-Carry', key: 'h', role: 'Carry/borrow between bit 3 and bit 4 (used by DAA)' },
  { bit: 3, symbol: 'X', name: 'Bit 3 (F3)', role: 'Undocumented copy of bit 3 (not used in standard tests)' },
  { bit: 2, symbol: 'P/V', name: 'Parity / Overflow', key: 'pv', role: 'Even parity (logic ops) or 2’s-comp overflow (math)' },
  { bit: 1, symbol: 'N', name: 'Add / Subtract', key: 'n', role: '0 after addition, 1 after subtraction (used by DAA)' },
  { bit: 0, symbol: 'C', name: 'Carry', key: 'c', role: 'Carry/borrow out of MSB (bit 7 or bit 15)' },
];

function describeFlagState(val: string | undefined): {
  statusLabel: string;
  badgeText: string;
  cellClass: string;
  textClass: string;
  affected: boolean;
} {
  if (!val) {
    return {
      statusLabel: 'Unused',
      badgeText: 'X',
      cellClass: 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/70',
      textClass: 'text-slate-400 dark:text-slate-500',
      affected: false,
    };
  }
  if (val === '–') {
    return {
      statusLabel: 'Unchanged',
      badgeText: '–',
      cellClass: 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900',
      textClass: 'text-slate-400 dark:text-slate-500',
      affected: false,
    };
  }
  if (val === '•') {
    return {
      statusLabel: 'Computed',
      badgeText: '•',
      cellClass: 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40',
      textClass: 'text-indigo-950 dark:text-indigo-100',
      affected: true,
    };
  }
  if (val === '1') {
    return {
      statusLabel: 'Forced 1',
      badgeText: '1',
      cellClass: 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40',
      textClass: 'text-emerald-950 dark:text-emerald-100',
      affected: true,
    };
  }
  if (val === '0') {
    return {
      statusLabel: 'Cleared 0',
      badgeText: '0',
      cellClass: 'border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-sky-950/40',
      textClass: 'text-sky-950 dark:text-sky-100',
      affected: true,
    };
  }
  const readableMap: Record<string, string> = {
    '0/1': '0 (INC) / 1 (DEC)',
    '¬b': 'Complement Bit b',
    '¬C': 'Invert / Old Carry',
    P: 'Parity',
    IFF2: 'IFF2 Copy',
    'BC≠0': '1 while BC ≠ 0',
  };
  return {
    statusLabel: readableMap[val] ?? val,
    badgeText: val,
    cellClass: 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40',
    textClass: 'text-amber-950 dark:text-amber-100',
    affected: true,
  };
}

function cycleTone(cycleName: string): { bar: string; tag: string } {
  if (cycleName.startsWith('M1')) {
    return { bar: 'bg-indigo-600 text-white', tag: 'text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/70' };
  }
  if (cycleName.startsWith('MR')) {
    return { bar: 'bg-sky-600 text-white', tag: 'text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/70' };
  }
  if (cycleName.startsWith('MW')) {
    return { bar: 'bg-amber-600 text-white', tag: 'text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/70' };
  }
  return { bar: 'bg-emerald-600 text-white', tag: 'text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70' };
}

export const Z80InstructionModal: React.FC<Z80InstructionModalProps> = ({
  entry,
  onClose,
  onOpenStepperLab,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}) => {
  const [clockMhz, setClockMhz] = useState<number>(4);
  const [copiedExample, setCopiedExample] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrev, onNext]);

  const totalBreakdownT = entry.cycleBreakdown.reduce((acc, c) => acc + c.tStates, 0);
  const execMicroseconds = totalBreakdownT / clockMhz;
  const affectedCount = FLAG_BITS.filter(
    (b) => b.key && entry.flagEffects[b.key] !== '–'
  ).length;

  const copyTextWithFallback = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to execCommand fallback
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyExample = async () => {
    await copyTextWithFallback(entry.example);
    setCopiedExample(true);
    window.setTimeout(() => setCopiedExample(false), 1500);
  };

  const handleCopyToClipboard = async () => {
    const asmLine = `${entry.example} ; ${entry.mnemonic} | Cycles: ${entry.mCycles} (${entry.tStates}) | Flags: ${entry.flags}`;
    await copyTextWithFallback(asmLine);
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  let runningT = 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="z80-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-700 dark:text-indigo-300">{entry.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Opcode {entry.opcode}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{entry.bytes} B</span>
              <span aria-hidden="true">·</span>
              <span>{entry.stepperSupported ? 'Stepper Lab Ready' : 'Reference Entry'}</span>
            </div>
            <h2
              id="z80-modal-title"
              className="font-mono text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50"
            >
              {entry.mnemonic}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {entry.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyToClipboard}
              title="Copy mnemonic, cycle count, and flags as a Z80 assembly comment line"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-2 text-xs font-semibold text-indigo-950 dark:text-indigo-100 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 whitespace-nowrap shrink-0"
            >
              {copiedSummary ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ClipboardCopy className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
              )}
              <span>{copiedSummary ? 'Copied to Clipboard!' : 'Copy to Clipboard'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyExample}
              title="Copy assembly example snippet"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copiedExample ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              )}
              <span className="font-mono">{copiedExample ? 'Copied' : entry.example}</span>
            </button>

            <button
              type="button"
              onClick={onOpenStepperLab}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Test in Stepper Lab</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close instruction details modal"
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-6 py-6 space-y-7">
          {/* 1. Addressing Modes */}
          <section aria-labelledby="z80-addressing-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
                <h3
                  id="z80-addressing-heading"
                  className="text-sm font-bold text-slate-950 dark:text-slate-50"
                >
                  Addressing Modes
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {entry.addressingModes.length} mode{entry.addressingModes.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {entry.addressingModes.map((am) => (
                <div
                  key={`${am.mode}-${am.operandPattern}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-slate-950 dark:text-slate-50">{am.mode}</span>
                    <span className="font-mono text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">
                      {am.operandPattern}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{am.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Expanded T-State & Machine Cycle Timings */}
          <section
            aria-labelledby="z80-timing-heading"
            className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
                  <h3
                    id="z80-timing-heading"
                    className="text-sm font-bold text-slate-950 dark:text-slate-50"
                  >
                    Machine Cycles &amp; T-State Timing Breakdown
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {entry.mCycles} · {entry.tStates} · Base path = {totalBreakdownT}T ({execMicroseconds.toFixed(2)} µs @ {clockMhz} MHz)
                </p>
              </div>

              <div
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1"
                role="group"
                aria-label="Select CPU clock frequency"
              >
                {CLOCK_OPTIONS.map((opt) => (
                  <button
                    key={opt.mhz}
                    type="button"
                    onClick={() => setClockMhz(opt.mhz)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      clockMhz === opt.mhz
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Proportional T-State Timeline Strip */}
            <div className="space-y-2">
              <div className="flex w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                {entry.cycleBreakdown.map((seg, idx) => {
                  const tone = cycleTone(seg.cycle);
                  const startT = runningT;
                  const endT = runningT + seg.tStates - 1;
                  runningT += seg.tStates;
                  return (
                    <div
                      key={`${seg.cycle}-${idx}`}
                      style={{ flexGrow: seg.tStates, flexBasis: 0 }}
                      className={`min-w-0 px-2.5 py-2.5 ${tone.bar} ${
                        idx > 0 ? 'border-l border-white/30' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-bold truncate">
                        <span className="truncate">{seg.cycle.split(' ')[0]}</span>
                        <span className="font-mono tabular-nums shrink-0">{seg.tStates}T</span>
                      </div>
                      <div className="mt-1 flex gap-0.5" aria-hidden="true">
                        {Array.from({ length: seg.tStates }).map((_, tIdx) => (
                          <span
                            key={tIdx}
                            className="h-1.5 flex-1 rounded-[1px] bg-white/35"
                          />
                        ))}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-white/90 tabular-nums truncate">
                        T{startT}–T{endT}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cycle-by-Cycle Bus & Control Signal Table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3 font-semibold">Cycle</th>
                      <th className="py-2 px-3 font-semibold">Duration</th>
                      <th className="py-2 px-3 font-semibold">Control Bus Signals</th>
                      <th className="py-2 px-3 font-semibold">Bus &amp; Internal Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {entry.cycleBreakdown.map((seg, idx) => {
                      const tone = cycleTone(seg.cycle);
                      const segUs = (seg.tStates / clockMhz).toFixed(2);
                      return (
                        <tr key={`${seg.cycle}-row-${idx}`}>
                          <td className="py-2 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${tone.tag}`}
                            >
                              {seg.cycle}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono whitespace-nowrap tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                            {seg.tStates}T ({segUs} µs)
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {seg.controlSignals}
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{seg.busActivity}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {entry.alternateTimingNote && (
                <p className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-lg px-3.5 py-2.5">
                  <strong className="font-semibold">Variant / Branch Timing:</strong>{' '}
                  {entry.alternateTimingNote}
                </p>
              )}
            </div>
          </section>

          {/* 3. Visual Representation of 8-Bit Z80 Flag Register (F) */}
          <section
            aria-labelledby="z80-flags-heading"
            className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
                <h3 id="z80-flags-heading" className="text-sm font-bold text-slate-950 dark:text-slate-50">
                  Z80 Status Register (F) — 8-Bit Flag Impact
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {affectedCount} of 6 architectural flags updated
              </span>
            </div>

            {/* 8-Bit Hardware Register Diagram (D7..D0) */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {FLAG_BITS.map((fb) => {
                const rawVal = fb.key ? entry.flagEffects[fb.key] : undefined;
                const state = describeFlagState(rawVal);
                return (
                  <div
                    key={`bit-${fb.bit}`}
                    className={`rounded-lg border p-2.5 text-center transition-colors ${state.cellClass}`}
                  >
                    <div className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      D{fb.bit}
                    </div>
                    <div className={`mt-1 font-mono text-base font-bold ${state.textClass}`}>
                      {fb.symbol}
                    </div>
                    <div
                      className={`mt-1.5 font-mono text-xs font-bold tabular-nums ${state.textClass}`}
                    >
                      {state.badgeText}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400 leading-tight">
                      {state.statusLabel}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detailed Per-Flag Legend for This Instruction */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {FLAG_BITS.filter((fb) => fb.key).map((fb) => {
                const rawVal = entry.flagEffects[fb.key!];
                const state = describeFlagState(rawVal);
                return (
                  <div
                    key={`detail-${fb.bit}`}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 px-3 py-2.5"
                  >
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[11px] font-bold ${state.cellClass} ${state.textClass}`}
                    >
                      {fb.symbol}: {state.badgeText}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {fb.name} · <span className="text-slate-600 dark:text-slate-400 font-medium">{state.statusLabel}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                        {fb.role}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer Prev / Next Navigation */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-6 py-3.5 text-xs">
          <div className="flex items-center gap-2">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
            {typeof currentIndex === 'number' && typeof totalCount === 'number' && (
              <span className="ml-1 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {currentIndex + 1} / {totalCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-1.5 font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
