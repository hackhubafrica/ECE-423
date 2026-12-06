import React, { useMemo, useState } from 'react';
import { getZ80TimingDiagram } from '../../utils/microprocessorMath';

interface TimingAndInterruptLabProps {
  initialSubMode?: 'timing' | 'interrupts' | 'debounce';
}

type CycleType = 'm1_fetch' | 'mem_read' | 'mem_write' | 'io_read' | 'io_write';
type IntModeId = 'nmi' | 'im0_rst30' | 'im1' | 'im2';
type SwitchPhase = 'rest_nc' | 'bounce_make' | 'pressed_no' | 'bounce_break';

export const TimingAndInterruptLab: React.FC<TimingAndInterruptLabProps> = ({
  initialSubMode = 'timing',
}) => {
  const [subMode, setSubMode] = useState<'timing' | 'interrupts' | 'debounce'>(initialSubMode);

  // Machine Cycle Timing state
  const [cycleType, setCycleType] = useState<CycleType>('m1_fetch');
  const [waitStates, setWaitStates] = useState<number>(0);
  const [clockMHz, setClockMHz] = useState<number>(4);

  const diagram = useMemo(
    () => getZ80TimingDiagram(cycleType, waitStates),
    [cycleType, waitStates]
  );

  const cycleMeta: Record<CycleType, { label: string; baseT: number; note: string }> = {
    m1_fetch: {
      label: 'M1 Opcode Fetch',
      baseT: 4,
      note: 'M1̅=0 and MREQ̅=RD̅=0 in T1–T2 fetch the opcode; T3–T4 decode internally while refreshing DRAM (RFSH̅=0).',
    },
    mem_read: {
      label: 'Memory Read',
      baseT: 3,
      note: '3 base T-states: A0–A15 valid in T1, MREQ̅ & RD̅ go low on T1↓, Z80 latches D0–D7 on T3↑.',
    },
    mem_write: {
      label: 'Memory Write',
      baseT: 3,
      note: '3 base T-states: D0–D7 driven by Z80 by T2, WR̅ pulses low from T2↓ to T3↓ to write RAM/memory-mapped latch.',
    },
    io_read: {
      label: 'I/O Read (IN A, n)',
      baseT: 4,
      note: 'Z80 inserts 1 automatic wait state before sampling WAIT̅; IORQ̅ and RD̅ assert simultaneously for peripheral reads.',
    },
    io_write: {
      label: 'I/O Write (OUT n, A)',
      baseT: 4,
      note: 'IORQ̅ and WR̅ assert low together while A7–A0 holds the 8-bit port address and D0–D7 holds the output byte.',
    },
  };

  // Interrupt Controller state
  const [intMode, setIntMode] = useState<IntModeId>('im0_rst30');
  const [iff1Enabled, setIff1Enabled] = useState<boolean>(true);
  const [iRegHex, setIRegHex] = useState<string>('20');
  const [im2VecHex, setIm2VecHex] = useState<string>('48');
  const [intStage, setIntStage] = useState<0 | 1 | 2 | 3>(0);

  const computedTarget = useMemo(() => {
    if (intMode === 'nmi') return '0066H (Fixed NMI̅ Vector)';
    if (intMode === 'im0_rst30') return '0030H (via jammed F7H = RST 30H)';
    if (intMode === 'im1') return '0038H (Fixed IM 1 Restart)';
    const iClean = iRegHex.replace(/[^0-9A-Fa-f]/g, '').slice(0, 2).padStart(2, '0').toUpperCase();
    const vClean = im2VecHex.replace(/[^0-9A-Fa-f]/g, '').slice(0, 2).padStart(2, '0').toUpperCase();
    return `Table[${iClean}${vClean}H] → 16-bit ISR`;
  }, [intMode, iRegHex, im2VecHex]);

  const handleAdvanceInterrupt = () => {
    if (intStage === 0) {
      setIntStage(1);
    } else if (intStage === 1) {
      if (intMode !== 'nmi' && !iff1Enabled) {
        return; // blocked while DI active
      }
      setIntStage(2);
    } else if (intStage === 2) {
      setIntStage(3);
    } else {
      setIntStage(0);
    }
  };

  // NAND Key Debounce state
  const [swPhase, setSwPhase] = useState<SwitchPhase>('rest_nc');

  const swSignals: Record<
    SwitchPhase,
    { label: string; sBar: 0 | 1; rBar: 0 | 1; q: 0 | 1; qBar: 0 | 1; status: string }
  > = {
    rest_nc: {
      label: 'Rest (NC Contact Closed)',
      sBar: 1,
      rBar: 0,
      q: 0,
      qBar: 1,
      status: 'Wiper grounds R̅ (0), upper pull-up holds S̅=1 → Latch RESET (Q = 0).',
    },
    bounce_make: {
      label: 'Mid-Bounce Chatter (Pressed)',
      sBar: 1,
      rBar: 1,
      q: 1,
      qBar: 0,
      status:
        'After first contact on NO, mechanical rebound lifts wiper into mid-air: S̅=1, R̅=1 → HOLD state preserves Q = 1 with ZERO glitch!',
    },
    pressed_no: {
      label: 'Solidly Pressed (NO Closed)',
      sBar: 0,
      rBar: 1,
      q: 1,
      qBar: 0,
      status: 'Wiper grounds S̅ (0), lower pull-up holds R̅=1 → Latch SET (Q = 1).',
    },
    bounce_break: {
      label: 'Release Chatter (Returning)',
      sBar: 1,
      rBar: 1,
      q: 0,
      qBar: 1,
      status:
        'Upon first touch back to NC, Q resets to 0; subsequent chatter keeps S̅=1, R̅=1 → HOLD state keeps Q = 0 cleanly.',
    },
  };

  const activeSw = swSignals[swPhase];
  const totalT = cycleMeta[cycleType].baseT + waitStates;
  const totalNs = (totalT / clockMHz) * 1000;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Z80 Machine Cycle Timing, Interrupts (IM 0/1/2) &amp; NAND Debounce Lab
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Explore T-state timing waveforms with WAIT̅ cycles, Exam Q4(c) RST 30H hardware vector injection, and Exam Q5(c) cross-coupled NAND debouncing.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
          {[
            { id: 'timing', label: '1. Machine Cycle Timing' },
            { id: 'interrupts', label: '2. Interrupts & RST 30H (F7H)' },
            { id: 'debounce', label: '3. NAND Key Debouncer' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubMode(tab.id as 'timing' | 'interrupts' | 'debounce')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subMode === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-MODE 1: MACHINE CYCLE TIMING                                  */}
      {/* ================================================================= */}
      {subMode === 'timing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(cycleMeta) as CycleType[]).map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setCycleType(ct)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    cycleType === ct
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {cycleMeta[ct].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5">
                <span className="font-medium text-slate-600 dark:text-slate-400">Wait States (Tw):</span>
                <select
                  value={waitStates}
                  onChange={(e) => setWaitStates(Number(e.target.value))}
                  className="bg-transparent font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value={0}>0 Tw</option>
                  <option value={1}>1 Tw</option>
                  <option value={2}>2 Tw</option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5">
                <span className="font-medium text-slate-600 dark:text-slate-400">CLK:</span>
                <select
                  value={clockMHz}
                  onChange={(e) => setClockMHz(Number(e.target.value))}
                  className="bg-transparent font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value={1}>1 MHz</option>
                  <option value={2}>2 MHz</option>
                  <option value={4}>4 MHz</option>
                </select>
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700 dark:text-slate-300">{cycleMeta[cycleType].note}</span>
            <span className="font-mono tabular-nums font-bold text-indigo-900 dark:text-indigo-200 shrink-0">
              {totalT} T-States · {totalNs.toFixed(0)} ns ({(totalNs / 1000).toFixed(3)} µs)
            </span>
          </div>

          {/* Interactive SVG Timing Diagram */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
            <svg
              viewBox={`0 0 ${110 + diagram.tLabels.length * 46} ${40 + diagram.signals.length * 36}`}
              className="min-w-[680px] w-full"
              role="img"
              aria-label="Z80 machine cycle timing diagram"
            >
              {/* Column Grid & T-state Headers */}
              {diagram.tLabels.map((lbl, idx) => {
                const x = 100 + idx * 46;
                const isTw = lbl.startsWith('Tw');
                return (
                  <g key={`${lbl}-${idx}`}>
                    {isTw && (
                      <rect
                        x={x}
                        y={24}
                        width={46}
                        height={diagram.signals.length * 36}
                        fill="var(--theme-amber-tint)"
                        opacity={0.45}
                      />
                    )}
                    <line
                      x1={x}
                      y1={24}
                      x2={x}
                      y2={24 + diagram.signals.length * 36}
                      stroke="var(--theme-chart-grid)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={x + 23}
                      y={16}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill={isTw ? '#b45309' : 'var(--theme-wire)'}
                    >
                      {lbl}
                    </text>
                  </g>
                );
              })}

              {/* Signal Rows */}
              {diagram.signals.map((sig, rowIdx) => {
                const yTop = 30 + rowIdx * 36;
                const yHigh = yTop + 6;
                const yLow = yTop + 24;
                const yMid = yTop + 15;

                // Build digital polyline for 0/1 signals
                let pathD = '';
                const isDigital = sig.values.every((v) => v === 0 || v === 1);
                if (isDigital) {
                  sig.values.forEach((v, colIdx) => {
                    const x0 = 100 + colIdx * 46;
                    const x1 = x0 + 46;
                    const y = v === 1 ? yHigh : yLow;
                    if (colIdx === 0) {
                      pathD = `M ${x0} ${y} L ${x1} ${y}`;
                    } else {
                      pathD += ` L ${x0} ${y} L ${x1} ${y}`;
                    }
                  });
                }

                const strokeCol =
                  sig.name === 'CLK'
                    ? 'var(--theme-muted)'
                    : sig.activeLow
                    ? '#b45309'
                    : '#0369a1';

                return (
                  <g key={sig.name}>
                    <text
                      x={90}
                      y={yMid + 4}
                      textAnchor="end"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill="var(--theme-text)"
                    >
                      {sig.name}
                    </text>

                    {isDigital ? (
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokeCol}
                        strokeWidth={2}
                      />
                    ) : (
                      sig.values.map((v, colIdx) => {
                        const x = 100 + colIdx * 46;
                        if (v === 'Z') {
                          return (
                            <line
                              key={colIdx}
                              x1={x}
                              y1={yMid}
                              x2={x + 46}
                              y2={yMid}
                              stroke="#94a3b8"
                              strokeWidth={1.5}
                              strokeDasharray="4 2"
                            />
                          );
                        }
                        const fillCol = v === 'ADDR' ? '#e0f2fe' : '#dcfce7';
                        const borderCol = v === 'ADDR' ? '#0284c7' : '#059669';
                        return (
                          <g key={colIdx}>
                            <rect
                              x={x + 1}
                              y={yHigh}
                              width={44}
                              height={18}
                              rx={2}
                              fill={fillCol}
                              stroke={borderCol}
                              strokeWidth={1.2}
                            />
                            <text
                              x={x + 23}
                              y={yMid + 3}
                              textAnchor="middle"
                              fontSize="8.5"
                              fontFamily="monospace"
                              fontWeight="700"
                              fill="var(--theme-text)"
                            >
                              {v === 'ADDR'
                                ? cycleType === 'm1_fetch' && colIdx >= diagram.tLabels.length - 4
                                  ? 'RFSH'
                                  : 'ADDR'
                                : 'DATA'}
                            </text>
                          </g>
                        );
                      })
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-MODE 2: Z80 INTERRUPT MODES & RST 30H CIRCUIT                 */}
      {/* ================================================================= */}
      {subMode === 'interrupts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { id: 'im0_rst30', title: 'IM 0: RST 30H (F7H) Circuit', tag: 'Exam Q4(c) · CAT II Q4' },
              { id: 'im1', title: 'IM 1: Fixed Restart 0038H', tag: 'Mask via EI / DI' },
              { id: 'im2', title: 'IM 2: Vectored Table [I : vec]', tag: 'Z80 PIO Daisy-Chain' },
              { id: 'nmi', title: 'NMI̅: Edge-Triggered 0066H', tag: 'Non-Maskable Pin 17' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIntMode(item.id as IntModeId);
                  setIntStage(0);
                }}
                className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                  intMode === item.id
                    ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/35'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-[10px] font-semibold text-amber-800 dark:text-amber-300">{item.tag}</div>
                <div className="text-xs font-bold text-slate-950 dark:text-slate-50 mt-0.5">{item.title}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls + Stepper */}
            <div className="lg:col-span-5 space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-slate-100">Interrupt Sequence Simulator</span>
                <button
                  type="button"
                  onClick={() => setIff1Enabled((e) => !e)}
                  disabled={intMode === 'nmi'}
                  className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-bold ${
                    intMode === 'nmi'
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                      : iff1Enabled
                      ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                      : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {intMode === 'nmi' ? 'NMI Ignores IFF1' : iff1Enabled ? 'EI (IFF1 = 1)' : 'DI (IFF1 = 0)'}
                </button>
              </div>

              {intMode === 'im2' && (
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      I Register (MSB Hex)
                    </span>
                    <input
                      type="text"
                      value={iRegHex}
                      onChange={(e) => setIRegHex(e.target.value)}
                      className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Device Bus Vector (LSB)
                    </span>
                    <input
                      type="text"
                      value={im2VecHex}
                      onChange={(e) => setIm2VecHex(e.target.value)}
                      className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
                    />
                  </label>
                </div>
              )}

              <div className="space-y-1.5">
                {[
                  { s: 0, text: 'Stage 0: Main Loop Running (M1̅/IORQ̅ idle)' },
                  { s: 1, text: intMode === 'nmi' ? 'Stage 1: Falling Edge on NMI̅ (Pin 17)' : 'Stage 1: Peripheral Pulls INT̅ = 0' },
                  { s: 2, text: 'Stage 2: INTA̅ Window (M1̅ = 0 AND IORQ̅ = 0!)' },
                  { s: 3, text: `Stage 3: Push PC to Stack → Jump ${computedTarget}` },
                ].map((row) => (
                  <div
                    key={row.s}
                    className={`rounded border px-3 py-2 font-medium ${
                      intStage === row.s
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {row.text}
                  </div>
                ))}
              </div>

              {intStage === 1 && intMode !== 'nmi' && !iff1Enabled && (
                <div className="rounded border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-[11px] text-rose-900 dark:text-rose-200">
                  <strong>Masked by DI (IFF1 = 0):</strong> Z80 ignores INT̅ until firmware executes <span className="font-mono">EI</span>. Toggle EI above to acknowledge!
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleAdvanceInterrupt}
                  className="cursor-pointer flex-1 rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  {intStage === 0
                    ? 'Trigger Interrupt Pulse'
                    : intStage === 1
                    ? intMode !== 'nmi' && !iff1Enabled
                      ? 'Blocked (Enable EI first)'
                      : 'Acknowledge (M1̅·IORQ̅)'
                    : intStage === 2
                    ? 'Push PC & Vector Jump'
                    : 'Reset Cycle'}
                </button>
              </div>
            </div>

            {/* Hardware Schematic SVG (Exam Q4c RST 30H = F7H) */}
            <div className="lg:col-span-7 space-y-2">
              <svg
                viewBox="0 0 580 235"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                role="img"
                aria-label="Z80 RST 30H F7H interrupt hardware schematic"
              >
                {/* Push button + Latch */}
                <rect x="15" y="22" width="135" height="68" rx="6" fill="var(--theme-surface-muted)" stroke="var(--theme-wire-muted)" strokeWidth="1.4" />
                <text x="82" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--theme-text)">
                  Button + INT Latch
                </text>
                <text x="82" y="60" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={intStage >= 1 ? '#b91c1c' : 'var(--theme-muted)'}>
                  {intMode === 'nmi' ? 'NMI̅ =' : 'INT̅ ='} {intStage >= 1 ? '0 (ACTIVE)' : '1 (IDLE)'}
                </text>
                <text x="82" y="76" textAnchor="middle" fontSize="8.5" fill="var(--theme-muted)">
                  Cleared on INTA̅
                </text>

                <line
                  x1="150"
                  y1="56"
                  x2="235"
                  y2="56"
                  stroke={intStage >= 1 ? '#dc2626' : '#94a3b8'}
                  strokeWidth={intStage >= 1 ? 2.4 : 1.5}
                />

                {/* Z80 CPU */}
                <rect x="235" y="18" width="130" height="105" rx="6" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.6" />
                <text x="300" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--theme-text)">
                  Z80 CPU
                </text>
                <text x="245" y="59" fontSize="9.5" fontFamily="monospace" fill="var(--theme-wire)">
                  {intMode === 'nmi' ? 'NMI̅' : 'INT̅'} · IFF1={iff1Enabled ? '1' : '0'}
                </text>
                <text x="245" y="81" fontSize="9.5" fontFamily="monospace" fill={intStage === 2 ? '#b45309' : 'var(--theme-muted)'}>
                  M1̅={intStage === 2 ? '0' : '1'}  IORQ̅={intStage === 2 ? '0' : '1'}
                </text>
                <text x="245" y="108" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#0369a1">
                  PC → {intStage === 3 ? computedTarget.split(' ')[0] : 'Main'}
                </text>

                {/* Gate M1 + IORQ = INTA */}
                <rect
                  x="220"
                  y="148"
                  width="155"
                  height="42"
                  rx="6"
                  fill={intStage === 2 ? 'var(--theme-amber-tint)' : 'var(--theme-surface-muted)'}
                  stroke={intStage === 2 ? '#b45309' : 'var(--theme-muted)'}
                  strokeWidth="1.4"
                />
                <text x="297" y="166" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--theme-text)">
                  2-Input OR Gate (Active LOW)
                </text>
                <text x="297" y="181" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#78350f">
                  INTA̅ = M1̅ + IORQ̅ = {intStage === 2 ? '0 (ENABLE!)' : '1 (Hi-Z)'}
                </text>

                <line x1="275" y1="123" x2="275" y2="148" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />
                <line x1="320" y1="123" x2="320" y2="148" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />

                {/* 74LS244 Tri-State Buffer */}
                <line
                  x1="375"
                  y1="169"
                  x2="415"
                  y2="169"
                  stroke={intStage === 2 ? '#b45309' : '#94a3b8'}
                  strokeWidth={intStage === 2 ? 2.2 : 1.4}
                />
                <rect
                  x="415"
                  y="128"
                  width="148"
                  height="88"
                  rx="6"
                  fill={intStage === 2 ? 'var(--theme-emerald-bg)' : 'var(--theme-surface-muted)'}
                  stroke={intStage === 2 ? '#047857' : 'var(--theme-muted)'}
                  strokeWidth="1.5"
                />
                <text x="489" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#064e3b">
                  74LS244 Buffer
                </text>
                <text x="489" y="167" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="var(--theme-text)">
                  {intMode === 'im0_rst30'
                    ? 'F7H = 1111 0111₂'
                    : intMode === 'im2'
                    ? `Vec = ${im2VecHex.toUpperCase().padStart(2, '0')}H`
                    : 'Not Used (Internal)'}
                </text>
                <text x="489" y="185" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="var(--theme-wire)">
                  {intMode === 'im0_rst30' ? 'D3=GND, D7..D4,D2..D0=+5V' : 'Vector → D7–D0'}
                </text>
                <text x="489" y="203" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={intStage === 2 ? '#047857' : 'var(--theme-muted)'}>
                  {intStage === 2 ? 'Driving D0–D7 Now' : 'Outputs Tri-Stated (Hi-Z)'}
                </text>

                {/* Data Bus return to CPU */}
                <path
                  d="M 489 128 L 489 72 L 365 72"
                  fill="none"
                  stroke={intStage === 2 ? '#059669' : 'var(--theme-border)'}
                  strokeWidth={intStage === 2 ? 2.4 : 1.5}
                />
                <text x="428" y="65" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#047857">
                  D0–D7 Bus
                </text>
              </svg>

              <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                <strong>Exam Q4(c) Rule:</strong> <span className="font-mono">RST 30H</span> has machine opcode{' '}
                <span className="font-mono font-bold">F7H (1111 0111₂)</span>. Tie input bit 3 to <span className="font-mono">GND</span> and all other 7 inputs to <span className="font-mono">+5V</span> on a 74LS244 buffer gated by <span className="font-mono">M1̅ + IORQ̅</span>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-MODE 3: CROSS-COUPLED NAND KEY DEBOUNCER                      */}
      {/* ================================================================= */}
      {subMode === 'debounce' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(swSignals) as SwitchPhase[]).map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={() => setSwPhase(ph)}
                className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs transition-colors ${
                  swPhase === ph
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 font-bold'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                {swSignals[ph].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <svg
                viewBox="0 0 560 215"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                role="img"
                aria-label="Cross-coupled NAND SR latch key debouncer schematic"
              >
                {/* SPDT Switch */}
                <text x="20" y="25" fontSize="10.5" fontWeight="700" fill="var(--theme-text)">
                  SPDT Push-Button + Pull-Ups (+5V)
                </text>
                <line x1="24" y1="108" x2="72" y2="108" stroke="var(--theme-wire)" strokeWidth="2.2" />
                <text x="16" y="124" fontSize="9.5" fontFamily="monospace" fill="var(--theme-muted)">GND</text>
                {/* Wiper arm */}
                <line
                  x1="72"
                  y1="108"
                  x2="132"
                  y2={
                    swPhase === 'pressed_no'
                      ? 66
                      : swPhase === 'rest_nc'
                      ? 150
                      : 108
                  }
                  stroke="#dc2626"
                  strokeWidth="2.6"
                />
                <circle cx="136" cy="66" r="4" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.6" />
                <text x="148" y="60" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="var(--theme-text)">
                  NO → S̅ = {activeSw.sBar}
                </text>
                <circle cx="136" cy="150" r="4" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.6" />
                <text x="148" y="166" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="var(--theme-text)">
                  NC → R̅ = {activeSw.rBar}
                </text>

                {/* Wires to NAND Gates */}
                <line x1="140" y1="66" x2="255" y2="66" stroke={activeSw.sBar === 0 ? '#dc2626' : '#0284c7'} strokeWidth="2" />
                <line x1="140" y1="150" x2="255" y2="150" stroke={activeSw.rBar === 0 ? '#dc2626' : '#0284c7'} strokeWidth="2" />

                {/* Top NAND Gate */}
                <rect x="255" y="48" width="88" height="46" rx="6" fill="var(--theme-surface-muted)" stroke="var(--theme-wire)" strokeWidth="1.5" />
                <text x="299" y="75" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--theme-text)">
                  NAND 1
                </text>
                <circle cx="347" cy="71" r="4" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.5" />

                {/* Bottom NAND Gate */}
                <rect x="255" y="124" width="88" height="46" rx="6" fill="var(--theme-surface-muted)" stroke="var(--theme-wire)" strokeWidth="1.5" />
                <text x="299" y="151" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--theme-text)">
                  NAND 2
                </text>
                <circle cx="347" cy="147" r="4" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.5" />

                {/* Cross coupling */}
                <path d="M 365 71 L 365 104 L 235 120 L 235 135 L 255 135" fill="none" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />
                <path d="M 365 147 L 365 114 L 235 98 L 235 83 L 255 83" fill="none" stroke="var(--theme-wire-muted)" strokeWidth="1.5" />

                {/* Outputs */}
                <line x1="351" y1="71" x2="465" y2="71" stroke={activeSw.q === 1 ? '#059669' : 'var(--theme-muted)'} strokeWidth="2.4" />
                <line x1="351" y1="147" x2="465" y2="147" stroke={activeSw.qBar === 1 ? '#059669' : 'var(--theme-muted)'} strokeWidth="2.4" />

                <rect x="465" y="54" width="76" height="32" rx="5" fill={activeSw.q === 1 ? 'var(--theme-emerald-bg)' : 'var(--theme-surface-muted)'} stroke="var(--theme-wire)" strokeWidth="1.2" />
                <text x="503" y="74" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="var(--theme-text)">
                  Q = {activeSw.q}
                </text>

                <rect x="465" y="130" width="76" height="32" rx="5" fill={activeSw.qBar === 1 ? 'var(--theme-emerald-bg)' : 'var(--theme-surface-muted)'} stroke="var(--theme-wire)" strokeWidth="1.2" />
                <text x="503" y="150" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="var(--theme-text)">
                  Q̅ = {activeSw.qBar}
                </text>
              </svg>
            </div>

            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2">
                <div className="font-bold text-slate-950 dark:text-slate-50">{activeSw.label}</div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeSw.status}</p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-3 py-2 font-bold text-slate-900 dark:text-slate-100">
                  74LS00 NAND SR Latch Truth Table
                </div>
                <table className="w-full font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 px-3 text-left">S̅</th>
                      <th className="py-1.5 px-3 text-left">R̅</th>
                      <th className="py-1.5 px-3 text-left">Q_next</th>
                      <th className="py-1.5 px-3 text-right">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr className={activeSw.sBar === 0 && activeSw.rBar === 1 ? 'bg-emerald-50 dark:bg-emerald-950/40 font-bold' : ''}>
                      <td className="py-1.5 px-3">0</td>
                      <td className="py-1.5 px-3">1</td>
                      <td className="py-1.5 px-3">1</td>
                      <td className="py-1.5 px-3 text-right font-sans">SET (Key Pressed)</td>
                    </tr>
                    <tr className={activeSw.sBar === 1 && activeSw.rBar === 0 ? 'bg-emerald-50 dark:bg-emerald-950/40 font-bold' : ''}>
                      <td className="py-1.5 px-3">1</td>
                      <td className="py-1.5 px-3">0</td>
                      <td className="py-1.5 px-3">0</td>
                      <td className="py-1.5 px-3 text-right font-sans">RESET (Key Rest)</td>
                    </tr>
                    <tr className={activeSw.sBar === 1 && activeSw.rBar === 1 ? 'bg-amber-50 dark:bg-amber-950/40 font-bold' : ''}>
                      <td className="py-1.5 px-3">1</td>
                      <td className="py-1.5 px-3">1</td>
                      <td className="py-1.5 px-3">Q_prev</td>
                      <td className="py-1.5 px-3 text-right font-sans">HOLD (Anti-Bounce)</td>
                    </tr>
                    <tr className="text-slate-400 dark:text-slate-500">
                      <td className="py-1.5 px-3">0</td>
                      <td className="py-1.5 px-3">0</td>
                      <td className="py-1.5 px-3">1 / 1</td>
                      <td className="py-1.5 px-3 text-right font-sans">Invalid (Prevented by SPDT)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
