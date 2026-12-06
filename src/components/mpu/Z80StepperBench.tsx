import React, { useMemo, useState } from 'react';
import { FastForward, Play, RotateCcw, StepForward } from 'lucide-react';
import {
  assembleZ80Source,
  createInitialZ80State,
  fmtHex,
  parseZ80Number,
  stepZ80Program,
  Z80_STEPPER_PRESETS,
  Z80InstructionItem,
  Z80MachineState,
} from '../../utils/z80Engine';
import { MachineCycleTStateViewer } from './MachineCycleTStateViewer';

export interface Z80PortActivityEvent {
  op: 'IN' | 'OUT';
  port: number;
  value: number;
}

interface StackOpRecord {
  op: 'PUSH' | 'POP' | 'CALL' | 'RET' | 'RST' | 'LD_SP';
  addrs: number[];
  badge: string;
}

interface Z80StepperBenchProps {
  initialPresetId?: string;
  showRegistersSidePanel?: boolean;
  showMachineCycleViewer?: boolean;
  externalPortsIn?: Record<number, number>;
  onPortActivity?: (events: Z80PortActivityEvent[]) => void;
}

export const Z80StepperBench: React.FC<Z80StepperBenchProps> = ({
  initialPresetId = 'exam_q1d_stack',
  showRegistersSidePanel = true,
  showMachineCycleViewer = true,
  externalPortsIn,
  onPortActivity,
}) => {
  const initialPreset =
    Z80_STEPPER_PRESETS.find((p) => p.id === initialPresetId) ?? Z80_STEPPER_PRESETS[0];

  const [presetId, setPresetId] = useState<string>(initialPreset.id);
  const [sourceCode, setSourceCode] = useState<string>(initialPreset.source);
  const [clockHz, setClockHz] = useState<number>(initialPreset.clockHz);
  const [port1InputHex, setPort1InputHex] = useState<string>(
    fmtHex(initialPreset.initialPortsIn[0x01] ?? 0x55, 2)
  );
  const [mem4000Hex, setMem4000Hex] = useState<string>(
    fmtHex(initialPreset.initialMemory[0x4000] ?? 0x55, 2)
  );
  const [machine, setMachine] = useState<Z80MachineState>(() =>
    createInitialZ80State(initialPreset)
  );
  const [stackBaseSp, setStackBaseSp] = useState<number | null>(null);
  const [lastStackOp, setLastStackOp] = useState<StackOpRecord | null>(null);
  const [stackByteLabels, setStackByteLabels] = useState<Record<number, string>>({});
  const [selectedInstrIdx, setSelectedInstrIdx] = useState<number | null>(null);

  const activePreset =
    Z80_STEPPER_PRESETS.find((p) => p.id === presetId) ?? Z80_STEPPER_PRESETS[0];

  const assembled = useMemo(() => assembleZ80Source(sourceCode), [sourceCode]);

  const loadPreset = (id: string) => {
    const p = Z80_STEPPER_PRESETS.find((item) => item.id === id) ?? Z80_STEPPER_PRESETS[0];
    setPresetId(p.id);
    setSourceCode(p.source);
    setClockHz(p.clockHz);
    setPort1InputHex(fmtHex(p.initialPortsIn[0x01] ?? 0x55, 2));
    setMem4000Hex(fmtHex(p.initialMemory[0x4000] ?? 0x55, 2));
    setMachine(createInitialZ80State(p));
    setStackBaseSp(null);
    setLastStackOp(null);
    setStackByteLabels({});
    setSelectedInstrIdx(null);
  };

  const resetMachine = () => {
    const p1 = (parseZ80Number(port1InputHex) ?? 0x55) & 0xff;
    const m4000 = (parseZ80Number(mem4000Hex) ?? 0x55) & 0xff;
    const base = createInitialZ80State(activePreset);
    base.portsIn[0x01] = p1;
    if (activePreset.id === 'exam_q2_poll_delay') {
      base.ram[0x4000] = m4000;
    }
    setMachine(base);
    setStackBaseSp(null);
    setLastStackOp(null);
    setStackByteLabels({});
    setSelectedInstrIdx(null);
  };

  const applyLiveInputs = (state: Z80MachineState): Z80MachineState => {
    const p1 = (parseZ80Number(port1InputHex) ?? 0x55) & 0xff;
    return {
      ...state,
      portsIn: {
        ...state.portsIn,
        0x01: p1,
        ...(externalPortsIn ?? {}),
      },
    };
  };

  const extractPortEvent = (note?: string): Z80PortActivityEvent | null => {
    if (!note) return null;
    const outMatch = note.match(/^OUT \(([0-9A-F]+)H\) ← ([0-9A-F]+)H$/i);
    if (outMatch) {
      return {
        op: 'OUT',
        port: parseInt(outMatch[1], 16) & 0xff,
        value: parseInt(outMatch[2], 16) & 0xff,
      };
    }
    const inMatch = note.match(/^IN Port ([0-9A-F]+)H → [^=]+=([0-9A-F]+)H$/i);
    if (inMatch) {
      return {
        op: 'IN',
        port: parseInt(inMatch[1], 16) & 0xff,
        value: parseInt(inMatch[2], 16) & 0xff,
      };
    }
    return null;
  };

  const deriveStackTransition = (
    prevState: Z80MachineState,
    nextState: Z80MachineState,
    inst: Z80InstructionItem | undefined,
    curBase: number | null,
    curLabels: Record<number, string>
  ): { nextBase: number | null; op: StackOpRecord | null; nextLabels: Record<number, string> } => {
    if (!inst) return { nextBase: curBase, op: null, nextLabels: curLabels };
    const m = inst.mnemonic.toUpperCase();
    const a0 = (inst.args[0] ?? '').toUpperCase();
    const updatedLabels = { ...curLabels };

    if (m === 'LD' && a0 === 'SP') {
      return {
        nextBase: nextState.sp,
        op: { op: 'LD_SP', addrs: [nextState.sp], badge: `LD SP, ${fmtHex(nextState.sp, 4)}` },
        nextLabels: {},
      };
    }

    if (m === 'PUSH' && nextState.sp === ((prevState.sp - 2) & 0xffff)) {
      const lo = nextState.sp;
      const hi = (nextState.sp + 1) & 0xffff;
      updatedLabels[lo] = `${a0} Lo`;
      updatedLabels[hi] = `${a0} Hi`;
      return {
        nextBase: curBase ?? prevState.sp,
        op: { op: 'PUSH', addrs: [lo, hi], badge: `PUSH ${a0}` },
        nextLabels: updatedLabels,
      };
    }

    if (m === 'CALL' && nextState.sp === ((prevState.sp - 2) & 0xffff)) {
      const lo = nextState.sp;
      const hi = (nextState.sp + 1) & 0xffff;
      updatedLabels[lo] = 'Ret Lo';
      updatedLabels[hi] = 'Ret Hi';
      return {
        nextBase: curBase ?? prevState.sp,
        op: {
          op: 'CALL',
          addrs: [lo, hi],
          badge: `CALL ${(inst.args[inst.args.length - 1] ?? '').toUpperCase()}`,
        },
        nextLabels: updatedLabels,
      };
    }

    if (m === 'RST' && nextState.sp === ((prevState.sp - 2) & 0xffff)) {
      const lo = nextState.sp;
      const hi = (nextState.sp + 1) & 0xffff;
      updatedLabels[lo] = 'RST Ret Lo';
      updatedLabels[hi] = 'RST Ret Hi';
      return {
        nextBase: curBase ?? prevState.sp,
        op: { op: 'RST', addrs: [lo, hi], badge: `RST ${a0}` },
        nextLabels: updatedLabels,
      };
    }

    if (m === 'POP' && nextState.sp === ((prevState.sp + 2) & 0xffff)) {
      const lo = prevState.sp;
      const hi = (prevState.sp + 1) & 0xffff;
      return {
        nextBase: curBase,
        op: { op: 'POP', addrs: [lo, hi], badge: `POP ${a0}` },
        nextLabels: updatedLabels,
      };
    }

    if (m === 'RET' && nextState.sp === ((prevState.sp + 2) & 0xffff)) {
      const lo = prevState.sp;
      const hi = (prevState.sp + 1) & 0xffff;
      return {
        nextBase: curBase,
        op: { op: 'RET', addrs: [lo, hi], badge: 'RET' },
        nextLabels: updatedLabels,
      };
    }

    return { nextBase: curBase, op: null, nextLabels: curLabels };
  };

  const handleStep = () => {
    const instIdx = assembled.addrToIndex[machine.pc];
    const inst = instIdx !== undefined ? assembled.instructions[instIdx] : undefined;
    const next = stepZ80Program(applyLiveInputs(machine), assembled);
    setMachine(next);
    setSelectedInstrIdx(null);

    if (next.stepCount > machine.stepCount) {
      const tr = deriveStackTransition(machine, next, inst, stackBaseSp, stackByteLabels);
      if (tr.nextBase !== stackBaseSp) setStackBaseSp(tr.nextBase);
      if (tr.op) setLastStackOp(tr.op);
      setStackByteLabels(tr.nextLabels);

      if (onPortActivity) {
        const ev = extractPortEvent(next.trace[0]?.note);
        if (ev) onPortActivity([ev]);
      }
    }
  };

  const handleRun = () => {
    let cur = applyLiveInputs(machine);
    let curBase = stackBaseSp;
    let curOp = lastStackOp;
    let curLabels = stackByteLabels;
    const events: Z80PortActivityEvent[] = [];

    for (let i = 0; i < 64; i++) {
      if (cur.halted) break;
      const prevStep = cur.stepCount;
      const instIdx = assembled.addrToIndex[cur.pc];
      const inst = instIdx !== undefined ? assembled.instructions[instIdx] : undefined;
      const next = stepZ80Program(cur, assembled);

      if (next.stepCount > prevStep) {
        const tr = deriveStackTransition(cur, next, inst, curBase, curLabels);
        curBase = tr.nextBase;
        if (tr.op) curOp = tr.op;
        curLabels = tr.nextLabels;

        const ev = extractPortEvent(next.trace[0]?.note);
        if (ev) events.push(ev);
      }
      cur = next;
    }

    setMachine(cur);
    setStackBaseSp(curBase);
    setLastStackOp(curOp);
    setStackByteLabels(curLabels);
    setSelectedInstrIdx(null);
    if (onPortActivity && events.length > 0) {
      onPortActivity(events);
    }
  };

  const execMs = (machine.tStates / Math.max(1, clockHz)) * 1000;
  const currentInstrIdx = assembled.addrToIndex[machine.pc];
  const resolvedTimingIdx =
    selectedInstrIdx !== null && assembled.instructions[selectedInstrIdx]
      ? selectedInstrIdx
      : currentInstrIdx !== undefined
      ? currentInstrIdx
      : assembled.instructions.length > 0
      ? assembled.instructions.length - 1
      : -1;
  const selectedTimingInstr =
    resolvedTimingIdx >= 0 ? assembled.instructions[resolvedTimingIdx] ?? null : null;
  const isFollowingPc = selectedInstrIdx === null;
  const port2Val = machine.portsOut[0x02] ?? 0;

  const flagsByte =
    (machine.flags.s ? 0x80 : 0) |
    (machine.flags.z ? 0x40 : 0) |
    (machine.flags.h ? 0x10 : 0) |
    (machine.flags.pv ? 0x04 : 0) |
    (machine.flags.n ? 0x02 : 0) |
    (machine.flags.c ? 0x01 : 0);

  const registersList = [
    {
      name: 'AF',
      group: 'main' as const,
      hex: fmtHex((machine.a << 8) | flagsByte, 4),
      sub: `A:${fmtHex(machine.a)} · F:${fmtHex(flagsByte)}`,
      changed: machine.lastChangedRegs.some((r) => r === 'A' || r === 'F' || r === 'AF'),
    },
    {
      name: 'BC',
      group: 'main' as const,
      hex: fmtHex((machine.b << 8) | machine.c, 4),
      sub: `B:${fmtHex(machine.b)} · C:${fmtHex(machine.c)}`,
      changed: machine.lastChangedRegs.some((r) => r === 'B' || r === 'C' || r === 'BC'),
    },
    {
      name: 'DE',
      group: 'main' as const,
      hex: fmtHex((machine.d << 8) | machine.e, 4),
      sub: `D:${fmtHex(machine.d)} · E:${fmtHex(machine.e)}`,
      changed: machine.lastChangedRegs.some((r) => r === 'D' || r === 'E' || r === 'DE'),
    },
    {
      name: 'HL',
      group: 'main' as const,
      hex: fmtHex((machine.h << 8) | machine.l, 4),
      sub: `H:${fmtHex(machine.h)} · L:${fmtHex(machine.l)}`,
      changed: machine.lastChangedRegs.some((r) => r === 'H' || r === 'L' || r === 'HL'),
    },
    {
      name: 'IX',
      group: 'pointer' as const,
      hex: fmtHex(machine.ix, 4),
      sub: 'Index Register X',
      changed: machine.lastChangedRegs.includes('IX'),
    },
    {
      name: 'IY',
      group: 'pointer' as const,
      hex: fmtHex(machine.iy, 4),
      sub: 'Index Register Y',
      changed: machine.lastChangedRegs.includes('IY'),
    },
    {
      name: 'PC',
      group: 'pointer' as const,
      hex: fmtHex(machine.pc, 4),
      sub: 'Program Counter',
      changed: machine.stepCount > 0 && !machine.halted,
    },
    {
      name: 'SP',
      group: 'pointer' as const,
      hex: fmtHex(machine.sp, 4),
      sub: 'Stack Pointer',
      changed: machine.lastChangedRegs.includes('SP'),
    },
  ];

  // Build watch addresses for non-stack RAM inspection
  const watchList = useMemo(() => {
    const set = new Set<number>(activePreset.watchAddresses);
    for (let offset = 0; offset < 6; offset++) {
      const addr = (machine.sp + offset) & 0xffff;
      if (addr in machine.ram) set.add(addr);
    }
    return Array.from(set).sort((a, b) => a - b).slice(0, 12);
  }, [activePreset.watchAddresses, machine.sp, machine.ram]);

  // Build vertical Stack Memory window centered on active SP and PUSH/POP/CALL/RET addresses
  const stackWindowRows = useMemo(() => {
    const sp = machine.sp & 0xffff;
    const opAddrs = lastStackOp?.addrs ?? [];
    const lowCandidate = Math.min(sp - 2, ...(opAddrs.length ? opAddrs : [sp]));
    const minAddr = Math.max(0, lowCandidate);

    const baseTarget =
      stackBaseSp !== null && stackBaseSp >= sp && stackBaseSp - sp <= 12
        ? stackBaseSp
        : sp + 6;
    const highCandidate = Math.max(baseTarget, sp + 4, ...(opAddrs.length ? opAddrs : [sp]));
    const maxAddr = Math.min(0xffff, highCandidate);

    const count = Math.min(14, Math.max(8, maxAddr - minAddr + 1));
    const start = Math.max(0, Math.min(minAddr, maxAddr - count + 1));

    const rows: {
      addr: number;
      val: number;
      isSp: boolean;
      isBase: boolean;
      inActiveFrame: boolean;
      highlightOp: StackOpRecord['op'] | null;
      badge: string | null;
      frameLabel: string | null;
    }[] = [];

    for (let a = start; a < start + count && a <= 0xffff; a++) {
      const isOpAddr = opAddrs.includes(a);
      const isActiveFrame =
        stackBaseSp !== null ? a >= sp && a < stackBaseSp : a >= sp && a in stackByteLabels;
      rows.push({
        addr: a,
        val: machine.ram[a] ?? 0,
        isSp: a === sp,
        isBase: stackBaseSp !== null && a === stackBaseSp,
        inActiveFrame: isActiveFrame,
        highlightOp: isOpAddr && lastStackOp ? lastStackOp.op : null,
        badge: isOpAddr && lastStackOp ? lastStackOp.badge : null,
        frameLabel: stackByteLabels[a] ?? null,
      });
    }
    return rows;
  }, [machine.sp, machine.ram, stackBaseSp, lastStackOp, stackByteLabels]);

  const stackDepthBytes =
    stackBaseSp !== null && stackBaseSp >= machine.sp ? stackBaseSp - machine.sp : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            Live Z80 Assembly, Register, Flag &amp; Stack Stepper
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Load ECE 382 or ECE 481 CAT II / Exam programs, toggle Port 1 inputs, and step through SP, HL, BC, flags, and RAM byte-by-byte.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5">
            <span className="text-slate-600 dark:text-slate-400 font-medium">Clock</span>
            <select
              value={clockHz}
              onChange={(e) => setClockHz(Number(e.target.value))}
              className="bg-transparent font-mono font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              <option value={1_000_000}>1 MHz (Exam Q2)</option>
              <option value={4_000_000}>4 MHz (Z80A)</option>
            </select>
          </label>

          <button
            type="button"
            onClick={resetMachine}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleStep}
            disabled={machine.halted}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-45 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Step (1 Instr)</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={machine.halted}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-45 whitespace-nowrap"
          >
            {machine.halted ? <Play className="w-3.5 h-3.5" /> : <FastForward className="w-3.5 h-3.5" />}
            <span>Run Batch</span>
          </button>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {Z80_STEPPER_PRESETS.map((p) => {
          const active = presetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p.id)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                active
                  ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/70 dark:bg-indigo-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 hover:bg-slate-100/70 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className="text-[10px] font-semibold text-indigo-800 dark:text-indigo-300">{p.courseTag}</div>
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50 mt-0.5 line-clamp-2">{p.title}</div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
        {activePreset.description}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left: Assembly Source & PC Line Marker */}
        <div
          className={
            showRegistersSidePanel
              ? 'md:col-span-7 lg:col-span-4 order-1 space-y-3'
              : 'md:col-span-12 xl:col-span-5 space-y-3'
          }
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-slate-100">Z80 Assembly Editor</span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {assembled.instructions.length} instructions · {machine.halted ? 'HALTED' : 'READY'}
            </span>
          </div>

          <textarea
            value={sourceCode}
            onChange={(e) => {
              setSourceCode(e.target.value);
            }}
            rows={13}
            spellCheck={false}
            aria-label="Z80 assembly program editor"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-indigo-500 focus:outline-none"
          />

          {/* Assembled PC Address Table (click any instruction to view Machine Cycle T-States) */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 max-h-[190px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono tabular-nums">
            {assembled.instructions.map((ins, idx) => {
              const isCur = idx === currentInstrIdx && !machine.halted;
              const isSelected = idx === resolvedTimingIdx;
              return (
                <button
                  key={`${ins.lineNo}-${ins.address}`}
                  type="button"
                  onClick={() => setSelectedInstrIdx(idx)}
                  className={`w-full cursor-pointer flex items-center justify-between px-3 py-1.5 text-left transition-colors ${
                    isCur
                      ? 'bg-indigo-100/90 dark:bg-indigo-900/50 text-indigo-950 dark:text-indigo-100 font-bold'
                      : isSelected
                      ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-950 dark:text-sky-100 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">{fmtHex(ins.address, 4)}</span>
                    <span className="truncate">{ins.raw}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {isCur && (
                      <span className="text-[9px] font-sans font-bold uppercase text-indigo-800 dark:text-indigo-300">
                        PC
                      </span>
                    )}
                    {!isCur && isSelected && (
                      <span className="text-[9px] font-sans font-bold uppercase text-sky-800 dark:text-sky-300">
                        T-VIEW
                      </span>
                    )}
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{ins.tStates}T</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Flags, I/O Ports, RAM/Stack Watch, Trace */}
        <div
          className={
            showRegistersSidePanel
              ? 'md:col-span-12 lg:col-span-5 order-3 lg:order-2 space-y-4'
              : 'md:col-span-12 xl:col-span-7 space-y-4'
          }
        >
          {!showRegistersSidePanel && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {registersList.map((reg) => (
                <div
                  key={reg.name}
                  className={`rounded-lg border px-3 py-2 font-mono tabular-nums transition-colors ${
                    reg.changed
                      ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/80 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45'
                  }`}
                >
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">{reg.name}</div>
                  <div className="text-sm font-bold text-slate-950 dark:text-slate-50">{reg.hex}</div>
                </div>
              ))}
            </div>
          )}

          {/* Flags & Cycle Telemetry */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums">
              <span className="font-sans font-semibold text-slate-600 dark:text-slate-400 mr-0.5">Flags:</span>
              {(['s', 'z', 'h', 'pv', 'n', 'c'] as const).map((fl) => {
                const on = machine.flags[fl];
                return (
                  <span
                    key={fl}
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${
                      on
                        ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {fl.toUpperCase()}:{on ? '1' : '0'}
                  </span>
                );
              })}
            </div>

            <div className="font-mono tabular-nums text-[11px] text-slate-700 dark:text-slate-300">
              Steps: <strong>{machine.stepCount}</strong> · Σ T-States:{' '}
              <strong>{machine.tStates}T</strong> ({execMs.toFixed(3)} ms)
            </div>
          </div>

          {/* Interactive I/O Ports (Port 1 In & Port 2 Out + 4000H Ref) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <label className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5 block">
              <span className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Input Port 1 (IN A, 01H)
              </span>
              <input
                type="text"
                value={port1InputHex}
                onChange={(e) => setPort1InputHex(e.target.value.toUpperCase())}
                className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
              />
            </label>

            <label className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5 block">
              <span className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                RAM (4000H) Compare Ref
              </span>
              <input
                type="text"
                value={mem4000Hex}
                onChange={(e) => setMem4000Hex(e.target.value.toUpperCase())}
                className="w-full rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 font-mono text-xs"
              />
            </label>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2.5">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Output Port 2 (OUT 02H, A)
              </div>
              <div className="flex items-center justify-between font-mono tabular-nums">
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">{fmtHex(port2Val)}</span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                  {port2Val.toString(2).padStart(8, '0')}₂
                </span>
              </div>
            </div>
          </div>

          {/* Stack Memory Visualizer (SP Pointer & PUSH/POP/CALL/RET Tracker) */}
          <section
            aria-label="Stack Memory"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-950 dark:text-slate-50">Stack Memory</span>
                {lastStackOp && (
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      lastStackOp.op === 'PUSH' ||
                      lastStackOp.op === 'CALL' ||
                      lastStackOp.op === 'RST'
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : lastStackOp.op === 'POP' || lastStackOp.op === 'RET'
                        ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                        : 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                    }`}
                  >
                    {lastStackOp.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 font-mono tabular-nums text-[11px] text-slate-700 dark:text-slate-300">
                <span>
                  SP=<strong>{fmtHex(machine.sp, 4)}</strong>
                </span>
                {stackBaseSp !== null && (
                  <span>
                    Base=<strong>{fmtHex(stackBaseSp, 4)}</strong>
                  </span>
                )}
                <span className="text-slate-500 dark:text-slate-400">
                  Depth: <strong>{stackDepthBytes}B</strong> ({Math.floor(stackDepthBytes / 2)}w)
                </span>
              </div>
            </div>

            <div className="max-h-[230px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-[11px] font-mono tabular-nums">
              {stackWindowRows.map((row) => {
                const isPushCall =
                  row.highlightOp === 'PUSH' ||
                  row.highlightOp === 'CALL' ||
                  row.highlightOp === 'RST';
                const isPopRet = row.highlightOp === 'POP' || row.highlightOp === 'RET';
                const isLdSp = row.highlightOp === 'LD_SP';

                return (
                  <div
                    key={row.addr}
                    className={`px-3 py-1.5 flex items-center justify-between gap-2 transition-colors ${
                      isPushCall
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold'
                        : isPopRet
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 font-semibold'
                        : isLdSp || row.isSp
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/45 text-indigo-950 dark:text-indigo-100 font-semibold'
                        : row.inActiveFrame
                        ? 'bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-12 shrink-0 text-slate-800 dark:text-slate-200 font-bold">
                        {fmtHex(row.addr, 4)}
                      </span>
                      {row.isSp && (
                        <span className="rounded border border-indigo-400 dark:border-indigo-600 bg-indigo-600 px-1.5 py-0 text-[9px] font-bold text-white shrink-0">
                          SP →
                        </span>
                      )}
                      {row.isBase && (
                        <span className="rounded border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-700 px-1.5 py-0 text-[9px] font-bold text-slate-800 dark:text-slate-200 shrink-0">
                          BASE
                        </span>
                      )}
                      {row.frameLabel && (
                        <span className="font-sans text-[10px] text-slate-600 dark:text-slate-400 truncate">
                          {row.frameLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {row.badge ? (
                        <span
                          className={`font-sans text-[10px] font-bold ${
                            isPushCall
                              ? 'text-emerald-800 dark:text-emerald-300'
                              : isPopRet
                              ? 'text-amber-800 dark:text-amber-300'
                              : 'text-indigo-800 dark:text-indigo-300'
                          }`}
                        >
                          {isPopRet ? `${row.badge} (Popped)` : row.badge}
                        </span>
                      ) : (
                        <span className="font-sans text-[10px] text-slate-400 dark:text-slate-500">
                          {row.inActiveFrame ? 'In Stack' : '—'}
                        </span>
                      )}
                      <span className="w-9 text-right font-bold text-slate-950 dark:text-slate-50">
                        {fmtHex(row.val)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Watched RAM Grid */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-slate-100">Watched Memory Bytes</span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {watchList.length} addresses
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono tabular-nums text-[11px]">
              {watchList.map((addr) => {
                const val = machine.ram[addr] ?? 0;
                const isSp = addr === machine.sp;
                const touched = machine.lastChangedMem.includes(addr);
                return (
                  <div
                    key={addr}
                    className={`rounded border px-2 py-1 flex items-center justify-between ${
                      touched
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold'
                        : isSp
                        ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {fmtHex(addr, 4)}{isSp ? '*' : ''}
                    </span>
                    <span className="font-semibold">{fmtHex(val)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Execution Trace */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-3 space-y-1.5">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Execution Trace</div>
            {machine.trace.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click Step or Run Batch to inspect register, stack, and port transitions.
              </p>
            ) : (
              <div className="max-h-[150px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono tabular-nums">
                {machine.trace.map((tr) => (
                  <div key={tr.step} className="px-2.5 py-1.5 flex flex-wrap justify-between gap-2">
                    <span className="text-slate-900 dark:text-slate-100">
                      #{tr.step} [{fmtHex(tr.pc, 4)}] <strong>{tr.instruction}</strong>
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">{tr.note}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side-Panel: Live Z80 Registers (AF, BC, DE, HL, IX, IY, PC, SP) */}
        {showRegistersSidePanel && (
          <aside
            aria-label="Registers"
            className="md:col-span-5 lg:col-span-3 order-2 lg:order-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-950 dark:text-slate-50">Registers</h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Live 16-bit hex state</p>
              </div>
              <span className="font-mono tabular-nums text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                Step #{machine.stepCount}
              </span>
            </div>

            <div className="p-2.5 space-y-3">
              {/* Main 16-bit Register Pairs */}
              <div className="space-y-1.5">
                <div className="px-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Main Pairs
                </div>
                {registersList
                  .filter((r) => r.group === 'main')
                  .map((reg) => (
                    <div
                      key={reg.name}
                      className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                        reg.changed
                          ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-950 dark:text-slate-50">
                            {reg.name}
                          </span>
                          {reg.changed && (
                            <span className="text-[9px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                              Δ
                            </span>
                          )}
                        </div>
                        <div className="font-mono tabular-nums text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {reg.sub}
                        </div>
                      </div>
                      <div className="font-mono tabular-nums text-sm font-bold text-slate-950 dark:text-slate-50 shrink-0">
                        {reg.hex}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Index & Pointer Registers */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="px-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Index &amp; Pointers
                </div>
                {registersList
                  .filter((r) => r.group === 'pointer')
                  .map((reg) => (
                    <div
                      key={reg.name}
                      className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                        reg.changed
                          ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-950 dark:text-slate-50">
                            {reg.name}
                          </span>
                          {reg.changed && (
                            <span className="text-[9px] font-bold uppercase text-indigo-800 dark:text-indigo-300">
                              Δ
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{reg.sub}</div>
                      </div>
                      <div className="font-mono tabular-nums text-sm font-bold text-slate-950 dark:text-slate-50 shrink-0">
                        {reg.hex}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Status Flag Register Byte Summary */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 text-[10px] font-mono tabular-nums flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="font-sans font-semibold text-slate-600 dark:text-slate-400">F Bits</span>
                <span>{flagsByte.toString(2).padStart(8, '0')}₂</span>
              </div>
            </div>
          </aside>
        )}
      </div>

      {showMachineCycleViewer && (
        <MachineCycleTStateViewer
          instruction={selectedTimingInstr}
          isFollowingPc={isFollowingPc}
          onFollowPc={() => setSelectedInstrIdx(null)}
          clockHz={clockHz}
          halted={machine.halted}
          stepCount={machine.stepCount}
        />
      )}
    </div>
  );
};
