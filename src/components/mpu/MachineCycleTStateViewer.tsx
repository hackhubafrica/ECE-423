import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { Z80InstructionItem } from '../../utils/z80Engine';
import {
  buildZ80InstructionTiming,
  InstructionCycleKind,
} from '../../utils/microprocessorMath';

interface MachineCycleTStateViewerProps {
  instruction: Z80InstructionItem | null;
  isFollowingPc: boolean;
  onFollowPc: () => void;
  clockHz: number;
  halted: boolean;
  stepCount: number;
}

const SIGNAL_STYLES: Record<
  'CLK' | 'M1̅' | 'RD̅' | 'WR̅' | 'IORQ̅',
  { stroke: string; activeFill: string; labelColor: string; activeText: string }
> = {
  CLK: {
    stroke: 'var(--theme-muted)',
    activeFill: 'transparent',
    labelColor: 'var(--theme-wire)',
    activeText: 'text-slate-700 dark:text-slate-300',
  },
  'M1̅': {
    stroke: '#4338ca',
    activeFill: '#e0e7ff',
    labelColor: '#312e81',
    activeText: 'text-indigo-800 dark:text-indigo-300',
  },
  'RD̅': {
    stroke: '#0369a1',
    activeFill: '#e0f2fe',
    labelColor: '#0c4a6e',
    activeText: 'text-sky-800 dark:text-sky-300',
  },
  'WR̅': {
    stroke: '#b45309',
    activeFill: 'var(--theme-amber-tint)',
    labelColor: '#78350f',
    activeText: 'text-amber-800 dark:text-amber-300',
  },
  'IORQ̅': {
    stroke: '#047857',
    activeFill: '#d1fae5',
    labelColor: '#064e3b',
    activeText: 'text-emerald-800 dark:text-emerald-300',
  },
};

const CYCLE_KIND_STYLES: Record<
  InstructionCycleKind,
  { border: string; bg: string; text: string }
> = {
  m1_fetch: {
    border: 'border-indigo-200 dark:border-indigo-800/70',
    bg: 'bg-indigo-50/70 dark:bg-indigo-950/35',
    text: 'text-indigo-950 dark:text-indigo-100',
  },
  mem_read: {
    border: 'border-sky-200 dark:border-sky-800/70',
    bg: 'bg-sky-50/70 dark:bg-sky-950/35',
    text: 'text-sky-950 dark:text-sky-100',
  },
  mem_write: {
    border: 'border-amber-200 dark:border-amber-800/70',
    bg: 'bg-amber-50/70 dark:bg-amber-950/35',
    text: 'text-amber-950 dark:text-amber-100',
  },
  io_read: {
    border: 'border-emerald-200 dark:border-emerald-800/70',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/35',
    text: 'text-emerald-950 dark:text-emerald-100',
  },
  io_write: {
    border: 'border-emerald-300 dark:border-emerald-700/70',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-950 dark:text-emerald-100',
  },
  internal: {
    border: 'border-slate-200 dark:border-slate-800',
    bg: 'bg-slate-50 dark:bg-slate-800/60',
    text: 'text-slate-800 dark:text-slate-200',
  },
};

export const MachineCycleTStateViewer: React.FC<MachineCycleTStateViewerProps> = ({
  instruction,
  isFollowingPc,
  onFollowPc,
  clockHz,
  halted,
  stepCount,
}) => {
  const diagram = useMemo(
    () => (instruction ? buildZ80InstructionTiming(instruction) : null),
    [instruction]
  );

  const [activeT, setActiveT] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(true);

  const totalT = diagram?.totalTStates ?? 0;

  // Reset T-state cursor when selected instruction or step changes
  useEffect(() => {
    setActiveT(0);
  }, [instruction?.address, instruction?.raw, stepCount]);

  // Clamp cursor if edited source shrinks instruction T-states
  useEffect(() => {
    if (totalT > 0 && activeT >= totalT) {
      setActiveT(0);
    }
  }, [totalT, activeT]);

  // Real-time pulse cursor sweep across T1..Tn
  useEffect(() => {
    if (!isSweeping || totalT <= 0) return;
    const timer = window.setInterval(() => {
      setActiveT((prev) => (prev + 1) % totalT);
    }, 320);
    return () => window.clearInterval(timer);
  }, [isSweeping, totalT]);

  if (!diagram || !instruction) {
    return (
      <section
        aria-label="Machine Cycle T-State"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">Machine Cycle T-State</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">No instruction selected</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Assemble a valid Z80 program or click an instruction row above to inspect its M1, RD, WR, and IORQ pulse waveform.
        </p>
      </section>
    );
  }

  const clampedT = Math.min(activeT, diagram.totalTStates - 1);
  const halfIdx0 = clampedT * 2;
  const halfIdx1 = clampedT * 2 + 1;

  const activeCycle =
    diagram.cycles.find(
      (c) => clampedT >= c.startT && clampedT < c.startT + c.tCount
    ) ?? diagram.cycles[0];

  const durationUs = (diagram.totalTStates / Math.max(1, clockHz)) * 1e6;

  // SVG Layout geometry
  const leftPad = 104;
  const rightPad = 70;
  const colW = diagram.totalTStates > 13 ? 44 : 52;
  const halfW = colW / 2;
  const topHeaderH = 48;
  const rowH = 38;
  const svgW = leftPad + diagram.totalTStates * colW + rightPad;
  const svgH = topHeaderH + diagram.signals.length * rowH + 10;

  return (
    <section
      aria-label="Machine Cycle T-State"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
              Machine Cycle T-State
            </h3>
            <span className="rounded border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 font-mono text-xs font-bold text-indigo-950 dark:text-indigo-100">
              [{diagram.addressHex}] {diagram.raw}
            </span>
            <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
              {diagram.totalTStates}T · {durationUs.toFixed(2)} µs
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Real-time active-LOW control strobe pulse chart (M1̅, RD̅, WR̅, IORQ̅) synced to{' '}
            {isFollowingPc
              ? halted
                ? 'final instruction (HALTED)'
                : 'live PC instruction'
              : 'selected table instruction'}
            . Click any instruction row above or any T-state column below to inspect.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {!isFollowingPc && (
            <button
              type="button"
              onClick={onFollowPc}
              className="cursor-pointer rounded-lg border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1.5 font-semibold text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 whitespace-nowrap"
            >
              Sync to Live PC
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSweeping((s) => !s)}
            className={`inline-flex items-center gap-1 cursor-pointer rounded-lg border px-2.5 py-1.5 font-semibold whitespace-nowrap ${
              isSweeping
                ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isSweeping ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isSweeping ? 'Pause Pulse' : 'Play Pulse'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSweeping(false);
              setActiveT((prev) => (prev + 1) % diagram.totalTStates);
            }}
            className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Step T</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSweeping(false);
              setActiveT(0);
            }}
            aria-label="Reset T-state cursor to T1"
            className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>T1</span>
          </button>
        </div>
      </div>

      {/* Pulse Chart Canvas */}
      <div className="p-4 space-y-3">
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="min-w-[680px] w-full select-none"
            role="img"
            aria-label={`Machine Cycle T-State pulse chart for ${diagram.raw}`}
          >
            {/* Machine Cycle Band Shading & Headers */}
            {diagram.cycles.map((cyc, idx) => {
              const x = leftPad + cyc.startT * colW;
              const w = cyc.tCount * colW;
              const isOdd = idx % 2 === 1;
              return (
                <g key={cyc.id}>
                  <rect
                    x={x}
                    y={4}
                    width={w}
                    height={svgH - 8}
                    fill={isOdd ? 'var(--theme-surface-muted)' : 'var(--theme-surface)'}
                  />
                  <rect
                    x={x + 1}
                    y={4}
                    width={Math.max(0, w - 2)}
                    height={20}
                    rx={3}
                    fill="var(--theme-surface-muted)"
                    stroke="var(--theme-border)"
                    strokeWidth={0.75}
                  />
                  <text
                    x={x + w / 2}
                    y={17}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                    fill="var(--theme-text)"
                  >
                    {cyc.shortLabel} ({cyc.tCount}T)
                  </text>
                  {idx > 0 && (
                    <line
                      x1={x}
                      y1={4}
                      x2={x}
                      y2={svgH - 6}
                      stroke="#94a3b8"
                      strokeWidth={1.2}
                    />
                  )}
                </g>
              );
            })}

            {/* T-State Columns & Interactive Scrubbing Targets */}
            {diagram.tHeaders.map((hdr, tIdx) => {
              const x = leftPad + tIdx * colW;
              const isActive = tIdx === clampedT;
              return (
                <g
                  key={hdr}
                  onClick={() => {
                    setIsSweeping(false);
                    setActiveT(tIdx);
                  }}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <rect
                      x={x}
                      y={26}
                      width={colW}
                      height={svgH - 32}
                      fill="#e0e7ff"
                      opacity={0.45}
                    />
                  )}
                  {/* Half-T mid tick */}
                  <line
                    x1={x + halfW}
                    y1={topHeaderH}
                    x2={x + halfW}
                    y2={svgH - 8}
                    stroke="var(--theme-chart-grid)"
                    strokeDasharray="2 2"
                  />
                  {/* T boundary line */}
                  <line
                    x1={x}
                    y1={28}
                    x2={x}
                    y2={svgH - 8}
                    stroke={isActive ? '#6366f1' : 'var(--theme-chart-grid)'}
                    strokeDasharray={isActive ? undefined : '3 3'}
                    strokeWidth={isActive ? 1.2 : 1}
                  />
                  <text
                    x={x + colW / 2}
                    y={40}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                    fill={isActive ? '#312e81' : 'var(--theme-muted)'}
                  >
                    {hdr}
                  </text>
                </g>
              );
            })}

            {/* Right border */}
            <line
              x1={leftPad + diagram.totalTStates * colW}
              y1={28}
              x2={leftPad + diagram.totalTStates * colW}
              y2={svgH - 8}
              stroke="var(--theme-border)"
            />

            {/* Waveform Signal Rows */}
            {diagram.signals.map((sig, rowIdx) => {
              const yTop = topHeaderH + rowIdx * rowH;
              const yHigh = yTop + 8;
              const yLow = yTop + 28;
              const yMid = yTop + 18;
              const style = SIGNAL_STYLES[sig.name];

              // Active-low shaded pulse troughs
              const activeTroughRects: { x: number; w: number }[] = [];
              if (sig.activeLow) {
                let runStart: number | null = null;
                sig.values.forEach((v, hIdx) => {
                  if (v === 0 && runStart === null) {
                    runStart = hIdx;
                  } else if (v === 1 && runStart !== null) {
                    activeTroughRects.push({
                      x: leftPad + runStart * halfW,
                      w: (hIdx - runStart) * halfW,
                    });
                    runStart = null;
                  }
                });
                if (runStart !== null) {
                  activeTroughRects.push({
                    x: leftPad + runStart * halfW,
                    w: (sig.values.length - runStart) * halfW,
                  });
                }
              }

              // Square-wave SVG path
              let pathD = '';
              sig.values.forEach((v, hIdx) => {
                const x0 = leftPad + hIdx * halfW;
                const x1 = x0 + halfW;
                const y = v === 1 ? yHigh : yLow;
                if (hIdx === 0) {
                  pathD = `M ${x0} ${y} L ${x1} ${y}`;
                } else {
                  pathD += ` L ${x0} ${y} L ${x1} ${y}`;
                }
              });

              const cursorVal =
                sig.values[halfIdx0] === 0 || sig.values[halfIdx1] === 0 ? 0 : 1;
              const isStrobeAsserted = sig.activeLow && cursorVal === 0;

              return (
                <g key={sig.name}>
                  {/* Row horizontal guide */}
                  <line
                    x1={leftPad}
                    y1={yTop + rowH}
                    x2={leftPad + diagram.totalTStates * colW}
                    y2={yTop + rowH}
                    stroke="var(--theme-chart-grid)"
                  />

                  {/* Highlight active-LOW assertion blocks */}
                  {activeTroughRects.map((r, i) => (
                    <rect
                      key={`${sig.name}-trough-${i}`}
                      x={r.x}
                      y={yHigh}
                      width={r.w}
                      height={yLow - yHigh}
                      fill={style.activeFill}
                      opacity={0.75}
                    />
                  ))}

                  {/* Signal Name */}
                  <text
                    x={leftPad - 12}
                    y={yMid + 4}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                    fill={style.labelColor}
                  >
                    {sig.name}
                  </text>

                  {/* Digital Trace */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={style.stroke}
                    strokeWidth={2}
                    strokeLinejoin="miter"
                  />

                  {/* Right-side live state indicator at cursor */}
                  <text
                    x={leftPad + diagram.totalTStates * colW + 10}
                    y={yMid + 4}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                    fill={isStrobeAsserted ? style.stroke : 'var(--theme-muted)'}
                  >
                    {sig.name === 'CLK'
                      ? 'EDGE'
                      : isStrobeAsserted
                      ? '0 (ACT)'
                      : '1 (HIGH)'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Cursor Readout Bar */}
        <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-mono tabular-nums font-bold text-indigo-950 dark:text-indigo-100 shrink-0">
              T{clampedT + 1} / {diagram.totalTStates}T
            </span>
            <span className="text-slate-400 dark:text-slate-500">·</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 shrink-0">
              {activeCycle.label}
            </span>
            <span className="text-slate-700 dark:text-slate-300">{diagram.perTStateNotes[clampedT]}</span>
          </div>

          <div className="flex items-center gap-2 font-mono tabular-nums text-[11px] shrink-0">
            {diagram.signals
              .filter((s) => s.activeLow)
              .map((sig) => {
                const isLow = sig.values[halfIdx0] === 0 || sig.values[halfIdx1] === 0;
                const style = SIGNAL_STYLES[sig.name];
                return (
                  <span
                    key={sig.name}
                    className={`rounded border px-1.5 py-0.5 font-bold ${
                      isLow
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 ' + style.activeText
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {sig.name}:{isLow ? '0' : '1'}
                  </span>
                );
              })}
          </div>
        </div>

        {/* Machine Cycle Sequence Breakdown Strip */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs"
          aria-label="Instruction machine cycle sequence"
        >
          {diagram.cycles.map((cyc) => {
            const st = CYCLE_KIND_STYLES[cyc.kind];
            const isCurrentCycle = activeCycle.id === cyc.id;
            return (
              <button
                key={cyc.id}
                type="button"
                onClick={() => {
                  setIsSweeping(false);
                  setActiveT(cyc.startT);
                }}
                className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${st.border} ${st.bg} ${
                  isCurrentCycle ? 'ring-2 ring-indigo-500/60' : 'hover:brightness-95'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`font-bold ${st.text}`}>{cyc.label}</span>
                  <span className="font-mono tabular-nums text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {cyc.tCount}T
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                  {cyc.note}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
