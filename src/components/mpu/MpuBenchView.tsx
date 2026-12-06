import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ClipboardCopy,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { MpuCourseCode } from '../../types/microprocessor';
import { solve74LS138Decoder, solveIoMemoryMap } from '../../utils/microprocessorMath';
import {
  applyPit8253Write,
  INITIAL_PIT_8253_STATE,
  Pit8253BenchState,
} from '../../utils/multiCpuEngine';
import { CpuBusFlowLab } from './CpuBusFlowLab';
import {
  createInitialDecoderState,
  Decoder74LS138Lab,
  Decoder74LS138LabState,
} from './Decoder74LS138Lab';
import {
  createInitialIoMapBuilderState,
  IoMemoryMapBuilderLab,
  IoMemoryMapBuilderState,
} from './IoMemoryMapBuilderLab';
import {
  applyPpi8255Write,
  INITIAL_PPI_8255_STATE,
  IoPortsMonitorPanel,
  Ppi8255BenchState,
  readPpi8255EffectivePorts,
} from './IoPortsMonitorPanel';
import { MultiCpuBench } from './MultiCpuBench';
import { PeripheralRegisterMapPanel } from './PeripheralRegisterMapPanel';
import { PeripheralsAndAppsBench } from './PeripheralsAndAppsBench';
import { TimingAndInterruptLab } from './TimingAndInterruptLab';
import { Z80PortActivityEvent, Z80StepperBench } from './Z80StepperBench';

export type MpuBenchTabId =
  | 'z80_stepper'
  | 'decoder_74ls138'
  | 'io_memory_map'
  | 'timing_int'
  | 'peripherals_apps'
  | 'cpu_flow'
  | 'multi_cpu';

export interface MpuBenchSnapshot {
  id: string;
  name: string;
  course: MpuCourseCode;
  savedAt: string;
  activeSim: MpuBenchTabId;
  ioPorts: {
    ppi8255: Ppi8255BenchState;
    pit8253?: Pit8253BenchState;
    effectiveHex: {
      basePortHex: string;
      paHex: string;
      pbHex: string;
      pcHex: string;
      cwrHex: string;
    };
  };
  memoryMaps: {
    ioMemoryMap: IoMemoryMapBuilderState & {
      ppiBaseHex: string | null;
      pitBaseHex: string | null;
      epromRangeHex: string | null;
      sramRangeHex: string | null;
    };
    decoder74LS138: Decoder74LS138LabState & {
      baseAddressHex: string;
      endAddressHex: string;
    };
  };
}

const BENCH_SNAPSHOTS_STORAGE_KEY = 'mpu_bench_snapshots_v1';

function fmtHex2(n: number): string {
  return `${(n & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`;
}

function loadBenchSnapshots(): MpuBenchSnapshot[] {
  try {
    const raw = window.localStorage.getItem(BENCH_SNAPSHOTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MpuBenchSnapshot =>
        Boolean(item && typeof item.id === 'string' && item.ioPorts && item.memoryMaps)
    );
  } catch {
    return [];
  }
}

function saveBenchSnapshots(list: MpuBenchSnapshot[]): boolean {
  try {
    window.localStorage.setItem(BENCH_SNAPSHOTS_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

interface MpuBenchViewProps {
  course: MpuCourseCode;
  initialSim?: MpuBenchTabId;
}

const BENCH_NAV: {
  id: MpuBenchTabId;
  shortCode: string;
  label: string;
  description: string;
}[] = [
  {
    id: 'z80_stepper',
    shortCode: 'Z80',
    label: 'Z80 Assembly & Stack Stepper',
    description: 'Live registers, flags, SP stack watch, Port 1 polling & Exam Q1/Q2 presets.',
  },
  {
    id: 'decoder_74ls138',
    shortCode: '138',
    label: '74LS138 Decoder & Memory Map',
    description: 'Z80 PIO ports (84H–87H), 2732 EPROM & 6116 SRAM address allocation.',
  },
  {
    id: 'io_memory_map',
    shortCode: 'MAP',
    label: 'I/O & Memory Map',
    description:
      '8255 PPI & 8253 PIT address decoding, IORQ̅/MREQ̅ mapping, foldback mirrors & bus probe.',
  },
  {
    id: 'timing_int',
    shortCode: 'INT',
    label: 'Timing, IM 0–2 & NAND Debounce',
    description: 'M1/Wait waveforms, RST 30H (F7H) vector buffer & 74LS00 key debouncer.',
  },
  {
    id: 'peripherals_apps',
    shortCode: 'PIO',
    label: 'Keypad→7-Seg, 8255/8253 & Stepper',
    description: 'Exam Q7 keypad display, 8255 PPI, 8253 PIT, ADC/DAC & 4-phase stepper.',
  },
  {
    id: 'cpu_flow',
    shortCode: 'CPU',
    label: 'CPU Buses & Word Flow',
    description: 'Internal PC/MAR/MDR/IR/ALU state transitions across system buses.',
  },
  {
    id: 'multi_cpu',
    shortCode: 'ARCH',
    label: 'Multi-CPU (8085 · 8086 · ESP32)',
    description:
      'Simulate Intel 8085, Intel 8086 segmented addressing, and ESP32 Xtensa LX6 GPIO/Timer MMIO.',
  },
];

export const MpuBenchView: React.FC<MpuBenchViewProps> = ({
  course,
  initialSim,
}) => {
  const is382 = course === 'ece382';
  const [activeSim, setActiveSim] = useState<MpuBenchTabId>(
    initialSim ?? (is382 ? 'z80_stepper' : 'decoder_74ls138')
  );
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [ppiState, setPpiState] = useState<Ppi8255BenchState>(INITIAL_PPI_8255_STATE);
  const [pitState, setPitState] = useState<Pit8253BenchState>(INITIAL_PIT_8253_STATE);
  const [ioMapState, setIoMapState] = useState<IoMemoryMapBuilderState>(
    createInitialIoMapBuilderState
  );
  const [decoderState, setDecoderState] = useState<Decoder74LS138LabState>(() =>
    createInitialDecoderState(is382 ? 'ece382_sram_2k' : 'exam_q6_cat2_q3_pio')
  );

  // Persisted Snapshot state (localStorage)
  const [snapshots, setSnapshots] = useState<MpuBenchSnapshot[]>(() => loadBenchSnapshots());
  const [snapshotsPanelOpen, setSnapshotsPanelOpen] = useState<boolean>(false);
  const [snapshotNameInput, setSnapshotNameInput] = useState<string>('');
  const [justSavedFlag, setJustSavedFlag] = useState<boolean>(false);
  const [expandedJsonId, setExpandedJsonId] = useState<string | null>(null);
  const [copiedJsonId, setCopiedJsonId] = useState<string | null>(null);
  const [restoredBanner, setRestoredBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!justSavedFlag) return;
    const t = window.setTimeout(() => setJustSavedFlag(false), 2000);
    return () => window.clearTimeout(t);
  }, [justSavedFlag]);

  useEffect(() => {
    if (!restoredBanner) return;
    const t = window.setTimeout(() => setRestoredBanner(null), 3000);
    return () => window.clearTimeout(t);
  }, [restoredBanner]);

  const effectivePorts = useMemo(() => readPpi8255EffectivePorts(ppiState), [ppiState]);

  const externalPortsIn = useMemo<Record<number, number>>(
    () => ({
      [(ppiState.basePort + 0) & 0xff]: effectivePorts.paVal,
      [(ppiState.basePort + 1) & 0xff]: effectivePorts.pbVal,
      [(ppiState.basePort + 2) & 0xff]: effectivePorts.pcVal,
    }),
    [ppiState.basePort, effectivePorts.paVal, effectivePorts.pbVal, effectivePorts.pcVal]
  );

  const handleZ80PortActivity = (events: Z80PortActivityEvent[]) => {
    setPpiState((prev) => {
      let next = prev;
      for (const ev of events) {
        const offset = (ev.port - next.basePort) & 0xff;
        if (offset >= 0 && offset <= 3) {
          if (ev.op === 'OUT') {
            next = applyPpi8255Write(next, offset as 0 | 1 | 2 | 3, ev.value, 'Z80 OUT');
          } else if (ev.op === 'IN' && offset <= 2) {
            const names = ['PA', 'PB', 'PC'] as const;
            const pHex = fmtHex2(ev.port);
            const vHex = fmtHex2(ev.value);
            next = {
              ...next,
              lastEvent: `Z80 IN: Read ${names[offset]} (${pHex}) → A=${vHex}`,
            };
          }
        }
      }
      return next;
    });

    setPitState((prev) => {
      let next = prev;
      for (const ev of events) {
        const offset = (ev.port - next.basePort) & 0xff;
        if (offset >= 0 && offset <= 3 && ev.op === 'OUT') {
          next = applyPit8253Write(next, offset as 0 | 1 | 2 | 3, ev.value, 'Z80 OUT');
        }
      }
      return next;
    });
  };

  const handlePpiBaseResolved = useCallback((base: number) => {
    setPpiState((prev) =>
      prev.basePort === base
        ? prev
        : {
            ...prev,
            basePort: base,
            lastEvent: `I/O Map synced 8255 PPI base → ${fmtHex2(base)}–${fmtHex2(base + 3)}`,
          }
    );
  }, []);

  const handlePitBaseResolved = useCallback((base: number) => {
    setPitState((prev) =>
      prev.basePort === base
        ? prev
        : {
            ...prev,
            basePort: base,
            lastEvent: `I/O Map synced 8253 PIT base → ${fmtHex2(base)}–${fmtHex2(base + 3)}`,
          }
    );
  }, []);

  const handleTakeSnapshot = (customName?: string) => {
    const solvedMap = solveIoMemoryMap(ioMapState.config);
    const solvedDec = solve74LS138Decoder(decoderState.config);

    const ppiBaseHex = solvedMap.chips.ppi_8255?.primaryBaseHex ?? null;
    const pitBaseHex = solvedMap.chips.pit_8253?.primaryBaseHex ?? null;
    const epromRangeHex = solvedMap.chips.eprom_2732
      ? `${solvedMap.chips.eprom_2732.primaryBaseHex}–${solvedMap.chips.eprom_2732.primaryEndHex}`
      : null;
    const sramRangeHex = solvedMap.chips.sram_6116
      ? `${solvedMap.chips.sram_6116.primaryBaseHex}–${solvedMap.chips.sram_6116.primaryEndHex}`
      : null;

    const basePortHex = fmtHex2(ppiState.basePort);
    const paHex = fmtHex2(effectivePorts.paVal);
    const pbHex = fmtHex2(effectivePorts.pbVal);
    const pcHex = fmtHex2(effectivePorts.pcVal);
    const cwrHex = fmtHex2(ppiState.lastCwrWord);

    const trimmed = (customName ?? snapshotNameInput).trim();
    const autoName = `Snap #${snapshots.length + 1} · PPI ${basePortHex} (PA:${paHex} PB:${pbHex} PC:${pcHex})`;

    const snapshot: MpuBenchSnapshot = {
      id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed || autoName,
      course,
      savedAt: new Date().toISOString(),
      activeSim,
      ioPorts: {
        ppi8255: { ...ppiState },
        pit8253: {
          ...pitState,
          channels: pitState.channels.map((ch) => ({ ...ch })) as Pit8253BenchState['channels'],
        },
        effectiveHex: {
          basePortHex,
          paHex,
          pbHex,
          pcHex,
          cwrHex,
        },
      },
      memoryMaps: {
        ioMemoryMap: {
          presetId: ioMapState.presetId,
          config: {
            ...ioMapState.config,
            extraConstraints: { ...ioMapState.config.extraConstraints },
          },
          probeAddr: ioMapState.probeAddr,
          probeCycle: ioMapState.probeCycle,
          ppiBaseHex,
          pitBaseHex,
          epromRangeHex,
          sramRangeHex,
        },
        decoder74LS138: {
          presetId: decoderState.presetId,
          config: { ...decoderState.config },
          baseAddressHex: solvedDec.baseAddressHex,
          endAddressHex: solvedDec.endAddressHex,
        },
      },
    };

    const nextList = [snapshot, ...snapshots].slice(0, 20);
    setSnapshots(nextList);
    saveBenchSnapshots(nextList);
    setSnapshotNameInput('');
    setJustSavedFlag(true);
    setSnapshotsPanelOpen(true);
    setExpandedJsonId(snapshot.id);
  };

  const handleRestoreSnapshot = (snap: MpuBenchSnapshot) => {
    setPpiState({
      ...snap.ioPorts.ppi8255,
      lastEvent: `Restored Snapshot "${snap.name}"`,
    });
    if (snap.ioPorts.pit8253) {
      setPitState({
        ...snap.ioPorts.pit8253,
        channels: snap.ioPorts.pit8253.channels.map((ch) => ({ ...ch })) as Pit8253BenchState['channels'],
        lastEvent: `Restored 8253 PIT from "${snap.name}"`,
      });
    }
    setIoMapState({
      presetId: snap.memoryMaps.ioMemoryMap.presetId,
      config: {
        ...snap.memoryMaps.ioMemoryMap.config,
        extraConstraints: { ...snap.memoryMaps.ioMemoryMap.config.extraConstraints },
      },
      probeAddr: snap.memoryMaps.ioMemoryMap.probeAddr,
      probeCycle: snap.memoryMaps.ioMemoryMap.probeCycle,
    });
    setDecoderState({
      presetId: snap.memoryMaps.decoder74LS138.presetId,
      config: { ...snap.memoryMaps.decoder74LS138.config },
    });
    setActiveSim(snap.activeSim);
    setRestoredBanner(`Restored "${snap.name}"`);
  };

  const handleDeleteSnapshot = (id: string) => {
    const nextList = snapshots.filter((s) => s.id !== id);
    setSnapshots(nextList);
    saveBenchSnapshots(nextList);
    if (expandedJsonId === id) setExpandedJsonId(null);
  };

  const handleCopySnapshotJson = async (snap: MpuBenchSnapshot) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(snap, null, 2));
      setCopiedJsonId(snap.id);
      window.setTimeout(() => setCopiedJsonId(null), 1800);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  const activeMeta = BENCH_NAV.find((n) => n.id === activeSim) ?? BENCH_NAV[0];
  const accentBtn = is382
    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
    : 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50">
            {is382 ? 'ECE 382 Z80 Workbench' : 'ECE 481 Microprocessor Interfacing Workbench'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{activeMeta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleTakeSnapshot()}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              justSavedFlag
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {justSavedFlag ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" />
                <span>Snapshot</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSnapshotsPanelOpen((o) => !o)}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              snapshotsPanelOpen
                ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Saved ({snapshots.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            {sidebarOpen ? (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Hide Bench Nav</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>Show Bench Nav</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Persisted Bench Snapshots Drawer */}
      {snapshotsPanelOpen && (
        <section
          aria-label="Saved Bench Snapshots"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-950 dark:text-slate-50">
                Persisted I/O Port &amp; Memory Map Snapshots (localStorage)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Snapshots serialize your 8255 PPI ports, 8253 PIT timer registers, and address decoder memory maps to{' '}
                <span className="font-mono">localStorage[{BENCH_SNAPSHOTS_STORAGE_KEY}]</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="text"
                value={snapshotNameInput}
                onChange={(e) => setSnapshotNameInput(e.target.value)}
                placeholder="Optional snapshot label..."
                aria-label="Snapshot label"
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none w-52"
              />
              <button
                type="button"
                onClick={() => handleTakeSnapshot(snapshotNameInput)}
                className="cursor-pointer rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                Save Current State
              </button>
            </div>
          </div>

          {restoredBanner && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              {restoredBanner} — 8255/8253 registers and decoder memory maps restored.
            </div>
          )}

          {snapshots.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
              No saved snapshots yet. Click <strong>Snapshot</strong> above to persist your current 8255 I/O port settings and memory map layout to local storage.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {snapshots.map((snap) => {
                const isExpanded = expandedJsonId === snap.id;
                const isCopied = copiedJsonId === snap.id;
                const ts = new Date(snap.savedAt).toLocaleString();
                return (
                  <div
                    key={snap.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-3 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-950 dark:text-slate-50 truncate">{snap.name}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                          {snap.course.toUpperCase()} · {ts} · PPI Base {snap.ioPorts.effectiveHex.basePortHex} (CWR {snap.ioPorts.effectiveHex.cwrHex}) · PA={snap.ioPorts.effectiveHex.paHex} PB={snap.ioPorts.effectiveHex.pbHex} PC={snap.ioPorts.effectiveHex.pcHex}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                          Map Mode: {snap.memoryMaps.ioMemoryMap.config.mode}
                          {snap.memoryMaps.ioMemoryMap.ppiBaseHex
                            ? ` · 8255=${snap.memoryMaps.ioMemoryMap.ppiBaseHex}`
                            : ''}
                          {snap.memoryMaps.ioMemoryMap.pitBaseHex
                            ? ` · 8253=${snap.memoryMaps.ioMemoryMap.pitBaseHex}`
                            : ''}
                          {' · '}74LS138: {snap.memoryMaps.decoder74LS138.baseAddressHex}–
                          {snap.memoryMaps.decoder74LS138.endAddressHex}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRestoreSnapshot(snap)}
                          className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 font-semibold text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 whitespace-nowrap"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Restore</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJsonId((cur) => (cur === snap.id ? null : snap.id))
                          }
                          className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          {isExpanded ? 'Hide JSON' : 'View JSON'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopySnapshotJson(snap)}
                          className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <ClipboardCopy className="h-3 w-3" />
                              <span>Copy JSON</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteSnapshot(snap.id)}
                          aria-label={`Delete snapshot ${snap.name}`}
                          className="cursor-pointer rounded-lg border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 p-1.5 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <pre className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 font-mono text-[11px] text-slate-100 overflow-x-auto max-h-[220px]">
                        {JSON.stringify(snap, null, 2)}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {sidebarOpen && (
          <aside
            aria-label="Microprocessor Bench Navigation"
            className="w-full lg:w-64 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5"
          >
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Hardware Instruments
            </div>
            {BENCH_NAV.map((item) => {
              const active = activeSim === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSim(item.id)}
                  className={`cursor-pointer w-full flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? accentBtn
                      : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-slate-700 dark:text-slate-300 shrink-0">
                    {item.shortCode}
                  </span>
                  <span className="text-xs font-semibold leading-snug">{item.label}</span>
                </button>
              );
            })}
          </aside>
        )}

        <div className="flex-1 min-w-0 w-full space-y-5">
          <IoPortsMonitorPanel
            state={ppiState}
            onChange={setPpiState}
            accentTheme={is382 ? 'indigo' : 'amber'}
          />

          <PeripheralRegisterMapPanel
            ppiState={ppiState}
            onPpiChange={setPpiState}
            pitState={pitState}
            onPitChange={setPitState}
          />

          {activeSim === 'z80_stepper' && (
            <Z80StepperBench
              initialPresetId={is382 ? 'ece382_alu_flags' : 'exam_q2_poll_delay'}
              externalPortsIn={externalPortsIn}
              onPortActivity={handleZ80PortActivity}
            />
          )}
          {activeSim === 'decoder_74ls138' && (
            <Decoder74LS138Lab
              initialPresetId={is382 ? 'ece382_sram_2k' : 'exam_q6_cat2_q3_pio'}
              externalState={decoderState}
              onStateChange={setDecoderState}
            />
          )}
          {activeSim === 'io_memory_map' && (
            <IoMemoryMapBuilderLab
              onPpiBaseResolved={handlePpiBaseResolved}
              onPitBaseResolved={handlePitBaseResolved}
              externalState={ioMapState}
              onStateChange={setIoMapState}
            />
          )}
          {activeSim === 'timing_int' && (
            <TimingAndInterruptLab initialSubMode={is382 ? 'timing' : 'interrupts'} />
          )}
          {activeSim === 'peripherals_apps' && (
            <PeripheralsAndAppsBench
              initialSubTab="keypad_pio"
              externalCw8255={ppiState.lastCwrWord}
              onCw8255Change={(cw) =>
                setPpiState((prev) => applyPpi8255Write(prev, 3, cw, '8255 Builder'))
              }
            />
          )}
          {activeSim === 'cpu_flow' && <CpuBusFlowLab />}
          {activeSim === 'multi_cpu' && (
            <MultiCpuBench
              onPort80Write={(val, archLabel) =>
                setPpiState((prev) => applyPpi8255Write(prev, 0, val, `${archLabel} OUT`))
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
