import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Cpu,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  BusProbeCycle,
  ChipId,
  ExtraAddressConstraint,
  IO_MEMORY_MAP_PRESETS,
  IoMemoryMapConfig,
  IoMemoryMapMode,
  IoMemStrobeSource,
  probeIoMemoryBus,
  solveIoMemoryMap,
} from '../../utils/microprocessorMath';

function parseHexInput(raw: string, width: 8 | 16): number | null {
  const cleaned = raw.trim().replace(/^0x/i, '').replace(/h$/i, '').replace(/[^0-9a-f]/gi, '');
  if (!cleaned) return null;
  const parsed = parseInt(cleaned, 16);
  if (Number.isNaN(parsed)) return null;
  const mask = width === 8 ? 0xff : 0xffff;
  return parsed & mask;
}

function formatHexPlain(val: number, width: 8 | 16): string {
  const digits = width === 8 ? 2 : 4;
  return `${(val & ((1 << width) - 1)).toString(16).toUpperCase().padStart(digits, '0')}H`;
}

export interface IoMemoryMapBuilderState {
  presetId: string;
  config: IoMemoryMapConfig;
  probeAddr: number;
  probeCycle: BusProbeCycle;
}

export function createInitialIoMapBuilderState(): IoMemoryMapBuilderState {
  const initialPreset = IO_MEMORY_MAP_PRESETS[0];
  return {
    presetId: initialPreset.id,
    config: initialPreset.config,
    probeAddr: initialPreset.defaultProbeAddr,
    probeCycle: initialPreset.defaultCycle,
  };
}

interface IoMemoryMapBuilderLabProps {
  onPpiBaseResolved?: (basePort: number) => void;
  onPitBaseResolved?: (basePort: number) => void;
  externalState?: IoMemoryMapBuilderState;
  onStateChange?: React.Dispatch<React.SetStateAction<IoMemoryMapBuilderState>>;
}

export const IoMemoryMapBuilderLab: React.FC<IoMemoryMapBuilderLabProps> = ({
  onPpiBaseResolved,
  onPitBaseResolved,
  externalState,
  onStateChange,
}) => {
  const [internalState, setInternalState] = useState<IoMemoryMapBuilderState>(
    createInitialIoMapBuilderState
  );
  const state = externalState ?? internalState;
  const commit = onStateChange ?? setInternalState;
  const { presetId, config, probeAddr, probeCycle } = state;

  const setPresetId = (v: string) => commit((prev) => ({ ...prev, presetId: v }));
  const setConfig = (
    arg: IoMemoryMapConfig | ((c: IoMemoryMapConfig) => IoMemoryMapConfig)
  ) =>
    commit((prev) => ({
      ...prev,
      config: typeof arg === 'function' ? arg(prev.config) : arg,
    }));
  const setProbeAddr = (v: number) => commit((prev) => ({ ...prev, probeAddr: v }));
  const setProbeCycle = (v: BusProbeCycle) => commit((prev) => ({ ...prev, probeCycle: v }));

  const [probeInputText, setProbeInputText] = useState<string>(
    formatHexPlain(probeAddr, config.mode === 'isolated_io' ? 8 : 16)
  );
  const [copiedAsm, setCopiedAsm] = useState<boolean>(false);

  const solved = useMemo(() => solveIoMemoryMap(config), [config]);
  const probe = useMemo(
    () => probeIoMemoryBus(config, probeAddr, probeCycle),
    [config, probeAddr, probeCycle]
  );

  useEffect(() => {
    setProbeInputText(formatHexPlain(probeAddr, solved.width));
  }, [probeAddr, solved.width]);

  useEffect(() => {
    if (!onPpiBaseResolved) return;
    if (config.mode === 'isolated_io' && solved.chips.ppi_8255) {
      const parsed = parseInt(solved.chips.ppi_8255.primaryBaseHex.slice(0, -1), 16);
      if (Number.isFinite(parsed)) {
        onPpiBaseResolved(parsed & 0xff);
      }
    }
  }, [config.mode, solved.chips.ppi_8255, onPpiBaseResolved]);

  useEffect(() => {
    if (!onPitBaseResolved) return;
    if (config.mode === 'isolated_io' && solved.chips.pit_8253) {
      const parsed = parseInt(solved.chips.pit_8253.primaryBaseHex.slice(0, -1), 16);
      if (Number.isFinite(parsed)) {
        onPitBaseResolved(parsed & 0xff);
      }
    }
  }, [config.mode, solved.chips.pit_8253, onPitBaseResolved]);

  const width = solved.width;
  const activePreset = IO_MEMORY_MAP_PRESETS.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const found = IO_MEMORY_MAP_PRESETS.find((p) => p.id === id) ?? IO_MEMORY_MAP_PRESETS[0];
    setPresetId(found.id);
    setConfig(found.config);
    const w: 8 | 16 = found.config.mode === 'isolated_io' ? 8 : 16;
    setProbeAddr(found.defaultProbeAddr);
    setProbeInputText(formatHexPlain(found.defaultProbeAddr, w));
    setProbeCycle(found.defaultCycle);
  };

  const switchMode = (newMode: IoMemoryMapMode) => {
    setPresetId('custom');
    if (newMode === config.mode) return;
    if (newMode === 'isolated_io') {
      const nextCfg: IoMemoryMapConfig = {
        mode: 'isolated_io',
        decoderStrobe: 'iorq',
        e2BarSource: 'gnd',
        e3Source: 'a7',
        cBit: 'A4',
        bBit: 'A3',
        aBit: 'A2',
        ppi8255Output: 0,
        pit8253Output: 1,
        eprom2732Output: -1,
        sram6116Output: -1,
        extraConstraints: { A6: '0', A5: '0' },
        showDontCareAs: 0,
      };
      setConfig(nextCfg);
      setProbeAddr(0x83);
      setProbeInputText('83H');
      setProbeCycle('io_write');
    } else {
      const nextCfg: IoMemoryMapConfig = {
        mode: 'memory_mapped',
        decoderStrobe: 'mreq',
        e2BarSource: 'gnd',
        e3Source: 'vcc',
        cBit: 'A15',
        bBit: 'A14',
        aBit: 'A13',
        ppi8255Output: 4,
        pit8253Output: 5,
        eprom2732Output: 0,
        sram6116Output: 1,
        extraConstraints: {
          A12: '0',
          A11: '0',
          A10: '0',
          A9: '0',
          A8: '0',
          A7: '0',
          A6: '0',
          A5: '0',
          A4: '0',
          A3: '0',
          A2: '0',
        },
        showDontCareAs: 0,
      };
      setConfig(nextCfg);
      setProbeAddr(0x8003);
      setProbeInputText('8003H');
      setProbeCycle('mem_write');
    }
  };

  const setAndSyncProbe = (addr: number, cycle?: BusProbeCycle) => {
    const masked = addr & (width === 8 ? 0xff : 0xffff);
    setProbeAddr(masked);
    setProbeInputText(formatHexPlain(masked, width));
    if (cycle) setProbeCycle(cycle);
  };

  const handleHexInputChange = (val: string) => {
    setProbeInputText(val);
    const parsed = parseHexInput(val, width);
    if (parsed !== null) {
      setProbeAddr(parsed);
    }
  };

  const cycleBitConstraint = (bitName: string) => {
    setPresetId('custom');
    setConfig((prev) => {
      const curr = prev.extraConstraints[bitName] ?? 'X';
      const next: ExtraAddressConstraint = curr === 'X' ? '0' : curr === '0' ? '1' : 'X';
      return {
        ...prev,
        extraConstraints: {
          ...prev.extraConstraints,
          [bitName]: next,
        },
      };
    });
  };

  const setAllFreeBits = (val: ExtraAddressConstraint) => {
    setPresetId('custom');
    const nextExtra: Record<string, ExtraAddressConstraint> = {};
    for (let i = 2; i < width; i++) {
      const bitName = `A${i}`;
      if (
        bitName !== config.cBit &&
        bitName !== config.bBit &&
        bitName !== config.aBit &&
        bitName !== config.e2BarSource.toUpperCase() &&
        bitName !== config.e3Source.toUpperCase()
      ) {
        nextExtra[bitName] = val;
      }
    }
    setConfig((prev) => ({ ...prev, extraConstraints: nextExtra }));
  };

  const addrSelectOptions =
    width === 8
      ? ['A7', 'A6', 'A5', 'A4', 'A3', 'A2']
      : ['A15', 'A14', 'A13', 'A12', 'A11', 'A10', 'A9', 'A8', 'A7', 'A6', 'A5', 'A4', 'A3', 'A2'];

  const e2Options =
    width === 8
      ? [
          { value: 'gnd', label: 'GND (0)' },
          { value: 'a7', label: 'A7 (=0)' },
          { value: 'a6', label: 'A6 (=0)' },
          { value: 'a5', label: 'A5 (=0)' },
        ]
      : [
          { value: 'gnd', label: 'GND (0)' },
          { value: 'a15', label: 'A15 (=0)' },
          { value: 'a14', label: 'A14 (=0)' },
          { value: 'a7', label: 'A7 (=0)' },
        ];

  const e3Options =
    width === 8
      ? [
          { value: 'vcc', label: '+5V (1)' },
          { value: 'a7', label: 'A7 (=1)' },
          { value: 'a6', label: 'A6 (=1)' },
          { value: 'a5', label: 'A5 (=1)' },
        ]
      : [
          { value: 'vcc', label: '+5V (1)' },
          { value: 'a15', label: 'A15 (=1)' },
          { value: 'a14', label: 'A14 (=1)' },
          { value: 'a13', label: 'A13 (=1)' },
          { value: 'a7', label: 'A7 (=1)' },
        ];

  // Live generated Z80 assembly based on decoded addresses
  const z80InitSnippet = useMemo(() => {
    const ppi = solved.chips.ppi_8255;
    const pit = solved.chips.pit_8253;
    const ppiCwr = ppi?.registers?.[3]?.primaryHex ?? '??H';
    const ppiPa = ppi?.registers?.[0]?.primaryHex ?? '??H';
    const ppiPb = ppi?.registers?.[1]?.primaryHex ?? '??H';
    const pitCwr = pit?.registers?.[3]?.primaryHex ?? '??H';
    const pitC0 = pit?.registers?.[0]?.primaryHex ?? '??H';

    if (config.mode === 'isolated_io') {
      return [
        `; ECE 481 Isolated I/O Init (IORQ̅ = 0)`,
        `        LD   A, 90H        ; 8255 Mode 0: PA=In, PB=Out, PC=Out`,
        `        OUT  (${ppiCwr}), A   ; Write 8255 CWR`,
        `        LD   A, 36H        ; 8253 C0: Binary, Mode 3 Square Wave`,
        `        OUT  (${pitCwr}), A   ; Write 8253 CWR`,
        `        LD   A, 0E8H       ; Load Counter 0 LSB (03E8H = 1000)`,
        `        OUT  (${pitC0}), A`,
        `        LD   A, 03H        ; Load Counter 0 MSB`,
        `        OUT  (${pitC0}), A`,
        `        IN   A, (${ppiPa})    ; Read 8255 Port A`,
        `        OUT  (${ppiPb}), A   ; Echo to 8255 Port B`,
      ].join('\n');
    }
    return [
      `; ECE 481 Memory-Mapped I/O Init (MREQ̅ = 0)`,
      `        LD   A, 90H        ; 8255 Mode 0: PA=In, PB=Out, PC=Out`,
      `        LD   (${ppiCwr}), A  ; Write 8255 CWR via memory bus`,
      `        LD   A, 36H        ; 8253 C0: Binary, Mode 3 Square Wave`,
      `        LD   (${pitCwr}), A  ; Write 8253 CWR via memory bus`,
      `        LD   A, 0E8H       ; Load Counter 0 LSB`,
      `        LD   (${pitC0}), A`,
      `        LD   A, 03H        ; Load Counter 0 MSB`,
      `        LD   (${pitC0}), A`,
      `        LD   A, (${ppiPa})   ; Read 8255 Port A`,
      `        LD   (${ppiPb}), A   ; Echo to 8255 Port B`,
    ].join('\n');
  }, [config.mode, solved.chips]);

  const copyAsmSnippet = async () => {
    try {
      await navigator.clipboard.writeText(z80InitSnippet);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = z80InitSnippet;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedAsm(true);
    window.setTimeout(() => setCopiedAsm(false), 1800);
  };

  // Schematic active trace highlight states
  const ppiSelectedNow = probe.respondingChips.some((c) => c.chipId === 'ppi_8255');
  const pitSelectedNow = probe.respondingChips.some((c) => c.chipId === 'pit_8253');
  const hasProbeContention = probe.verdict === 'contention';

  const chipColorClass = (chips: ChipId[], isMirror: boolean, hasContention: boolean) => {
    if (hasContention) return 'bg-red-100 dark:bg-red-900/50 border-red-400 dark:border-red-600 text-red-900 dark:text-red-200 font-bold';
    if (chips.length === 0) return 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/70';
    const c = chips[0];
    if (c === 'ppi_8255') {
      return isMirror
        ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700/70 border-dashed text-emerald-800 dark:text-emerald-300'
        : 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-bold';
    }
    if (c === 'pit_8253') {
      return isMirror
        ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-300 dark:border-indigo-700/70 border-dashed text-indigo-800 dark:text-indigo-300'
        : 'bg-indigo-100 dark:bg-indigo-900/50 border-indigo-500 text-indigo-950 dark:text-indigo-100 font-bold';
    }
    if (c === 'eprom_2732') {
      return isMirror
        ? 'bg-sky-50/70 dark:bg-sky-950/35 border-sky-300 dark:border-sky-700/70 border-dashed text-sky-800 dark:text-sky-300'
        : 'bg-sky-100 dark:bg-sky-900/50 border-sky-500 text-sky-950 dark:text-sky-100 font-bold';
    }
    return isMirror
      ? 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/70 border-dashed text-amber-800 dark:text-amber-300'
      : 'bg-amber-100 dark:bg-amber-900/50 border-amber-500 text-amber-950 dark:text-amber-100 font-bold';
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              I/O &amp; Memory Map Builder: 8255 PPI &amp; 8253 PIT Address Decoding
            </h2>
            <span className="rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:text-amber-200 whitespace-nowrap">
              ECE 481 Lab
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Configure 74LS138 enable strobes (IORQ̅ vs MREQ̅), select lines, and CS̅ assignments for Intel 8255A PPI and 8253 PIT circuits, then probe live bus cycles to verify register addresses and foldback mirrors.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => switchMode('isolated_io')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              config.mode === 'isolated_io'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-sm border border-slate-200 dark:border-slate-800'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Isolated I/O (IORQ̅ · 00H–FFH)
          </button>
          <button
            type="button"
            onClick={() => switchMode('memory_mapped')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              config.mode === 'memory_mapped'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-sm border border-slate-200 dark:border-slate-800'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Memory-Mapped (MREQ̅ · 64 KB)
          </button>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-1">
          Lab Presets:
        </span>
        {IO_MEMORY_MAP_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              presetId === p.id
                ? 'border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            {p.badge}
          </button>
        ))}
          <button
            type="button"
            onClick={() => applyPreset(IO_MEMORY_MAP_PRESETS[0].id)}
          className="cursor-pointer ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset Lab</span>
        </button>
      </div>

      {activePreset && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300">
          <div className="font-semibold text-slate-900 dark:text-slate-100">{activePreset.title}</div>
          <p className="mt-0.5">{activePreset.description}</p>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-200">Lab Note:</strong> {activePreset.labNote}
          </p>
        </div>
      )}

      {/* ECE 481 Wiring Verification Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {solved.checklist.map((chk) => (
          <div
            key={chk.id}
            className={`rounded-lg border px-3 py-2 text-xs ${
              chk.passed
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                : 'border-amber-300 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="truncate">{chk.label}</span>
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                  chk.passed
                    ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-200/80 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100'
                }`}
              >
                {chk.passed ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" />
                    Pass
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3 w-3" />
                    Check
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">{chk.detail}</p>
          </div>
        ))}
      </div>

      {/* Hardware Diagnostic Warnings */}
      {solved.warnings.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 dark:border-red-700/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-950 dark:text-red-100 space-y-1"
        >
          <div className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="h-4 w-4 text-red-700 dark:text-red-300 shrink-0" />
            <span>Decoder Hardware Faults Detected ({solved.warnings.length})</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-red-900 dark:text-red-200">
            {solved.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Wiring Controls Grid */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
          74LS138 &amp; Peripheral Chip-Select Wiring
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              E1̅ Strobe (Active 0)
            </span>
            <select
              value={config.decoderStrobe}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({
                  ...c,
                  decoderStrobe: e.target.value as IoMemStrobeSource,
                }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono font-semibold"
            >
              <option value="iorq">IORQ̅ (I/O Cycles)</option>
              <option value="mreq">MREQ̅ (Memory Cycles)</option>
              <option value="none">None / GND (Ungated)</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              E2̅ Enable (Active 0)
            </span>
            <select
              value={config.e2BarSource}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({
                  ...c,
                  e2BarSource: e.target.value as IoMemoryMapConfig['e2BarSource'],
                }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {e2Options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              E3 Enable (Active 1)
            </span>
            <select
              value={config.e3Source}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({
                  ...c,
                  e3Source: e.target.value as IoMemoryMapConfig['e3Source'],
                }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {e3Options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Select C (MSB)
            </span>
            <select
              value={config.cBit}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({ ...c, cBit: e.target.value }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {addrSelectOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Select B</span>
            <select
              value={config.bBit}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({ ...c, bBit: e.target.value }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {addrSelectOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Select A (LSB)
            </span>
            <select
              value={config.aBit}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({ ...c, aBit: e.target.value }));
              }}
              className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {addrSelectOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Chip-select assignments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs pt-1 border-t border-slate-200/80 dark:border-slate-800/80">
          <label className="block">
            <span className="block text-[10px] font-bold text-emerald-900 dark:text-emerald-200 mb-1">
              8255A PPI CS̅ Pin
            </span>
            <select
              value={config.ppi8255Output}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({ ...c, ppi8255Output: Number(e.target.value) }));
              }}
              className="w-full rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/35 px-2 py-1.5 font-mono font-bold text-emerald-950 dark:text-emerald-100"
            >
              <option value={-1}>Unwired (Disabled)</option>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                <option key={k} value={k}>
                  O{k}̅ → 8255 CS̅
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[10px] font-bold text-indigo-900 dark:text-indigo-200 mb-1">
              8253 PIT CS̅ Pin
            </span>
            <select
              value={config.pit8253Output}
              onChange={(e) => {
                setPresetId('custom');
                setConfig((c) => ({ ...c, pit8253Output: Number(e.target.value) }));
              }}
              className="w-full rounded border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/70 dark:bg-indigo-950/35 px-2 py-1.5 font-mono font-bold text-indigo-950 dark:text-indigo-100"
            >
              <option value={-1}>Unwired (Disabled)</option>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                <option key={k} value={k}>
                  O{k}̅ → 8253 CS̅
                </option>
              ))}
            </select>
          </label>

          {config.mode === 'memory_mapped' && (
            <>
              <label className="block">
                <span className="block text-[10px] font-bold text-sky-900 dark:text-sky-200 mb-1">
                  2732 EPROM CS̅ (4 KB)
                </span>
                <select
                  value={config.eprom2732Output}
                  onChange={(e) => {
                    setPresetId('custom');
                    setConfig((c) => ({ ...c, eprom2732Output: Number(e.target.value) }));
                  }}
                  className="w-full rounded border border-sky-300 dark:border-sky-700/70 bg-sky-50/70 dark:bg-sky-950/35 px-2 py-1.5 font-mono font-bold text-sky-950 dark:text-sky-100"
                >
                  <option value={-1}>Unwired (Disabled)</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                    <option key={k} value={k}>
                      O{k}̅ → 2732 CS̅
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[10px] font-bold text-amber-900 dark:text-amber-200 mb-1">
                  6116 SRAM CS̅ (2 KB)
                </span>
                <select
                  value={config.sram6116Output}
                  onChange={(e) => {
                    setPresetId('custom');
                    setConfig((c) => ({ ...c, sram6116Output: Number(e.target.value) }));
                  }}
                  className="w-full rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/35 px-2 py-1.5 font-mono font-bold text-amber-950 dark:text-amber-100"
                >
                  <option value={-1}>Unwired (Disabled)</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                    <option key={k} value={k}>
                      O{k}̅ → 6116 CS̅
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
      </div>

      {/* Interactive Bit-by-Bit Address Allocation Strip */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {width}-Bit Address Bus Allocation ({config.mode === 'isolated_io' ? 'A7–A0 Ports' : 'A15–A0 Memory Space'})
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Click any un-decoded or gate-constrained bit (above A1–A0) to toggle{' '}
              <span className="font-mono font-semibold">X → 0 → 1</span> and observe full vs partial decoding mirrors.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAllFreeBits('0')}
              className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Lock Free Bits = 0 (Full Decode)
            </button>
            <button
              type="button"
              onClick={() => setAllFreeBits('X')}
              className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Release Free Bits = X (Foldback)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center font-mono tabular-nums text-[11px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                {solved.bitLabels.map((lbl) => (
                  <th key={lbl} className="border border-slate-200 dark:border-slate-800 px-1.5 py-1 font-semibold">
                    {lbl}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {solved.baseBitRoles.map((role, idx) => {
                  const lbl = solved.bitLabels[idx];
                  const source = solved.bitSources[idx];
                  const isInteractive = source === 'Unconnected' || source === 'Gate';
                  const probeBit = probe.binary[idx];

                  return (
                    <td key={lbl} className="border border-slate-200 dark:border-slate-800 p-0">
                      <button
                        type="button"
                        disabled={!isInteractive}
                        onClick={() => isInteractive && cycleBitConstraint(lbl)}
                        title={
                          isInteractive
                            ? `Click to toggle ${lbl} gate constraint (currently ${role})`
                            : `${lbl} driven by ${source}`
                        }
                        className={`w-full px-1 py-1.5 transition-colors ${
                          isInteractive ? 'cursor-pointer hover:brightness-95' : 'cursor-default'
                        } ${
                          role === 'ERR'
                            ? 'bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-200 font-bold'
                            : role === 'C' || role === 'B' || role === 'A'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold'
                            : role === 'A1' || role === 'A0'
                            ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 font-bold'
                            : role === '0' || role === '1'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold'
                        }`}
                      >
                        <div>{role}</div>
                        <div className="text-[9px] font-sans font-normal text-slate-500 dark:text-slate-400 truncate max-w-[54px] mx-auto">
                          {source}
                        </div>
                        <div className="mt-0.5 text-[10px] border-t border-slate-200/70 dark:border-slate-800/70 pt-0.5 text-slate-700 dark:text-slate-300">
                          Bus:{probeBit}
                        </div>
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Two-Column Bench: Schematic + Bus Probe | Register Tables & Live Z80 Code */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Live Schematic + Bus Probe Tester */}
        <div className="xl:col-span-7 space-y-4">
          {/* Interactive Bus Probe Bench */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                <Zap className="h-4 w-4 text-amber-700 dark:text-amber-300" />
                <span>Interactive Bus Probe &amp; Address Tester</span>
              </div>
              <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                {probe.addressHex} ({probe.binary}₂)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <label className="sm:col-span-4 block">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Test Address ({width === 8 ? '00H–FFH' : '0000H–FFFFH'})
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={probeInputText}
                    onChange={(e) => handleHexInputChange(e.target.value)}
                    placeholder={width === 8 ? '83H' : '8003H'}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono tabular-nums text-xs font-bold text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setAndSyncProbe(probeAddr - 1)}
                    className="cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Decrement address by 1"
                  >
                    −1
                  </button>
                  <button
                    type="button"
                    onClick={() => setAndSyncProbe(probeAddr + 1)}
                    className="cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Increment address by 1"
                  >
                    +1
                  </button>
                </div>
              </label>

              <div className="sm:col-span-8">
                <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Z80 Bus Cycle Strobe
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'io_read', label: 'IORQ̅ Read (IN)' },
                      { id: 'io_write', label: 'IORQ̅ Write (OUT)' },
                      { id: 'mem_read', label: 'MREQ̅ Read (LD)' },
                      { id: 'mem_write', label: 'MREQ̅ Write (LD)' },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setProbeCycle(c.id)}
                      className={`cursor-pointer rounded border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        probeCycle === c.id
                          ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Register Probe Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-1">
                Quick Probe:
              </span>
              {solved.chips.ppi_8255?.registers && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const hex = solved.chips.ppi_8255!.registers![0].primaryHex;
                      setAndSyncProbe(
                        parseInt(hex.slice(0, -1), 16),
                        config.mode === 'isolated_io' ? 'io_read' : 'mem_read'
                      );
                    }}
                    className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap"
                  >
                    Read 8255 PA ({solved.chips.ppi_8255.registers[0].primaryHex})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const hex = solved.chips.ppi_8255!.registers![3].primaryHex;
                      setAndSyncProbe(
                        parseInt(hex.slice(0, -1), 16),
                        config.mode === 'isolated_io' ? 'io_write' : 'mem_write'
                      );
                    }}
                    className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap"
                  >
                    Write 8255 CWR ({solved.chips.ppi_8255.registers[3].primaryHex})
                  </button>
                </>
              )}
              {solved.chips.pit_8253?.registers && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const hex = solved.chips.pit_8253!.registers![0].primaryHex;
                      setAndSyncProbe(
                        parseInt(hex.slice(0, -1), 16),
                        config.mode === 'isolated_io' ? 'io_write' : 'mem_write'
                      );
                    }}
                    className="cursor-pointer rounded border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 text-[11px] font-semibold text-indigo-950 dark:text-indigo-100 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 whitespace-nowrap"
                  >
                    Write 8253 C0 ({solved.chips.pit_8253.registers[0].primaryHex})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const hex = solved.chips.pit_8253!.registers![3].primaryHex;
                      setAndSyncProbe(
                        parseInt(hex.slice(0, -1), 16),
                        config.mode === 'isolated_io' ? 'io_write' : 'mem_write'
                      );
                    }}
                    className="cursor-pointer rounded border border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 text-[11px] font-semibold text-indigo-950 dark:text-indigo-100 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 whitespace-nowrap"
                  >
                    Write 8253 CWR ({solved.chips.pit_8253.registers[3].primaryHex})
                  </button>
                </>
              )}
              {solved.chips.ppi_8255?.registers && (
                <button
                  type="button"
                  onClick={() => {
                    const hex = solved.chips.ppi_8255!.registers![3].primaryHex;
                    setAndSyncProbe(
                      parseInt(hex.slice(0, -1), 16),
                      config.mode === 'isolated_io' ? 'io_read' : 'mem_read'
                    );
                  }}
                  className="cursor-pointer rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Test Illegal CWR Read
                </button>
              )}
            </div>

            {/* Probe Verdict & Live Bus Pin States */}
            <div
              className={`rounded-lg border p-3 space-y-2 ${
                probe.verdict === 'hit'
                  ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                  : probe.verdict === 'mirror_hit'
                  ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                  : probe.verdict === 'contention' || probe.verdict === 'illegal_rw'
                  ? 'border-red-300 dark:border-red-700/70 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold">{probe.headline}</div>
                <span className="font-mono text-[11px] font-bold">
                  {probe.activeOutputName}
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">{probe.explanation}</p>

              {/* Control Signal Trace Strip */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1.5 border-t border-black/10 font-mono tabular-nums text-[10px] text-center">
                {[
                  { name: 'MREQ̅', val: probe.mreqBar, active: probe.mreqBar === 0 },
                  { name: 'IORQ̅', val: probe.iorqBar, active: probe.iorqBar === 0 },
                  { name: 'RD̅', val: probe.rdBar, active: probe.rdBar === 0 },
                  { name: 'WR̅', val: probe.wrBar, active: probe.wrBar === 0 },
                  { name: 'E1̅', val: probe.e1BarOk ? 0 : 1, active: probe.e1BarOk },
                  { name: 'E2̅', val: probe.e2BarOk ? 0 : 1, active: probe.e2BarOk },
                  { name: 'E3', val: probe.e3Ok ? 1 : 0, active: probe.e3Ok },
                  {
                    name: '138 EN',
                    val: probe.decoderEnabled ? 'ON' : 'OFF',
                    active: probe.decoderEnabled,
                  },
                ].map((sig) => (
                  <div
                    key={sig.name}
                    className={`rounded border px-1 py-1 ${
                      sig.active
                        ? 'border-slate-800 bg-slate-900 dark:bg-sky-600 text-white font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="text-[9px] opacity-80">{sig.name}</div>
                    <div>{sig.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live SVG Schematic Diagram */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-slate-700 dark:text-slate-300" />
                Live Hardware Decoding Schematic
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {config.mode === 'isolated_io' ? '8-Bit I/O Bus' : '16-Bit Memory Bus'}
              </span>
            </div>

            <svg
              viewBox="0 0 620 235"
              className="w-full rounded border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
              role="img"
              aria-label="Z80 CPU to 74LS138 decoder and 8255 PPI plus 8253 PIT schematic diagram"
            >
              {/* Z80 CPU Block */}
              <rect
                x="14"
                y="24"
                width="124"
                height="188"
                rx="6"
                fill="var(--theme-surface)"
                stroke="var(--theme-wire)"
                strokeWidth="1.5"
              />
              <text x="76" y="45" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--theme-text)">
                Z80 CPU
              </text>
              <text x="128" y="68" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill={probe.e1BarOk ? '#b45309' : 'var(--theme-muted)'}>
                {config.decoderStrobe === 'none' ? 'GND (E1̅)' : `${config.decoderStrobe.toUpperCase()}̅`}
              </text>
              <text x="128" y="90" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="var(--theme-wire)">
                E2̅:{config.e2BarSource.toUpperCase()} E3:{config.e3Source.toUpperCase()}
              </text>
              <text x="128" y="114" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#0369a1" fontWeight="600">
                {config.cBit},{config.bBit},{config.aBit}
              </text>
              <text x="128" y="160" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#0369a1" fontWeight="600">
                A1, A0
              </text>
              <text x="128" y="185" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="var(--theme-wire)">
                RD̅={probe.rdBar}, WR̅={probe.wrBar}
              </text>
              <text x="128" y="203" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="var(--theme-muted)">
                D7–D0
              </text>

              {/* Wires Z80 -> 74LS138 */}
              <line
                x1="138"
                y1="65"
                x2="218"
                y2="65"
                stroke={probe.e1BarOk ? '#d97706' : '#94a3b8'}
                strokeWidth={probe.e1BarOk ? '2.2' : '1.4'}
              />
              <line
                x1="138"
                y1="87"
                x2="218"
                y2="87"
                stroke={probe.e2BarOk && probe.e3Ok ? '#059669' : '#94a3b8'}
                strokeWidth={probe.e2BarOk && probe.e3Ok ? '2' : '1.4'}
              />
              <line x1="138" y1="110" x2="218" y2="110" stroke="#0284c7" strokeWidth="1.8" />

              {/* 74LS138 Block */}
              <rect
                x="218"
                y="34"
                width="142"
                height="104"
                rx="6"
                fill={probe.decoderEnabled ? 'var(--theme-amber-bg)' : 'var(--theme-surface-muted)'}
                stroke={probe.decoderEnabled ? '#b45309' : '#94a3b8'}
                strokeWidth="1.6"
              />
              <text x="289" y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350f">
                74LS138 (3-to-8)
              </text>
              <text x="226" y="70" fontSize="9" fontFamily="monospace" fill="#78350f">
                E1̅:{probe.e1BarOk ? '0' : '1'} E2̅:{probe.e2BarOk ? '0' : '1'} E3:{probe.e3Ok ? '1' : '0'}
              </text>
              <text x="226" y="92" fontSize="9" fontFamily="monospace" fill="#78350f">
                CBA = {config.cBit},{config.bBit},{config.aBit}
              </text>
              <text x="226" y="112" fontSize="9" fontFamily="monospace" fill="#b45309" fontWeight="700">
                Out: {probe.activeOutputIndex !== null ? `O${probe.activeOutputIndex}̅ = 0` : 'High-Z (All 1)'}
              </text>
              <text x="352" y="80" textAnchor="end" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#047857">
                {config.ppi8255Output >= 0 ? `O${config.ppi8255Output}̅` : '—'}
              </text>
              <text x="352" y="128" textAnchor="end" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4338ca">
                {config.pit8253Output >= 0 ? `O${config.pit8253Output}̅` : '—'}
              </text>

              {/* Wire 74LS138 -> 8255 PPI CS_bar */}
              <line
                x1="360"
                y1="76"
                x2="438"
                y2="68"
                stroke={hasProbeContention ? '#dc2626' : ppiSelectedNow ? '#059669' : '#94a3b8'}
                strokeWidth={ppiSelectedNow ? '2.6' : '1.5'}
                strokeDasharray={config.ppi8255Output < 0 ? '4 3' : undefined}
              />
              <circle
                cx="433"
                cy="68"
                r="3.2"
                fill="var(--theme-surface)"
                stroke={hasProbeContention ? '#dc2626' : ppiSelectedNow ? '#059669' : '#94a3b8'}
                strokeWidth="1.5"
              />

              {/* Wire 74LS138 -> 8253 PIT CS_bar */}
              <line
                x1="360"
                y1="124"
                x2="438"
                y2="152"
                stroke={hasProbeContention ? '#dc2626' : pitSelectedNow ? '#4f46e5' : '#94a3b8'}
                strokeWidth={pitSelectedNow ? '2.6' : '1.5'}
                strokeDasharray={config.pit8253Output < 0 ? '4 3' : undefined}
              />
              <circle
                cx="433"
                cy="152"
                r="3.2"
                fill="var(--theme-surface)"
                stroke={hasProbeContention ? '#dc2626' : pitSelectedNow ? '#4f46e5' : '#94a3b8'}
                strokeWidth="1.5"
              />

              {/* Shared A1/A0 + RD/WR bus trunk to both 8255 & 8253 */}
              <polyline
                points="138,160 398,160 398,88 438,88"
                fill="none"
                stroke="#0284c7"
                strokeWidth="1.6"
              />
              <line x1="398" y1="160" x2="398" y2="174" stroke="#0284c7" strokeWidth="1.6" />
              <line x1="398" y1="174" x2="438" y2="174" stroke="#0284c7" strokeWidth="1.6" />
              <line x1="138" y1="184" x2="438" y2="184" stroke="var(--theme-wire-muted)" strokeWidth="1.4" />
              <line x1="398" y1="102" x2="438" y2="102" stroke="var(--theme-wire-muted)" strokeWidth="1.4" />
              <line x1="398" y1="102" x2="398" y2="184" stroke="var(--theme-wire-muted)" strokeWidth="1.4" />

              {/* 8255A PPI Chip */}
              <rect
                x="438"
                y="24"
                width="166"
                height="90"
                rx="6"
                fill={ppiSelectedNow ? (hasProbeContention ? 'var(--theme-red-bg)' : 'var(--theme-emerald-bg)') : 'var(--theme-surface)'}
                stroke={hasProbeContention && ppiSelectedNow ? '#dc2626' : ppiSelectedNow ? '#059669' : '#0f766e'}
                strokeWidth={ppiSelectedNow ? '2.2' : '1.4'}
              />
              <text x="521" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064e3b">
                8255A PPI
              </text>
              <text x="447" y="71" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#065f46">
                CS̅ ({config.ppi8255Output >= 0 ? `O${config.ppi8255Output}̅` : 'OFF'})
              </text>
              <text x="447" y="90" fontSize="9" fontFamily="monospace" fill="#0369a1">
                A1,A0 = {(probeAddr >> 1) & 1},{probeAddr & 1}
              </text>
              <text x="447" y="105" fontSize="9" fontFamily="monospace" fill="var(--theme-wire)">
                {solved.chips.ppi_8255
                  ? `${solved.chips.ppi_8255.primaryBaseHex}–${solved.chips.ppi_8255.primaryEndHex}`
                  : 'Disabled'}
              </text>

              {/* 8253 PIT Chip */}
              <rect
                x="438"
                y="126"
                width="166"
                height="90"
                rx="6"
                fill={pitSelectedNow ? (hasProbeContention ? 'var(--theme-red-bg)' : 'var(--theme-indigo-bg)') : 'var(--theme-surface)'}
                stroke={hasProbeContention && pitSelectedNow ? '#dc2626' : pitSelectedNow ? '#4f46e5' : '#4338ca'}
                strokeWidth={pitSelectedNow ? '2.2' : '1.4'}
              />
              <text x="521" y="146" textAnchor="middle" fontSize="11" fontWeight="700" fill="#312e81">
                8253 PIT (Timers 0–2)
              </text>
              <text x="447" y="156" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#3730a3">
                CS̅ ({config.pit8253Output >= 0 ? `O${config.pit8253Output}̅` : 'OFF'})
              </text>
              <text x="447" y="176" fontSize="9" fontFamily="monospace" fill="#0369a1">
                A1,A0 = {(probeAddr >> 1) & 1},{probeAddr & 1}
              </text>
              <text x="447" y="191" fontSize="9" fontFamily="monospace" fill="var(--theme-wire)">
                {solved.chips.pit_8253
                  ? `${solved.chips.pit_8253.primaryBaseHex}–${solved.chips.pit_8253.primaryEndHex}`
                  : 'Disabled'}
              </text>
              <text x="447" y="206" fontSize="8.5" fontFamily="monospace" fill="var(--theme-muted)">
                CLK0–2 / GATE / OUT
              </text>
            </svg>
          </div>

          {/* Interactive Space Grid (256 Ports OR 64x1KB Banks) */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {config.mode === 'isolated_io'
                    ? 'Interactive 256-Port I/O Map (00H–FFH)'
                    : 'Interactive 64 KB Memory Map (64 × 1 KB Blocks)'}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Click any cell to immediately probe that {config.mode === 'isolated_io' ? 'port' : '1 KB block'} on the bus. Dashed borders indicate foldback mirrors.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-500 bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 text-emerald-950 dark:text-emerald-100">
                  8255 PPI
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-indigo-500 bg-indigo-100 dark:bg-indigo-900/50 px-1.5 py-0.5 text-indigo-950 dark:text-indigo-100">
                  8253 PIT
                </span>
                {config.mode === 'memory_mapped' && (
                  <>
                    <span className="inline-flex items-center gap-1 rounded border border-sky-500 bg-sky-100 dark:bg-sky-900/50 px-1.5 py-0.5 text-sky-950 dark:text-sky-100">
                      2732 EPROM
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-amber-500 bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-amber-950 dark:text-amber-100">
                      6116 SRAM
                    </span>
                  </>
                )}
                <span className="inline-flex items-center gap-1 rounded border border-red-400 dark:border-red-600 bg-red-100 dark:bg-red-900/50 px-1.5 py-0.5 text-red-900 dark:text-red-200">
                  Contention
                </span>
              </div>
            </div>

            {config.mode === 'isolated_io' ? (
              <div className="overflow-x-auto">
                <div className="min-w-[540px] grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1 font-mono tabular-nums text-[10px]">
                  {solved.ioPortGrid.map((cell) => {
                    const isProbed = (probeAddr & 0xff) === cell.port;
                    return (
                      <button
                        key={cell.port}
                        type="button"
                        onClick={() =>
                          setAndSyncProbe(
                            cell.port,
                            probeCycle.startsWith('mem') ? 'io_write' : probeCycle
                          )
                        }
                        title={`${cell.hex}: ${
                          cell.chips.length === 0
                            ? 'Unmapped'
                            : cell.hasContention
                            ? 'BUS CONTENTION'
                            : `${cell.chips[0] === 'ppi_8255' ? '8255 PPI' : '8253 PIT'} (${cell.primaryLabel})${cell.isMirror ? ' [Foldback Mirror]' : ''}`
                        }`}
                        className={`cursor-pointer rounded border px-0.5 py-1 text-center leading-tight transition-all ${chipColorClass(
                          cell.chips,
                          cell.isMirror,
                          cell.hasContention
                        )} ${isProbed ? 'ring-2 ring-slate-950 ring-offset-1' : ''}`}
                      >
                        <div className="text-[9px]">{cell.port.toString(16).toUpperCase().padStart(2, '0')}</div>
                        <div className="text-[8px] truncate">
                          {cell.primaryLabel}
                          {cell.isMirror && !cell.hasContention ? '*' : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono tabular-nums text-[10px]">
                {solved.memoryBlocks1K.map((blk) => {
                  const isProbed = ((probeAddr >> 10) & 0x3f) === blk.blockIndex;
                  const tag = blk.hasContention
                    ? 'CONFLICT'
                    : blk.chips.length === 0
                    ? 'OPEN'
                    : blk.chips
                        .map((id) =>
                          id === 'ppi_8255'
                            ? '8255'
                            : id === 'pit_8253'
                            ? '8253'
                            : id === 'eprom_2732'
                            ? '2732'
                            : '6116'
                        )
                        .join('+');

                  return (
                    <button
                      key={blk.blockIndex}
                      type="button"
                      onClick={() =>
                        setAndSyncProbe(
                          blk.blockIndex << 10,
                          probeCycle.startsWith('io') ? 'mem_write' : probeCycle
                        )
                      }
                      title={`${blk.startHex}–${blk.endHex}: ${tag}${blk.hasMirror ? ' (Includes Mirror/Foldback)' : ''}`}
                      className={`cursor-pointer rounded border px-1.5 py-1.5 text-left transition-all ${chipColorClass(
                        blk.chips,
                        blk.hasMirror,
                        blk.hasContention
                      )} ${isProbed ? 'ring-2 ring-slate-950 ring-offset-1' : ''}`}
                    >
                      <div className="text-[9px] font-semibold">{blk.startHex.slice(0, 4)}</div>
                      <div className="text-[9px] truncate">
                        {tag}
                        {blk.hasMirror && !blk.hasContention ? '*' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Register Tables, 74LS138 Output Map & Z80 Code */}
        <div className="xl:col-span-5 space-y-4">
          {/* 8255 PPI Decoded Register Table */}
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/70 px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
                  Intel 8255A PPI Decoded Registers
                </div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
                  {solved.chips.ppi_8255
                    ? `CS̅ ← O${solved.chips.ppi_8255.assignedOutput}̅ · Base ${solved.chips.ppi_8255.primaryBaseHex}–${solved.chips.ppi_8255.primaryEndHex}`
                    : 'Not connected to any 74LS138 output'}
                </div>
              </div>
              {solved.chips.ppi_8255 && (
                <span className="font-mono text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  {solved.chips.ppi_8255.foldbackCount === 1
                    ? 'Full Decode (1×)'
                    : `${solved.chips.ppi_8255.foldbackCount}× Foldback`}
                </span>
              )}
            </div>

            {solved.chips.ppi_8255?.registers ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                      <th className="py-1.5 px-3 text-left">Register</th>
                      <th className="py-1.5 px-2 text-center">A1 A0</th>
                      <th className="py-1.5 px-2 text-right">Primary Hex</th>
                      <th className="py-1.5 px-3 text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {solved.chips.ppi_8255.registers.map((r) => {
                      const regAddr = parseInt(r.primaryHex.slice(0, -1), 16);
                      const activeRow = probeAddr === regAddr;
                      return (
                        <tr
                          key={r.shortName}
                          onClick={() =>
                            setAndSyncProbe(
                              regAddr,
                              r.shortName === 'CWR'
                                ? config.mode === 'isolated_io'
                                  ? 'io_write'
                                  : 'mem_write'
                                : undefined
                            )
                          }
                          className={`cursor-pointer transition-colors ${
                            activeRow ? 'bg-emerald-50 dark:bg-emerald-950/40 font-bold text-emerald-950 dark:text-emerald-100' : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <td className="py-2 px-3 font-sans font-semibold">{r.label}</td>
                          <td className="py-2 px-2 text-center text-slate-600 dark:text-slate-400">
                            {r.a1} {r.a0}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-emerald-900 dark:text-emerald-200">
                            {r.primaryHex}
                          </td>
                          <td className="py-2 px-3 text-right font-sans text-[11px] text-slate-600 dark:text-slate-400">
                            {r.access}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {solved.chips.ppi_8255.foldbackCount > 1 && (
                  <div className="bg-amber-50/60 dark:bg-amber-950/35 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-100 font-mono">
                    Aliases: {solved.chips.ppi_8255.mirrorRanges.join(' · ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 text-xs text-slate-500 dark:text-slate-400">
                Assign a 74LS138 output (O0̅–O7̅) to 8255A PPI CS̅ above to decode PA, PB, PC, and CWR.
              </div>
            )}
          </div>

          {/* 8253 PIT Decoded Register Table */}
          <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 dark:bg-indigo-950/40 border-b border-indigo-200 dark:border-indigo-800/70 px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-indigo-950 dark:text-indigo-100">
                  Intel 8253 PIT Decoded Registers
                </div>
                <div className="text-[11px] text-indigo-800 dark:text-indigo-300">
                  {solved.chips.pit_8253
                    ? `CS̅ ← O${solved.chips.pit_8253.assignedOutput}̅ · Base ${solved.chips.pit_8253.primaryBaseHex}–${solved.chips.pit_8253.primaryEndHex}`
                    : 'Not connected to any 74LS138 output'}
                </div>
              </div>
              {solved.chips.pit_8253 && (
                <span className="font-mono text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                  {solved.chips.pit_8253.foldbackCount === 1
                    ? 'Full Decode (1×)'
                    : `${solved.chips.pit_8253.foldbackCount}× Foldback`}
                </span>
              )}
            </div>

            {solved.chips.pit_8253?.registers ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <table className="w-full text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                      <th className="py-1.5 px-3 text-left">Register</th>
                      <th className="py-1.5 px-2 text-center">A1 A0</th>
                      <th className="py-1.5 px-2 text-right">Primary Hex</th>
                      <th className="py-1.5 px-3 text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {solved.chips.pit_8253.registers.map((r) => {
                      const regAddr = parseInt(r.primaryHex.slice(0, -1), 16);
                      const activeRow = probeAddr === regAddr;
                      return (
                        <tr
                          key={r.shortName}
                          onClick={() =>
                            setAndSyncProbe(
                              regAddr,
                              r.shortName === 'CWR'
                                ? config.mode === 'isolated_io'
                                  ? 'io_write'
                                  : 'mem_write'
                                : undefined
                            )
                          }
                          className={`cursor-pointer transition-colors ${
                            activeRow ? 'bg-indigo-50 dark:bg-indigo-950/40 font-bold text-indigo-950 dark:text-indigo-100' : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <td className="py-2 px-3 font-sans font-semibold">{r.label}</td>
                          <td className="py-2 px-2 text-center text-slate-600 dark:text-slate-400">
                            {r.a1} {r.a0}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-indigo-900 dark:text-indigo-200">
                            {r.primaryHex}
                          </td>
                          <td className="py-2 px-3 text-right font-sans text-[11px] text-slate-600 dark:text-slate-400">
                            {r.access}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {solved.chips.pit_8253.foldbackCount > 1 && (
                  <div className="bg-amber-50/60 dark:bg-amber-950/35 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-100 font-mono">
                    Aliases: {solved.chips.pit_8253.mirrorRanges.join(' · ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 text-xs text-slate-500 dark:text-slate-400">
                Assign a 74LS138 output (O0̅–O7̅) to 8253 PIT CS̅ above to decode Counters 0–2 and CWR.
              </div>
            )}
          </div>

          {/* 74LS138 All-Outputs Map */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              74LS138 Outputs (O0̅–O7̅ Allocation)
            </div>
            <table className="w-full text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                  <th className="py-1.5 px-3 text-left">C B A</th>
                  <th className="py-1.5 px-2 text-left">Pin</th>
                  <th className="py-1.5 px-2 text-left">Assigned IC</th>
                  <th className="py-1.5 px-3 text-right">Base Hex</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {solved.decoderRows.map((row) => {
                  const isActiveNow = probe.activeOutputIndex === row.outputIndex;
                  return (
                    <tr
                      key={row.outputName}
                      className={
                        row.hasContention
                          ? 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-bold'
                          : isActiveNow
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-bold'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      <td className="py-1.5 px-3">{row.cba}</td>
                      <td className="py-1.5 px-2">{row.outputName}</td>
                      <td className="py-1.5 px-2 font-sans text-[11px]">
                        {row.assignedChips.length === 0
                          ? '—'
                          : row.assignedChips.map((c) => c.name).join(' + ')}
                      </td>
                      <td className="py-1.5 px-3 text-right">{row.baseHex}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Auto-Generated Z80 Driver Snippet */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
              <span className="text-xs font-semibold text-slate-200">
                Generated Z80 Init Routine (Synced to Decoded Map)
              </span>
              <button
                type="button"
                onClick={copyAsmSnippet}
                className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
              >
                {copiedAsm ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-3 w-3" />
                    <span>Copy ASM</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto text-emerald-300">
              {z80InitSnippet}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
