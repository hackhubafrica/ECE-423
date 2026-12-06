import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import {
  BackgroundInstrType,
  InterruptLatencyMode,
  solveInterruptVsPollingLatency,
  TimelineSegment,
} from '../../utils/microprocessorMath';

interface LatencyPreset {
  id: string;
  title: string;
  courseNote: string;
  clockHz: number;
  intMode: InterruptLatencyMode;
  iff1Enabled: boolean;
  ppiInteEnabled: boolean;
  saveContextPush: boolean;
  backgroundInstr: BackgroundInstrType;
  arrivalPhasePct: number;
  pollExtraWorkTStates: number;
  eventRateHz: number;
}

const LATENCY_PRESETS: LatencyPreset[] = [
  {
    id: 'im0_vs_tight_poll',
    title: 'IM 0 (RST 30H) vs Tight 8255 Poll',
    courseNote: 'Worst-Case CALL (17T) · 0T Extra Loop Work',
    clockHz: 4_000_000,
    intMode: 'im0_rst30',
    iff1Enabled: true,
    ppiInteEnabled: true,
    saveContextPush: true,
    backgroundInstr: 'call_17t',
    arrivalPhasePct: 100,
    pollExtraWorkTStates: 0,
    eventRateHz: 1000,
  },
  {
    id: 'im2_vs_busy_loop',
    title: 'IM 2 Vectored vs Main Loop Polling',
    courseNote: '160T Background Tasks Between Port C Checks',
    clockHz: 4_000_000,
    intMode: 'im2_vector',
    iff1Enabled: true,
    ppiInteEnabled: true,
    saveContextPush: true,
    backgroundInstr: 'ld_mem_13t',
    arrivalPhasePct: 80,
    pollExtraWorkTStates: 160,
    eventRateHz: 2500,
  },
  {
    id: 'nmi_vs_masked_di',
    title: 'DI Masked (IFF1=0) vs Edge NMI̅',
    courseNote: 'Shows INT̅ Stall Under DI · Poll Still Works',
    clockHz: 4_000_000,
    intMode: 'im1_0038',
    iff1Enabled: false,
    ppiInteEnabled: true,
    saveContextPush: false,
    backgroundInstr: 'ld_imm_7t',
    arrivalPhasePct: 60,
    pollExtraWorkTStates: 60,
    eventRateHz: 1500,
  },
  {
    id: 'best_case_1mhz',
    title: 'Best-Case Strobe Alignment (1 MHz)',
    courseNote: 'Arrival Phase = 0% · Exam Q2 1 µs/T-State',
    clockHz: 1_000_000,
    intMode: 'nmi_0066',
    iff1Enabled: true,
    ppiInteEnabled: true,
    saveContextPush: false,
    backgroundInstr: 'nop_4t',
    arrivalPhasePct: 0,
    pollExtraWorkTStates: 40,
    eventRateHz: 500,
  },
];

const SEGMENT_STYLES: Record<
  TimelineSegment['kind'],
  { fill: string; stroke: string; text: string }
> = {
  wait: { fill: 'var(--theme-surface-muted)', stroke: '#94a3b8', text: 'var(--theme-wire)' },
  ack: { fill: '#e0e7ff', stroke: '#4338ca', text: '#312e81' },
  context: { fill: 'var(--theme-amber-tint)', stroke: '#b45309', text: '#78350f' },
  poll_check: { fill: '#e0f2fe', stroke: '#0284c7', text: '#0c4a6e' },
  port_read: { fill: '#d1fae5', stroke: '#047857', text: '#064e3b' },
  masked: { fill: '#ffe4e6', stroke: '#e11d48', text: '#881337' },
};

export const Z80InterruptLatencyLab: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('im2_vs_busy_loop');
  const [clockHz, setClockHz] = useState<number>(4_000_000);
  const [intMode, setIntMode] = useState<InterruptLatencyMode>('im2_vector');
  const [iff1Enabled, setIff1Enabled] = useState<boolean>(true);
  const [ppiInteEnabled, setPpiInteEnabled] = useState<boolean>(true);
  const [saveContextPush, setSaveContextPush] = useState<boolean>(true);
  const [backgroundInstr, setBackgroundInstr] = useState<BackgroundInstrType>('ld_mem_13t');
  const [arrivalPhasePct, setArrivalPhasePct] = useState<number>(80);
  const [pollExtraWorkTStates, setPollExtraWorkTStates] = useState<number>(160);
  const [eventRateHz, setEventRateHz] = useState<number>(2500);

  // Race timeline playhead in T-states
  const [cursorT, setCursorT] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const applyPreset = (p: LatencyPreset) => {
    setPresetId(p.id);
    setClockHz(p.clockHz);
    setIntMode(p.intMode);
    setIff1Enabled(p.iff1Enabled);
    setPpiInteEnabled(p.ppiInteEnabled);
    setSaveContextPush(p.saveContextPush);
    setBackgroundInstr(p.backgroundInstr);
    setArrivalPhasePct(p.arrivalPhasePct);
    setPollExtraWorkTStates(p.pollExtraWorkTStates);
    setEventRateHz(p.eventRateHz);
    setCursorT(0);
  };

  const rawResult = useMemo(
    () =>
      solveInterruptVsPollingLatency({
        clockHz,
        intMode,
        iff1Enabled,
        saveContextPush,
        backgroundInstr,
        arrivalPhasePct,
        pollExtraWorkTStates,
        eventRateHz,
      }),
    [
      clockHz,
      intMode,
      iff1Enabled,
      saveContextPush,
      backgroundInstr,
      arrivalPhasePct,
      pollExtraWorkTStates,
      eventRateHz,
    ]
  );

  // If 8255 Port C INTE (PC4) is disabled in Mode 1, INTR (PC3) cannot fire on INT_BAR (except NMI bypass note)
  const effectiveBlockedByPpiInte = intMode !== 'nmi_0066' && !ppiInteEnabled;
  const effectiveMasked = rawResult.isMasked || effectiveBlockedByPpiInte;

  const maxTimelineT = rawResult.maxTimelineT;

  useEffect(() => {
    if (cursorT > maxTimelineT) {
      setCursorT(0);
    }
  }, [maxTimelineT, cursorT]);

  useEffect(() => {
    if (!isPlaying) return;
    const stepSize = Math.max(1, Math.round(maxTimelineT / 45));
    const timer = window.setInterval(() => {
      setCursorT((prev) => {
        const next = prev + stepSize;
        return next > maxTimelineT ? 0 : next;
      });
    }, 110);
    return () => window.clearInterval(timer);
  }, [isPlaying, maxTimelineT]);

  // Compute live 8255 PPI Port C Status Register state at cursorT
  const intDoneT = effectiveMasked
    ? Number.POSITIVE_INFINITY
    : rawResult.interruptPath.totalT;
  const pollDoneT = rawResult.pollingPath.totalT;
  const firstClearT = Math.min(intDoneT, pollDoneT);

  const stbLowNow = cursorT <= 2;
  const ibfBit = cursorT < firstClearT ? 1 : 0; // PC5 = Input Buffer Full
  const inteBit = ppiInteEnabled ? 1 : 0; // PC4 = INTE_A (BSR 09H / 08H)
  const intrBit = ibfBit === 1 && inteBit === 1 ? 1 : 0; // PC3 = INTR_A

  const portCStatusByte = (ibfBit << 5) | (inteBit << 4) | (intrBit << 3);
  const portCHex = `${portCStatusByte.toString(16).toUpperCase().padStart(2, '0')}H`;
  const portCBin = portCStatusByte.toString(2).padStart(8, '0');

  // SVG Timeline dimensions
  const svgW = 860;
  const leftCol = 158;
  const rightPad = 24;
  const trackW = svgW - leftCol - rightPad;
  const xForT = (t: number) =>
    leftCol + (Math.min(t, maxTimelineT) / Math.max(1, maxTimelineT)) * trackW;

  const svgH = 216;
  const tickCount = 6;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round((maxTimelineT * i) / tickCount)
  );

  const intFinishedAtCursor = !effectiveMasked && cursorT >= rawResult.interruptPath.totalT;
  const pollFinishedAtCursor = cursorT >= rawResult.pollingPath.totalT;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Z80 Interrupt Latency vs. 8255 PPI Status Polling Simulator
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Compare exact T-state response delays, instruction-finish jitter, and CPU utilization between hardware interrupts (IM 0 / IM 1 / IM 2 / NMI̅) and software polling of 8255A Port C status bits (PC5 IBF, PC4 INTE, PC3 INTR).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setCursorT(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Trigger STB̅ Race</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCursorT((prev) => (prev + 4 > maxTimelineT ? 0 : prev + 4));
            }}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>+4T</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCursorT(0);
            }}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {LATENCY_PRESETS.map((p) => {
          const active = presetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                active
                  ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 hover:bg-slate-100/70 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className="text-[11px] font-medium text-indigo-800 dark:text-indigo-300">{p.courseNote}</div>
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50 mt-0.5">{p.title}</div>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* INTERACTIVE STAGE: T-STATE RACE TIMELINE & 8255 PORT C MONITOR    */}
      {/* ================================================================= */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
            <span className="font-sans font-bold text-slate-900 dark:text-slate-100">
              Playhead: {cursorT}T / {maxTimelineT}T
            </span>
            <span className="text-slate-400 dark:text-slate-500">·</span>
            <span className="text-slate-700 dark:text-slate-300">
              {(cursorT * rawResult.tPeriodUs).toFixed(2)} µs elapsed
            </span>
            <span className="text-slate-400 dark:text-slate-500">·</span>
            <span
              className={`font-sans font-bold ${
                effectiveMasked
                  ? 'text-rose-800 dark:text-rose-300'
                  : rawResult.winner === 'interrupt'
                  ? 'text-indigo-800 dark:text-indigo-300'
                  : 'text-sky-800 dark:text-sky-300'
              }`}
            >
              {effectiveBlockedByPpiInte
                ? '8255 INTR Blocked (PC4 INTE = 0)'
                : rawResult.isMasked
                ? 'CPU Interrupt Masked (DI / IFF1 = 0)'
                : rawResult.winner === 'interrupt'
                ? `Hardware Interrupt Faster by ${rawResult.speedupDeltaT}T (${rawResult.speedupDeltaUs.toFixed(1)} µs)`
                : `Tight Poll Faster by ${Math.abs(rawResult.speedupDeltaT)}T (${Math.abs(rawResult.speedupDeltaUs).toFixed(1)} µs)`}
            </span>
          </div>

          <label className="flex items-center gap-2.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
              Strobe Arrival Phase: <span className="font-mono tabular-nums">{arrivalPhasePct}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={arrivalPhasePct}
              onChange={(e) => {
                setPresetId('custom');
                setArrivalPhasePct(Number(e.target.value));
              }}
              aria-label="Strobe arrival phase percentage from best case to worst case"
              className="w-36 accent-indigo-600 cursor-pointer"
            />
          </label>
        </div>

        {/* Shared-Scale SVG Race Timeline */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="min-w-[700px] w-full select-none"
            role="img"
            aria-label="Z80 hardware interrupt vs 8255 PPI polling T-state race timeline"
          >
            {/* Axis Grid Ticks */}
            {ticks.map((tVal) => {
              const x = xForT(tVal);
              return (
                <g key={tVal}>
                  <line
                    x1={x}
                    y1={24}
                    x2={x}
                    y2={svgH - 12}
                    stroke="var(--theme-chart-grid)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={x}
                    y={16}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                    fill="var(--theme-muted)"
                  >
                    {tVal}T
                  </text>
                </g>
              );
            })}

            {/* Track 1: 8255 PPI Mode 1 Strobe & Status Handshake */}
            <text
              x={leftCol - 12}
              y={54}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="var(--theme-text)"
            >
              8255 PPI (Mode 1)
            </text>
            <text
              x={leftCol - 12}
              y={68}
              textAnchor="end"
              fontSize="9.5"
              fontFamily="ui-monospace, monospace"
              fill="var(--theme-muted)"
            >
              STB̅ → IBF / INTR
            </text>

            {/* IBF / INTR active bar until first IN A, (80H) clears it */}
            <rect
              x={xForT(0)}
              y={38}
              width={Math.max(6, xForT(Math.min(firstClearT, maxTimelineT)) - xForT(0))}
              height={34}
              rx={4}
              fill={intrBit ? 'var(--theme-emerald-bg)' : 'var(--theme-surface-muted)'}
              stroke={intrBit ? '#059669' : '#94a3b8'}
              strokeWidth={1.3}
            />
            <rect
              x={xForT(0)}
              y={38}
              width={Math.max(10, xForT(2) - xForT(0))}
              height={34}
              rx={4}
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth={1.3}
            />
            <text
              x={xForT(Math.min(firstClearT, maxTimelineT) / 2)}
              y={59}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
              fill="var(--theme-text)"
            >
              {effectiveBlockedByPpiInte
                ? 'STB̅ Latches Data · IBF=1 (INTR=0 since INTE=0)'
                : 'STB̅ Latches Data → IBF(PC5)=1 & INTR(PC3)=1 until Port A Read'}
            </text>

            {/* Track 2: Hardware Interrupt Execution Path */}
            <text
              x={leftCol - 12}
              y={114}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="#312e81"
            >
              Hardware Interrupt
            </text>
            <text
              x={leftCol - 12}
              y={128}
              textAnchor="end"
              fontSize="9.5"
              fontFamily="ui-monospace, monospace"
              fill="#4338ca"
            >
              {effectiveMasked ? 'BLOCKED' : `${rawResult.interruptPath.totalT}T total`}
            </text>

            {effectiveMasked ? (
              <g>
                <rect
                  x={xForT(0)}
                  y={96}
                  width={trackW}
                  height={38}
                  rx={4}
                  fill="#ffe4e6"
                  stroke="#e11d48"
                  strokeWidth={1.4}
                />
                <text
                  x={leftCol + trackW / 2}
                  y={119}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#881337"
                >
                  {effectiveBlockedByPpiInte
                    ? '8255 INTE (PC4) = 0 — Enable via Port C BSR (09H) to fire INTR'
                    : 'CPU Maskable INT̅ Ignored While DI (IFF1 = 0) — Only NMI̅ Fires'}
                </text>
              </g>
            ) : (
              rawResult.interruptPath.segments.map((seg) => {
                const x0 = xForT(seg.startT);
                const w = Math.max(2, xForT(seg.startT + seg.tCount) - x0);
                const st = SEGMENT_STYLES[seg.kind];
                return (
                  <g key={seg.id}>
                    <rect
                      x={x0}
                      y={96}
                      width={w}
                      height={38}
                      rx={4}
                      fill={st.fill}
                      stroke={st.stroke}
                      strokeWidth={1.3}
                    />
                    {w > 54 && (
                      <text
                        x={x0 + w / 2}
                        y={119}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="ui-monospace, monospace"
                        fill={st.text}
                      >
                        {seg.shortLabel}
                      </text>
                    )}
                  </g>
                );
              })
            )}

            {/* Track 3: Software Polling of 8255 Port C */}
            <text
              x={leftCol - 12}
              y={174}
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="#0c4a6e"
            >
              8255 Status Polling
            </text>
            <text
              x={leftCol - 12}
              y={188}
              textAnchor="end"
              fontSize="9.5"
              fontFamily="ui-monospace, monospace"
              fill="#0284c7"
            >
              {rawResult.pollingPath.totalT}T total
            </text>

            {rawResult.pollingPath.segments.map((seg) => {
              const x0 = xForT(seg.startT);
              const w = Math.max(2, xForT(seg.startT + seg.tCount) - x0);
              const st = SEGMENT_STYLES[seg.kind];
              return (
                <g key={seg.id}>
                  <rect
                    x={x0}
                    y={156}
                    width={w}
                    height={38}
                    rx={4}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth={1.3}
                  />
                  {w > 56 && (
                    <text
                      x={x0 + w / 2}
                      y={179}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                      fill={st.text}
                    >
                      {seg.shortLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Animated Playhead */}
            <line
              x1={xForT(cursorT)}
              y1={24}
              x2={xForT(cursorT)}
              y2={svgH - 8}
              stroke="var(--theme-wire)"
              strokeWidth={2}
            />
            <polygon
              points={`${xForT(cursorT) - 5},24 ${xForT(cursorT) + 5},24 ${xForT(cursorT)},31`}
              fill="var(--theme-text)"
            />
          </svg>
        </div>

        {/* Live 8255 PPI Port C Status Register Monitor */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-950 dark:text-slate-50">
                Live 8255 PPI Port C Status Register (Port 82H · Mode 1 Input)
              </span>
              <span className="font-mono tabular-nums font-bold text-indigo-900 dark:text-indigo-200">
                {portCHex} · {portCBin}₂
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-[11px]">
              <span
                className={`rounded border px-2 py-0.5 font-bold ${
                  intFinishedAtCursor
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : effectiveMasked
                    ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                INT Path: {effectiveMasked ? 'MASKED' : intFinishedAtCursor ? 'PORT A READ' : 'SERVICING'}
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-bold ${
                  pollFinishedAtCursor
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                Poll Path: {pollFinishedAtCursor ? 'PORT A READ' : 'POLLING / WAIT'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono tabular-nums text-center text-[11px]">
            {[
              { bit: 7, name: 'PC7', role: 'I/O', val: 0, keyRole: false },
              { bit: 6, name: 'PC6', role: 'I/O', val: 0, keyRole: false },
              { bit: 5, name: 'PC5', role: 'IBF (Polled)', val: ibfBit, keyRole: true },
              { bit: 4, name: 'PC4', role: 'INTE_A', val: inteBit, keyRole: true },
              { bit: 3, name: 'PC3', role: 'INTR → INT̅', val: intrBit, keyRole: true },
              { bit: 2, name: 'PC2', role: 'Grp B', val: 0, keyRole: false },
              { bit: 1, name: 'PC1', role: 'Grp B', val: 0, keyRole: false },
              { bit: 0, name: 'PC0', role: 'Grp B', val: 0, keyRole: false },
            ].map((cell) => (
              <div
                key={cell.bit}
                className={`rounded-md border px-2 py-1.5 ${
                  cell.val === 1
                    ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold'
                    : cell.keyRole
                    ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500'
                }`}
              >
                <div className="text-[10px] font-bold">{cell.name}</div>
                <div className="text-sm font-bold leading-tight my-0.5">{cell.val}</div>
                <div className="font-sans text-[9px] truncate">{cell.role}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span>
              {stbLowNow
                ? 'Active STB̅=0 pulse latching external byte into 8255 Port A.'
                : ibfBit === 1
                ? 'IBF (PC5)=1 awaits CPU read of Port A; software polling tests PC5 via AND 20H while hardware uses INTR (PC3).'
                : 'CPU executed IN A, (80H) — 8255 automatically cleared IBF (PC5)=0 and INTR (PC3)=0.'}
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* CONTROLS & QUANTITATIVE COMPARISON DECK                           */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Simulation Controls */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-4 space-y-4 text-xs">
          <div className="font-bold text-slate-950 dark:text-slate-50 text-sm">Simulation Parameters</div>

          <div>
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Z80 Interrupt Mode</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'im0_rst30', label: 'IM 0 (RST 30H · 13T)' },
                  { id: 'im1_0038', label: 'IM 1 (0038H · 13T)' },
                  { id: 'im2_vector', label: 'IM 2 (Vector · 19T)' },
                  { id: 'nmi_0066', label: 'NMI̅ (0066H · 11T)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPresetId('custom');
                    setIntMode(m.id);
                  }}
                  className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left font-semibold transition-colors ${
                    intMode === m.id
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setPresetId('custom');
                setIff1Enabled((v) => !v);
              }}
              disabled={intMode === 'nmi_0066'}
              className={`cursor-pointer rounded-lg border px-2.5 py-2 font-mono text-[11px] font-bold text-left ${
                intMode === 'nmi_0066'
                  ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                  : iff1Enabled
                  ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
              }`}
            >
              {intMode === 'nmi_0066'
                ? 'NMI Ignores IFF1'
                : iff1Enabled
                ? 'CPU: EI (IFF1 = 1)'
                : 'CPU: DI (IFF1 = 0)'}
            </button>

            <button
              type="button"
              onClick={() => {
                setPresetId('custom');
                setPpiInteEnabled((v) => !v);
              }}
              className={`cursor-pointer rounded-lg border px-2.5 py-2 font-mono text-[11px] font-bold text-left ${
                ppiInteEnabled
                  ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                  : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
              }`}
            >
              {ppiInteEnabled ? '8255 PC4 INTE = 1' : '8255 PC4 INTE = 0'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">System Clock</span>
              <select
                value={clockHz}
                onChange={(e) => {
                  setPresetId('custom');
                  setClockHz(Number(e.target.value));
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              >
                <option value={1_000_000}>1 MHz (1.00 µs/T)</option>
                <option value={2_000_000}>2 MHz (0.50 µs/T)</option>
                <option value={4_000_000}>4 MHz Z80A (0.25 µs/T)</option>
                <option value={6_000_000}>6 MHz Z80B (0.17 µs/T)</option>
              </select>
            </label>

            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Executing Instruction
              </span>
              <select
                value={backgroundInstr}
                onChange={(e) => {
                  setPresetId('custom');
                  setBackgroundInstr(e.target.value as BackgroundInstrType);
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs"
              >
                <option value="nop_4t">NOP / LD A,B (4T)</option>
                <option value="ld_imm_7t">LD A,n (7T)</option>
                <option value="ld_mem_13t">LD A,(nn) (13T)</option>
                <option value="call_17t">CALL nn (17T)</option>
                <option value="ldir_21t">LDIR byte (21T)</option>
              </select>
            </label>
          </div>

          <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 cursor-pointer">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Include PUSH AF Context Save in ISR (+11T)
            </span>
            <input
              type="checkbox"
              checked={saveContextPush}
              onChange={(e) => {
                setPresetId('custom');
                setSaveContextPush(e.target.checked);
              }}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>Main-Loop Work Between Port C Polls</span>
              <span className="font-mono tabular-nums text-sky-800 dark:text-sky-300">
                {pollExtraWorkTStates}T
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={300}
              step={10}
              value={pollExtraWorkTStates}
              onChange={(e) => {
                setPresetId('custom');
                setPollExtraWorkTStates(Number(e.target.value));
              }}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span>0T (100% Tight Spin Poll)</span>
              <span>300T (Heavy Main Loop)</span>
            </div>
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
              <span>8255 Peripheral Strobe Rate</span>
              <span className="font-mono tabular-nums text-indigo-800 dark:text-indigo-300">
                {eventRateHz.toLocaleString()} Hz
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={10000}
              step={100}
              value={eventRateHz}
              onChange={(e) => {
                setPresetId('custom');
                setEventRateHz(Number(e.target.value));
              }}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>
        </div>

        {/* Right: Quantitative Comparison Table & Firmware Contrast */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-950 dark:text-slate-50">
                T-State Latency &amp; CPU Utilization Comparison
              </span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                1 T-State = {rawResult.tPeriodUs.toFixed(2)} µs
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/35 text-slate-600 dark:text-slate-400 font-sans">
                    <th className="py-2 px-3.5 text-left">Metric</th>
                    <th className="py-2 px-3.5 text-right text-indigo-900 dark:text-indigo-200">
                      Hardware Interrupt
                    </th>
                    <th className="py-2 px-3.5 text-right text-sky-900 dark:text-sky-200">
                      8255 Status Polling
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-2 px-3.5 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      Current Phase Latency ({arrivalPhasePct}%)
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-indigo-950 dark:text-indigo-100">
                      {effectiveMasked
                        ? 'Masked (∞)'
                        : `${rawResult.interruptPath.totalT}T (${rawResult.interruptPath.totalUs.toFixed(2)} µs)`}
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-sky-950 dark:text-sky-100">
                      {rawResult.pollingPath.totalT}T ({rawResult.pollingPath.totalUs.toFixed(2)} µs)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 font-sans text-slate-600 dark:text-slate-400">
                      Best-Case Latency (0% Jitter)
                    </td>
                    <td className="py-2 px-3.5 text-right text-slate-800 dark:text-slate-200">
                      {effectiveMasked ? 'Masked' : `${rawResult.interruptPath.bestCaseT}T`}
                    </td>
                    <td className="py-2 px-3.5 text-right text-slate-800 dark:text-slate-200">
                      {rawResult.pollingPath.bestCaseT}T
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 font-sans text-slate-600 dark:text-slate-400">
                      Average Response Latency
                    </td>
                    <td className="py-2 px-3.5 text-right text-slate-800 dark:text-slate-200">
                      {effectiveMasked ? 'Masked' : `${rawResult.interruptPath.avgCaseT}T`}
                    </td>
                    <td className="py-2 px-3.5 text-right text-slate-800 dark:text-slate-200">
                      {rawResult.pollingPath.avgCaseT}T
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 font-sans text-slate-600 dark:text-slate-400">
                      Worst-Case Bound (100% Jitter)
                    </td>
                    <td className="py-2 px-3.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {effectiveMasked ? 'Masked' : `${rawResult.interruptPath.worstCaseT}T`}
                    </td>
                    <td className="py-2 px-3.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {rawResult.pollingPath.worstCaseT}T
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3.5 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      CPU Overhead @ {eventRateHz.toLocaleString()} Hz
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-emerald-800 dark:text-emerald-300">
                      {effectiveMasked
                        ? '0.0% (Blocked)'
                        : `${rawResult.interruptPath.cpuOverheadPct.toFixed(2)}%`}
                    </td>
                    <td className="py-2 px-3.5 text-right font-bold text-amber-800 dark:text-amber-300">
                      {rawResult.pollingPath.cpuOverheadPct.toFixed(2)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Assembly Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 p-3 text-slate-100">
              <div className="font-sans text-xs font-bold text-indigo-300 mb-1.5">
                Interrupt Service Routine ({rawResult.interruptPath.ackLabel})
              </div>
              <pre className="leading-relaxed whitespace-pre-wrap text-slate-200">
{`ISR:  ${saveContextPush ? 'PUSH AF        ; 11T save\n      ' : ''}IN   A, (80H)  ; 11T read PA & clr IBF${saveContextPush ? '\n      POP  AF        ; 10T restore' : ''}
      EI             ;  4T re-enable
      RETI           ; 14T return`}
              </pre>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 p-3 text-slate-100">
              <div className="font-sans text-xs font-bold text-sky-300 mb-1.5">
                Software Polling of 8255 Port C (82H)
              </div>
              <pre className="leading-relaxed whitespace-pre-wrap text-slate-200">
{`POLL: IN   A, (82H)  ; 11T read PC status
      AND  20H       ;  7T mask PC5 (IBF)
      JR   Z, POLL   ; 12T wait / 7T ready
      IN   A, (80H)  ; 11T read PA & clr IBF`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
