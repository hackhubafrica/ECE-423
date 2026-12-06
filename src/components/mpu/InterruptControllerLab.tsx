import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, StepForward, Zap } from 'lucide-react';
import {
  DaisyChipKind,
  DaisyModuleConfig,
  decodeIm0Opcode,
  evaluateZ80DaisyChain,
  IM0_RST_OPCODES,
  InterruptControllerMode,
} from '../../utils/microprocessorMath';

interface StackFrame {
  returnPcHex: string;
  servicingModuleId: DaisyChipKind | null;
  servicingModuleName: string;
  targetPcHex: string;
}

interface BusEventEntry {
  id: number;
  title: string;
  detail: string;
}

const DEFAULT_MODULES: DaisyModuleConfig[] = [
  {
    id: 'z80_pio_1',
    name: 'Z80 PIO #1 (Keypad)',
    chipType: 'Z80 PIO',
    portRange: '84H–87H',
    enabled: true,
    pending: false,
    underService: false,
    im2VectorHex: '40',
    isrAddressHex: '1200',
  },
  {
    id: 'z80_pio_2',
    name: 'Z80 PIO #2 (7-Seg Strobe)',
    chipType: 'Z80 PIO',
    portRange: '88H–8BH',
    enabled: true,
    pending: false,
    underService: false,
    im2VectorHex: '42',
    isrAddressHex: '1350',
  },
  {
    id: 'ppi_8255',
    name: '8255A PPI (Mode 1 Port A)',
    chipType: '8255A PPI (+IEI Gate)',
    portRange: '80H–83H',
    enabled: true,
    pending: false,
    underService: false,
    im2VectorHex: '44',
    isrAddressHex: '1480',
  },
];

export const InterruptControllerLab: React.FC = () => {
  const [mode, setMode] = useState<InterruptControllerMode>('im2');
  const [iff1Enabled, setIff1Enabled] = useState<boolean>(true);
  const [iRegHex, setIRegHex] = useState<string>('20');
  const [im0BufferByte, setIm0BufferByte] = useState<number>(0xf7); // RST 30H (Exam Q4c)
  const [modules, setModules] = useState<DaisyModuleConfig[]>(() =>
    DEFAULT_MODULES.map((m) =>
      m.id === 'z80_pio_1' || m.id === 'ppi_8255' ? { ...m, pending: true } : { ...m }
    )
  );
  const [currentPcHex, setCurrentPcHex] = useState<string>('0120H');
  const [isrStack, setIsrStack] = useState<StackFrame[]>([]);
  const [busLog, setBusLog] = useState<BusEventEntry[]>([
    {
      id: 1,
      title: 'Simultaneous Contention Loaded',
      detail: 'Z80 PIO #1 (Slot 1) and 8255A PPI (Slot 3) both pull INT̅=0. Slot 1 IEI=1 grants priority.',
    },
  ]);

  const appendLog = (title: string, detail: string) => {
    setBusLog((prev) => [{ id: Date.now() + Math.random(), title, detail }, ...prev].slice(0, 8));
  };

  const evalResult = useMemo(
    () =>
      evaluateZ80DaisyChain({
        modules,
        mode,
        iff1Enabled,
        iRegHex,
        im0BufferByte,
      }),
    [modules, mode, iff1Enabled, iRegHex, im0BufferByte]
  );

  const im0Decoded = useMemo(() => decodeIm0Opcode(im0BufferByte), [im0BufferByte]);

  const applyScenario = (
    scenario: 'im2_contention' | 'im2_preempt' | 'im0_rst30' | 'im1_shared'
  ) => {
    setIsrStack([]);
    if (scenario === 'im2_contention') {
      setMode('im2');
      setIff1Enabled(true);
      setIRegHex('20');
      setCurrentPcHex('0120H');
      setModules(
        DEFAULT_MODULES.map((m) => ({
          ...m,
          pending: m.id === 'z80_pio_1' || m.id === 'ppi_8255',
          underService: false,
        }))
      );
      appendLog(
        'Preset: IM 2 Simultaneous Requests',
        'Slot 1 (Z80 PIO #1) and Slot 3 (8255A PPI) request simultaneously. Slot 1 pulls IEO=0, blocking Slot 3.'
      );
    } else if (scenario === 'im2_preempt') {
      setMode('im2');
      setIff1Enabled(true);
      setIRegHex('20');
      setCurrentPcHex('1350H');
      setIsrStack([
        {
          returnPcHex: '0120H',
          servicingModuleId: 'z80_pio_2',
          servicingModuleName: 'Z80 PIO #2 (7-Seg Strobe)',
          targetPcHex: '1350H',
        },
      ]);
      setModules(
        DEFAULT_MODULES.map((m) => ({
          ...m,
          underService: m.id === 'z80_pio_2',
          pending: m.id === 'z80_pio_1' || m.id === 'ppi_8255',
        }))
      );
      appendLog(
        'Preset: Nested Preemption Test',
        'Slot 2 (PIO #2) is Under Service (IUS=1, IEO=0). Slot 3 is blocked, while higher-priority Slot 1 can preempt!'
      );
    } else if (scenario === 'im0_rst30') {
      setMode('im0');
      setIff1Enabled(true);
      setIm0BufferByte(0xf7);
      setCurrentPcHex('0080H');
      setModules(
        DEFAULT_MODULES.map((m) => ({
          ...m,
          pending: m.id === 'ppi_8255',
          underService: false,
        }))
      );
      appendLog(
        'Preset: IM 0 RST 30H (F7H)',
        '74LS244 buffer wired D3=0 (1111 0111₂ = F7H). On M1̅·IORQ̅, CPU jams RST 30H → jumps to 0030H.'
      );
    } else {
      setMode('im1');
      setIff1Enabled(true);
      setCurrentPcHex('0200H');
      setModules(
        DEFAULT_MODULES.map((m) => ({
          ...m,
          pending: m.id === 'z80_pio_2' || m.id === 'ppi_8255',
          underService: false,
        }))
      );
      appendLog(
        'Preset: IM 1 Fixed 0038H',
        'CPU ignores D0–D7 vector bytes during INTA̅ and jumps straight to 0038H.'
      );
    }
  };

  const swapModuleSlot = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= modules.length) return;
    setModules((prev) => {
      const copy = [...prev];
      const tmp = copy[index];
      copy[index] = copy[target];
      copy[target] = tmp;
      return copy;
    });
    appendLog(
      'Daisy-Chain Rewired',
      `Moved ${modules[index].name} to Priority Slot ${target + 1}.`
    );
  };

  const updateModule = (
    id: DaisyChipKind,
    patch: Partial<DaisyModuleConfig>
  ) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleAcknowledgeInt = () => {
    if (!iff1Enabled) {
      appendLog(
        'INTA̅ Ignored (DI Active)',
        'IFF1 = 0 blocks maskable INT̅. Enable EI (IFF1=1) first.'
      );
      return;
    }
    if (evalResult.winnerSlotIndex === null) {
      appendLog('No Pending Unblocked IRQ', 'Assert a request on an enabled, unblocked slot first.');
      return;
    }
    const win = evalResult.slots[evalResult.winnerSlotIndex];
    const nextTarget = evalResult.activeTargetPcHex;

    setIsrStack((prev) => [
      ...prev,
      {
        returnPcHex: currentPcHex,
        servicingModuleId: win.id,
        servicingModuleName: win.name,
        targetPcHex: nextTarget,
      },
    ]);
    setCurrentPcHex(nextTarget);
    // Z80 automatically clears IFF1 on INT acknowledge until firmware runs EI
    setIff1Enabled(false);

    setModules((prev) =>
      prev.map((m) =>
        m.id === win.id
          ? { ...m, pending: false, underService: true }
          : m
      )
    );

    appendLog(
      `INTA̅ Ack → Slot ${win.slotIndex + 1} (${win.name})`,
      mode === 'im2'
        ? `Vector ${evalResult.activeAckVectorByteHex} read; Table[${evalResult.im2TableAddrHex}] → PC=${nextTarget}. IUS=1, IFF1=0.`
        : mode === 'im0'
        ? `74LS244 jammed ${evalResult.activeAckVectorByteHex} (${im0Decoded.mnemonic}) → PC=${nextTarget}.`
        : `IM 1 jumped to fixed 0038H (pushed ${currentPcHex}).`
    );
  };

  const handleExecuteReti = () => {
    if (isrStack.length === 0) {
      appendLog('Stack Empty', 'No active ISR on stack to return from.');
      return;
    }
    const top = isrStack[isrStack.length - 1];
    setIsrStack((prev) => prev.slice(0, -1));
    setCurrentPcHex(top.returnPcHex);
    setIff1Enabled(true);

    if (top.servicingModuleId) {
      setModules((prev) =>
        prev.map((m) =>
          m.id === top.servicingModuleId ? { ...m, underService: false } : m
        )
      );
    }

    appendLog(
      `RETI Executed → Popped ${top.returnPcHex}`,
      `Z80 PIO/Gate cleared IUS=0 on ${top.servicingModuleName}; IEO restored to downstream slots.`
    );
  };

  const handleResetAll = () => {
    setIff1Enabled(true);
    setCurrentPcHex('0120H');
    setIsrStack([]);
    setModules(DEFAULT_MODULES.map((m) => ({ ...m })));
    appendLog('Controller Reset', 'Cleared all IP/IUS latches, emptied stack, reset PC=0120H.');
  };

  const toggleIm0Bit = (bit: number) => {
    setIm0BufferByte((prev) => prev ^ (1 << bit));
  };

  const cleanI = iRegHex.replace(/[^0-9A-Fa-f]/g, '').slice(0, 2).padStart(2, '0').toUpperCase();

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      {/* Header & CPU Action Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Z80 Interrupt Controller &amp; Daisy-Chain Priority Lab (IM 0 / 1 / 2)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Wire IM 0/1/2 vectors, reorder Z80 PIO and 8255A PPI slots along the IEI→IEO chain, and step through INTA̅ acknowledgments, nested preemption, and RETI unwinding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIff1Enabled((v) => !v)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono font-bold whitespace-nowrap ${
              iff1Enabled
                ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
            }`}
          >
            {iff1Enabled ? 'CPU: EI (IFF1=1)' : 'CPU: DI (IFF1=0)'}
          </button>

          <button
            type="button"
            onClick={handleAcknowledgeInt}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Step INTA̅ (Ack)</span>
          </button>

          <button
            type="button"
            onClick={handleExecuteReti}
            disabled={isrStack.length === 0}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-amber-600 bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700 disabled:opacity-45 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Execute RETI</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Mode Switch + Quick Scenarios */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1 text-xs">
          {(
            [
              { id: 'im0', label: 'IM 0: 74LS244 RST Jam' },
              { id: 'im1', label: 'IM 1: Fixed 0038H' },
              { id: 'im2', label: 'IM 2: [I:Vec] Daisy-Chain' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`cursor-pointer rounded-md px-3 py-1.5 font-semibold transition-colors whitespace-nowrap ${
                mode === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => applyScenario('im2_contention')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Preset: Dual IRQ Priority
          </button>
          <button
            type="button"
            onClick={() => applyScenario('im2_preempt')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Preset: Nested Preemption
          </button>
          <button
            type="button"
            onClick={() => applyScenario('im0_rst30')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Preset: IM 0 RST 30H (F7H)
          </button>
          <button
            type="button"
            onClick={() => applyScenario('im1_shared')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Preset: IM 1 Fixed 0038H
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* INTERACTIVE DAISY-CHAIN & VECTOR BUS SVG SCHEMATIC                */}
      {/* ================================================================= */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/35 p-3">
        <svg
          viewBox="0 0 920 230"
          className="min-w-[760px] w-full select-none"
          role="img"
          aria-label="Z80 CPU and IEI IEO daisy-chain priority schematic"
        >
          {/* Z80 CPU Block */}
          <rect
            x="16"
            y="24"
            width="176"
            height="178"
            rx="8"
            fill="var(--theme-surface)"
            stroke="var(--theme-wire)"
            strokeWidth="1.6"
          />
          <text x="104" y="46" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--theme-text)">
            Z80 CPU ({mode.toUpperCase()})
          </text>
          <text
            x="28"
            y="68"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
            fill="#4338ca"
          >
            PC = {currentPcHex}
          </text>
          <text x="28" y="85" fontSize="9.5" fontFamily="ui-monospace, monospace" fill="var(--theme-wire)">
            I = {cleanI}H · IFF1 = {iff1Enabled ? '1 (EI)' : '0 (DI)'}
          </text>
          <text
            x="28"
            y="103"
            fontSize="9.5"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
            fill={evalResult.intPinLow ? '#dc2626' : 'var(--theme-muted)'}
          >
            INT̅ = {evalResult.intPinLow ? '0 (ACTIVE)' : '1 (IDLE)'}
          </text>
          <text x="28" y="121" fontSize="9.5" fontFamily="ui-monospace, monospace" fill="var(--theme-wire)">
            Stack Depth: {isrStack.length} ISR{isrStack.length === 1 ? '' : 's'}
          </text>
          <rect
            x="26"
            y="136"
            width="156"
            height="54"
            rx="5"
            fill={evalResult.winnerSlotIndex !== null && iff1Enabled ? 'var(--theme-indigo-bg)' : 'var(--theme-surface-muted)'}
            stroke="var(--theme-border)"
          />
          <text x="34" y="153" fontSize="9" fontWeight="700" fill="var(--theme-muted)">
            Next INTA̅ Target:
          </text>
          <text
            x="34"
            y="170"
            fontSize="10.5"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
            fill="#312e81"
          >
            {evalResult.winnerSlotIndex !== null
              ? `${evalResult.activeTargetPcHex} (${evalResult.activeAckVectorByteHex})`
              : 'No Active IRQ'}
          </text>
          <text x="34" y="183" fontSize="8.5" fontFamily="ui-monospace, monospace" fill="var(--theme-muted)">
            {mode === 'im2' && evalResult.im2TableAddrHex
              ? `Table[${evalResult.im2TableAddrHex}]`
              : mode === 'im0'
              ? im0Decoded.mnemonic
              : 'Fixed 0038H'}
          </text>

          {/* +5V Tie to Slot 1 IEI */}
          <rect x="216" y="34" width="38" height="24" rx="4" fill="var(--theme-emerald-bg)" stroke="#059669" />
          <text
            x="235"
            y="50"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
            fill="#064e3b"
          >
            +5V
          </text>
          <line x1="254" y1="46" x2="286" y2="46" stroke="#059669" strokeWidth="2.2" />
          <text
            x="270"
            y="39"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
            fill="#047857"
          >
            IEI=1
          </text>

          {/* Shared Wired-OR INT_BAR Bus & Data Vector Bus */}
          <line
            x1="192"
            y1="154"
            x2="860"
            y2="154"
            stroke={evalResult.intPinLow ? '#dc2626' : '#94a3b8'}
            strokeWidth={evalResult.intPinLow ? 2.2 : 1.4}
          />
          <text
            x="232"
            y="148"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
            fill={evalResult.intPinLow ? '#b91c1c' : 'var(--theme-muted)'}
          >
            INT̅ Bus ({evalResult.intPinLow ? '0' : '1'})
          </text>

          <line x1="192" y1="184" x2="860" y2="184" stroke="#0284c7" strokeWidth="1.6" />
          <text
            x="232"
            y="198"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
            fill="#0369a1"
          >
            D0–D7 Vector / Instruction Bus (Gated on INTA̅ = M1̅ + IORQ̅)
          </text>

          {/* 3 Daisy-Chained Module Blocks */}
          {evalResult.slots.map((slot, i) => {
            const x = 286 + i * 214;
            const boxFill = slot.underService
              ? 'var(--theme-amber-tint)'
              : slot.isWinner
              ? 'var(--theme-emerald-bg)'
              : slot.pending && slot.iei === 0
              ? '#fff1f2'
              : 'var(--theme-surface)';
            const boxStroke = slot.underService
              ? '#b45309'
              : slot.isWinner
              ? '#047857'
              : slot.pending && slot.iei === 0
              ? '#e11d48'
              : 'var(--theme-muted)';

            const nextSlotX = x + 172;
            const nextWireEnd = x + 214;

            return (
              <g key={slot.id}>
                <rect
                  x={x}
                  y="24"
                  width="172"
                  height="108"
                  rx="7"
                  fill={boxFill}
                  stroke={boxStroke}
                  strokeWidth={slot.isWinner || slot.underService ? 2 : 1.4}
                />
                <text
                  x={x + 86}
                  y="41"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="var(--theme-muted)"
                >
                  SLOT {i + 1} · {slot.chipType}
                </text>
                <text
                  x={x + 86}
                  y="56"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--theme-text)"
                >
                  {slot.name}
                </text>
                <text
                  x={x + 12}
                  y="75"
                  fontSize="9.5"
                  fontFamily="ui-monospace, monospace"
                  fontWeight="700"
                  fill="var(--theme-text)"
                >
                  IEI={slot.iei}  IEO={slot.ieo}
                </text>
                <text
                  x={x + 12}
                  y="91"
                  fontSize="9.5"
                  fontFamily="ui-monospace, monospace"
                  fill="var(--theme-wire)"
                >
                  IP={slot.pending ? '1' : '0'} · IUS={slot.underService ? '1' : '0'} · IE={slot.enabled ? '1' : '0'}
                </text>
                <text
                  x={x + 86}
                  y="112"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                  fill={
                    slot.underService
                      ? '#92400e'
                      : slot.isWinner
                      ? '#065f46'
                      : slot.iei === 0 && slot.pending
                      ? '#9f1239'
                      : 'var(--theme-muted)'
                  }
                >
                  {slot.statusLabel}
                </text>

                {/* Drop lines to INT_BAR and D0-D7 */}
                <line
                  x1={x + 56}
                  y1="132"
                  x2={x + 56}
                  y2="154"
                  stroke={slot.canDriveInt ? '#dc2626' : 'var(--theme-border)'}
                  strokeWidth={slot.canDriveInt ? 2 : 1.2}
                />
                <line
                  x1={x + 118}
                  y1="132"
                  x2={x + 118}
                  y2="184"
                  stroke={slot.isWinner ? '#0284c7' : 'var(--theme-border)'}
                  strokeWidth={slot.isWinner ? 2 : 1.2}
                />

                {/* IEO -> next IEI daisy wire */}
                {i < evalResult.slots.length - 1 && (
                  <g>
                    <line
                      x1={nextSlotX}
                      y1="46"
                      x2={nextWireEnd}
                      y2="46"
                      stroke={slot.ieo === 1 ? '#059669' : '#dc2626'}
                      strokeWidth="2.4"
                    />
                    <text
                      x={(nextSlotX + nextWireEnd) / 2}
                      y="38"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                      fill={slot.ieo === 1 ? '#047857' : '#b91c1c'}
                    >
                      {slot.ieo === 1 ? '1' : '0'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* ================================================================= */}
      {/* DAISY-CHAIN PERIPHERAL MODULES (WIRE PRIORITY & TEST REQUESTS)    */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {evalResult.slots.map((slot, idx) => (
          <div
            key={slot.id}
            className={`rounded-xl border p-4 space-y-3 text-xs ${
              slot.isWinner
                ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/40 dark:bg-emerald-950/30'
                : slot.underService
                ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/40 dark:bg-amber-950/30'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Priority Slot {idx + 1} · {slot.chipType} · Ports {slot.portRange}
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">{slot.name}</div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => swapModuleSlot(idx, -1)}
                  disabled={idx === 0}
                  title="Move earlier in IEI→IEO chain (higher priority)"
                  className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-35"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => swapModuleSlot(idx, 1)}
                  disabled={idx === evalResult.slots.length - 1}
                  title="Move later in IEI→IEO chain (lower priority)"
                  className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-35"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-[11px]">
              <span
                className={`rounded border px-2 py-0.5 font-bold ${
                  slot.iei === 1
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                IEI={slot.iei}
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-bold ${
                  slot.ieo === 1
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                }`}
              >
                IEO={slot.ieo}
              </span>
              <span className="font-sans font-bold text-slate-800 dark:text-slate-200">{slot.statusLabel}</span>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">{slot.reason}</p>

            {/* Module Actions: Enable & Assert IRQ */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateModule(slot.id, { enabled: !slot.enabled })}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-semibold ${
                  slot.enabled
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                }`}
              >
                {slot.enabled ? 'INTE / IE = 1' : 'INTE / IE = 0'}
              </button>

              <button
                type="button"
                onClick={() => updateModule(slot.id, { pending: !slot.pending })}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-semibold ${
                  slot.pending
                    ? 'border-rose-400 dark:border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                    : 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
                }`}
              >
                {slot.pending ? 'Clear IRQ (IP=1)' : 'Assert IRQ (IP=0)'}
              </button>
            </div>

            {/* Vector Wiring Fields */}
            {mode === 'im2' && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                <label className="block">
                  <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5">
                    IM 2 Vector Byte (Hex)
                  </span>
                  <input
                    type="text"
                    value={slot.im2VectorHex}
                    onChange={(e) =>
                      updateModule(slot.id, { im2VectorHex: e.target.value.toUpperCase() })
                    }
                    className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
                  />
                </label>
                <label className="block">
                  <span className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5">
                    ISR Address (Hex)
                  </span>
                  <input
                    type="text"
                    value={slot.isrAddressHex}
                    onChange={(e) =>
                      updateModule(slot.id, { isrAddressHex: e.target.value.toUpperCase() })
                    }
                    className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
                  />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ================================================================= */}
      {/* MODE-SPECIFIC VECTOR WIRING + LIVE STACK & BUS EVENT LOG          */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Mode Vector Wiring Bench */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3 text-xs">
          {mode === 'im0' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 text-sm">
                    IM 0 Hardware Buffer Wiring (74LS244 · D7–D0)
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Click bits below to wire inputs to +5V (1) or GND (0) during M1̅+IORQ̅=0.
                  </p>
                </div>
                <div className="font-mono tabular-nums font-bold text-indigo-900 dark:text-indigo-200">
                  {im0Decoded.hex} → {im0Decoded.mnemonic} ({im0Decoded.targetHex})
                </div>
              </div>

              <div className="grid grid-cols-8 gap-1.5 font-mono text-center">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((bit) => {
                  const val = (im0BufferByte >> bit) & 1;
                  return (
                    <button
                      key={bit}
                      type="button"
                      onClick={() => toggleIm0Bit(bit)}
                      className={`cursor-pointer rounded-lg border py-2 px-1 transition-colors ${
                        val === 1
                          ? 'border-indigo-300 dark:border-indigo-700/70 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                          : 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-bold'
                      }`}
                    >
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">D{bit}</div>
                      <div className="text-sm font-bold">{val}</div>
                      <div className="font-sans text-[9px] text-slate-500 dark:text-slate-400">
                        {val === 1 ? '+5V' : 'GND'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {IM0_RST_OPCODES.map((r) => (
                  <button
                    key={r.hex}
                    type="button"
                    onClick={() => setIm0BufferByte(r.opcode)}
                    className={`cursor-pointer rounded border px-2 py-1 font-mono text-[11px] font-semibold ${
                      im0BufferByte === r.opcode
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {r.mnemonic} ({r.hex})
                  </button>
                ))}
              </div>
            </>
          )}

          {mode === 'im1' && (
            <div className="space-y-2">
              <div className="font-bold text-slate-950 dark:text-slate-50 text-sm">
                IM 1 Fixed Restart Architecture (0038H)
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                When <span className="font-mono font-bold">IM 1</span> is active, the Z80 ignores all bytes on{' '}
                <span className="font-mono">D0–D7</span> during <span className="font-mono">INTA̅</span>, pushes{' '}
                <span className="font-mono">PC</span> onto the stack, and unconditionally jumps to{' '}
                <span className="font-mono font-bold">0038H</span>.
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Hardware priority along IEI→IEO still resolves bus contention if external logic uses it, or firmware at{' '}
                <span className="font-mono">0038H</span> polls the 8255/PIO status registers in software order.
              </p>
            </div>
          )}

          {mode === 'im2' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-950 dark:text-slate-50 text-sm">
                    IM 2 Interrupt Vector Table ([I : Vector])
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Z80 combines 8-bit I register with winning peripheral vector byte (D0=0).
                  </p>
                </div>

                <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">I Reg:</span>
                  <input
                    type="text"
                    value={iRegHex}
                    onChange={(e) => setIRegHex(e.target.value.toUpperCase())}
                    className="w-12 font-mono font-bold text-indigo-900 dark:text-indigo-200 focus:outline-none"
                  />
                </label>
              </div>

              <table className="w-full font-mono tabular-nums text-[11px] bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-sans">
                    <th className="py-1.5 px-2.5 text-left">Slot / Module</th>
                    <th className="py-1.5 px-2.5 text-left">Vector</th>
                    <th className="py-1.5 px-2.5 text-left">Table Addr</th>
                    <th className="py-1.5 px-2.5 text-right">ISR Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {evalResult.slots.map((s) => {
                    const cleanVec = s.im2VectorHex
                      .replace(/[^0-9A-Fa-f]/g, '')
                      .slice(0, 2)
                      .padStart(2, '0')
                      .toUpperCase();
                    const cleanIsr = s.isrAddressHex
                      .replace(/[^0-9A-Fa-f]/g, '')
                      .slice(0, 4)
                      .padStart(4, '0')
                      .toUpperCase();
                    return (
                      <tr
                        key={s.id}
                        className={s.isWinner ? 'bg-emerald-50 dark:bg-emerald-950/40 font-bold text-emerald-950 dark:text-emerald-100' : ''}
                      >
                        <td className="py-1.5 px-2.5 font-sans">{s.name}</td>
                        <td className="py-1.5 px-2.5">{cleanVec}H</td>
                        <td className="py-1.5 px-2.5">
                          {cleanI}
                          {cleanVec}H
                        </td>
                        <td className="py-1.5 px-2.5 text-right">{cleanIsr}H</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Active ISR Call Stack & Bus Sequence Log */}
        <div className="lg:col-span-6 space-y-3 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-950 dark:text-slate-50">CPU Interrupt Stack &amp; Nested ISRs</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
                Active PC: <strong>{currentPcHex}</strong>
              </span>
            </div>
            {isrStack.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">
                CPU is executing Main Program ({currentPcHex}). Trigger Step INTA̅ to push PC and enter an ISR.
              </p>
            ) : (
              <div className="space-y-1.5 font-mono tabular-nums text-[11px]">
                {[...isrStack].reverse().map((frame, i) => (
                  <div
                    key={`${frame.targetPcHex}-${i}`}
                    className={`rounded border px-2.5 py-1.5 flex items-center justify-between ${
                      i === 0
                        ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-sans">
                      {i === 0 ? 'Active ISR: ' : 'Preempted ISR: '}
                      {frame.servicingModuleName} ({frame.targetPcHex})
                    </span>
                    <span>Ret → {frame.returnPcHex}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-2">
            <div className="font-bold text-slate-950 dark:text-slate-50">Daisy-Chain &amp; Bus Event Trace</div>
            <div className="max-h-[160px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px]">
              {busLog.map((ev) => (
                <div key={ev.id} className="px-3 py-1.5">
                  <div className="font-bold text-slate-900 dark:text-slate-100">{ev.title}</div>
                  <div className="text-slate-600 dark:text-slate-400">{ev.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
