import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GitBranch,
  Layers,
  Play,
  Plus,
  RotateCcw,
  StepForward,
  Trash2,
} from 'lucide-react';
import {
  BRANCH_PATTERN_PRESETS,
  BranchPredictorType,
  buildCallingConventionTrace,
  CallingConventionAbi,
  PIPELINE_PRESETS,
  PipelineStageCode,
  simulate5StagePipeline,
  simulateBranchPredictor,
  X86_64_REGISTER_SPECS,
} from '../../utils/intelArchitectureModel';

type LabSectionFilter = 'all' | 'abi' | 'pipeline' | 'branch';

const STAGE_STYLE: Record<PipelineStageCode, string> = {
  IF: 'border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200',
  ID: 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200',
  EX: 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200',
  MEM: 'border-violet-300 dark:border-violet-700/70 bg-violet-50 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200',
  WB: 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200',
  STALL: 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300',
  FLUSH: 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 line-through',
};

const PRESERVATION_STYLE: Record<string, string> = {
  'Callee-Saved': 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300',
  'Caller-Saved': 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
  Return: 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300',
  'Stack Ptr': 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200',
};

function sanitizeInt(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(-999999, Math.min(999999, Math.trunc(parsed)));
}

export const IntelArchitectureLab: React.FC = () => {
  const [sectionFilter, setSectionFilter] = useState<LabSectionFilter>('all');

  // Section 1: x86-64 Register Set & Calling Convention State
  const [abi, setAbi] = useState<CallingConventionAbi>('sysv_amd64');
  const [argInputs, setArgInputs] = useState<[number, number, number, number]>([10, 25, 40, 15]);
  const [phaseIdx, setPhaseIdx] = useState<number>(0);

  const trace = useMemo(
    () => buildCallingConventionTrace(abi, argInputs[0], argInputs[1], argInputs[2], argInputs[3]),
    [abi, argInputs]
  );

  const activePhase = trace[phaseIdx] ?? trace[0];
  const initialRegisters = trace[0].registers;

  // Section 2: 5-Stage Instruction Pipeline State
  const [pipelinePresetId, setPipelinePresetId] = useState<string>(PIPELINE_PRESETS[0].id);
  const [forwardingEnabled, setForwardingEnabled] = useState<boolean>(true);

  const activePipelinePreset = useMemo(
    () => PIPELINE_PRESETS.find((p) => p.id === pipelinePresetId) ?? PIPELINE_PRESETS[0],
    [pipelinePresetId]
  );

  const pipelineResult = useMemo(
    () => simulate5StagePipeline(activePipelinePreset.instructions, forwardingEnabled),
    [activePipelinePreset, forwardingEnabled]
  );

  const [visibleCycle, setVisibleCycle] = useState<number>(pipelineResult.totalCycles);

  const handleSelectPipelinePreset = (nextId: string) => {
    const preset = PIPELINE_PRESETS.find((p) => p.id === nextId);
    if (!preset) return;
    setPipelinePresetId(nextId);
    const nextSim = simulate5StagePipeline(preset.instructions, forwardingEnabled);
    setVisibleCycle(nextSim.totalCycles);
  };

  const handleToggleForwarding = (nextForwarding: boolean) => {
    setForwardingEnabled(nextForwarding);
    const nextSim = simulate5StagePipeline(activePipelinePreset.instructions, nextForwarding);
    setVisibleCycle(nextSim.totalCycles);
  };

  // Section 3: Branch Predictor & 2-Bit Saturating Counter State
  const [predictor, setPredictor] = useState<BranchPredictorType>('two_bit');
  const [mispredictPenalty, setMispredictPenalty] = useState<number>(3);
  const [branchOutcomes, setBranchOutcomes] = useState<boolean[]>(
    BRANCH_PATTERN_PRESETS[0].outcomes
  );

  const branchSim = useMemo(
    () => simulateBranchPredictor(predictor, branchOutcomes, mispredictPenalty),
    [predictor, branchOutcomes, mispredictPenalty]
  );

  const twoBitStates = [
    { code: 0, short: 'SNT', bits: '00', label: 'Strongly Not-Taken', x: 65, y: 78 },
    { code: 1, short: 'WNT', bits: '01', label: 'Weakly Not-Taken', x: 205, y: 78 },
    { code: 2, short: 'WT', bits: '10', label: 'Weakly Taken', x: 345, y: 78 },
    { code: 3, short: 'ST', bits: '11', label: 'Strongly Taken', x: 485, y: 78 },
  ];

  const updateArg = (index: number, value: string) => {
    setArgInputs((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[index] = sanitizeInt(value, 0);
      return next;
    });
  };

  const showAbi = sectionFilter === 'all' || sectionFilter === 'abi';
  const showPipeline = sectionFilter === 'all' || sectionFilter === 'pipeline';
  const showBranch = sectionFilter === 'all' || sectionFilter === 'branch';

  return (
    <div className="space-y-6">
      {/* Lab Overview & Module Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              ECE 481 · Computer Architecture &amp; Calling Conventions
            </div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50 text-balance">
              Intel x86-64 Architecture, Pipelining &amp; Branch Prediction Lab
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Inspect all 16 x86-64 general-purpose registers under System V AMD64 and Microsoft x64
              calling conventions, trace RAW hazards and branch flushes across a 5-stage pipeline,
              and evaluate 1-bit vs. 2-bit saturating counter branch predictors.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0"
            role="tablist"
            aria-label="Intel Architecture Lab Sections"
          >
            {(
              [
                { id: 'all', label: 'All Modules' },
                { id: 'abi', label: 'Registers & ABI' },
                { id: 'pipeline', label: '5-Stage Pipeline' },
                { id: 'branch', label: 'Branch Predictor' },
              ] as { id: LabSectionFilter; label: string }[]
            ).map((tab) => {
              const active = sectionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionFilter(tab.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 1: x86-64 Register Set & Calling Convention Simulator */}
      {showAbi && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  1. x86-64 Register Set &amp; Calling Convention Stepper
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Compare argument register order, 16-byte stack alignment, and Caller-Saved vs.
                  Callee-Saved preservation across a full{' '}
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">CALL compute_sum</span>{' '}
                  lifecycle.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setAbi('sysv_amd64')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  abi === 'sysv_amd64'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                System V AMD64 (Linux/macOS)
              </button>
              <button
                type="button"
                onClick={() => setAbi('win_x64')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  abi === 'win_x64' ? 'bg-indigo-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                Microsoft x64 (Windows)
              </button>
            </div>
          </div>

          {/* Argument Inputs & Call Phase Controls */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Function Arguments: compute_sum(a, b, c, d)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setArgInputs([10, 25, 40, 15]);
                    setPhaseIdx(0);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Arg 1', 'Arg 2', 'Arg 3', 'Arg 4'] as const).map((lbl, idx) => {
                  const targetReg =
                    abi === 'sysv_amd64'
                      ? ['RDI', 'RSI', 'RDX', 'RCX'][idx]
                      : ['RCX', 'RDX', 'R8', 'R9'][idx];
                  return (
                    <label key={lbl} className="block space-y-1">
                      <span className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        <span>{lbl}</span>
                        <span className="font-mono text-indigo-700 dark:text-indigo-300">{targetReg}</span>
                      </span>
                      <input
                        type="number"
                        value={argInputs[idx]}
                        onChange={(e) => updateArg(idx, e.target.value)}
                        className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none tabular-nums"
                      />
                    </label>
                  );
                })}
              </div>

              {/* Phase Stepper Rail */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Phase {activePhase.phase + 1} of {trace.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={phaseIdx === 0}
                      onClick={() => setPhaseIdx((p) => Math.max(0, p - 1))}
                      className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-40 whitespace-nowrap"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={phaseIdx >= trace.length - 1}
                      onClick={() => setPhaseIdx((p) => Math.min(trace.length - 1, p + 1))}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap"
                    >
                      <span>Step Phase</span>
                      <StepForward className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {trace.map((ph) => {
                    const selected = ph.phase === phaseIdx;
                    return (
                      <button
                        key={ph.phase}
                        type="button"
                        onClick={() => setPhaseIdx(ph.phase)}
                        className={`cursor-pointer rounded-md border py-1.5 text-center font-mono text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : ph.phase < phaseIdx
                              ? 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        P{ph.phase + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Phase Execution State & Stack Frame */}
            <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-950 dark:text-slate-50">{activePhase.title}</h4>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                      activePhase.stackAligned16
                        ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {activePhase.stackAligned16
                      ? '16-Byte Aligned (RSP % 16 = 0)'
                      : '8-Byte Offset (Mid-CALL)'}
                  </span>
                </div>

                <div className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-300 overflow-x-auto">
                  {activePhase.asmLine}
                </div>

                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{activePhase.explanation}</p>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Current Stack Pointer (RSP)</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {activePhase.rspHex}
                  </span>
                </div>
              </div>

              <div className="md:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Live Call Stack Frame (Top → Bottom)
                </div>
                <div className="space-y-1.5">
                  {[...activePhase.stackFrame].reverse().map((slot) => (
                    <div
                      key={`${slot.addr}-${slot.note}`}
                      className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-slate-500 dark:text-slate-400">{slot.addr}</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[140px]">
                          {slot.val}
                        </span>
                      </div>
                      <div className="text-[10px] text-indigo-700 dark:text-indigo-300 font-medium mt-0.5">
                        {slot.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 16 GPR Register Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  <th className="py-2.5 px-3">64-bit GPR</th>
                  <th className="py-2.5 px-3">32 / 16 / 8-bit Aliases</th>
                  <th className="py-2.5 px-3">Live Value (64-bit Hex)</th>
                  <th className="py-2.5 px-3">
                    {abi === 'sysv_amd64' ? 'System V AMD64 Role' : 'Microsoft x64 Role'}
                  </th>
                  <th className="py-2.5 px-3">ABI Preservation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {X86_64_REGISTER_SPECS.map((reg) => {
                  const val = activePhase.registers[reg.name] ?? '0x0000000000000000';
                  const changedFromEntry = val !== initialRegisters[reg.name];
                  const role = abi === 'sysv_amd64' ? reg.sysVRole : reg.win64Role;
                  const preserved = abi === 'sysv_amd64' ? reg.sysVPreserved : reg.win64Preserved;

                  return (
                    <tr
                      key={reg.name}
                      className={changedFromEntry ? 'bg-indigo-50/40 dark:bg-indigo-950/30' : 'bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/60'}
                    >
                      <td className="py-2 px-3 font-mono font-bold text-slate-950 dark:text-slate-50">{reg.name}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {reg.reg32} / {reg.reg16} / {reg.reg8}
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            changedFromEntry ? 'text-indigo-700 dark:text-indigo-300 font-bold' : 'text-slate-800 dark:text-slate-200'
                          }
                        >
                          {val}
                        </span>
                        {changedFromEntry && (
                          <span className="ml-2 text-[10px] font-sans font-semibold text-indigo-700 dark:text-indigo-300">
                            UPDATED
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{role}</td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            PRESERVATION_STYLE[preserved] ?? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {preserved}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SECTION 2: 5-Stage Instruction Pipeline Visualizer */}
      {showPipeline && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Play className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  2. Five-Stage Instruction Pipeline (IF → ID → EX → MEM → WB)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Toggle register bypass forwarding to observe how ALU RAW hazards resolve vs.
                  Load-Use stalls and speculative branch flushes.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleForwarding(!forwardingEnabled)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  forwardingEnabled
                    ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                Data Forwarding (Bypass): {forwardingEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Preset & Clock Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PIPELINE_PRESETS.map((preset) => {
                const selected = preset.id === activePipelinePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPipelinePreset(preset.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {preset.title}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setVisibleCycle(1)}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
              >
                Reset to C1
              </button>
              <button
                type="button"
                disabled={visibleCycle >= pipelineResult.totalCycles}
                onClick={() =>
                  setVisibleCycle((c) => Math.min(pipelineResult.totalCycles, c + 1))
                }
                className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 whitespace-nowrap"
              >
                <span>Cycle +1</span>
                <StepForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setVisibleCycle(pipelineResult.totalCycles)}
                className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Show All ({pipelineResult.totalCycles})
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">{activePipelinePreset.summary}</p>

          {/* Pipeline KPI Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Clock Horizon', value: `C1 – C${visibleCycle} / C${pipelineResult.totalCycles}` },
              { label: 'Retired Instructions', value: String(pipelineResult.retiredInstructions) },
              { label: 'Stall Bubbles', value: String(pipelineResult.stallCycles), alert: pipelineResult.stallCycles > 0 },
              { label: 'Flushed Speculative Ops', value: String(pipelineResult.flushedInstructions), alert: pipelineResult.flushedInstructions > 0 },
              { label: 'Effective IPC', value: pipelineResult.ipc.toFixed(2) },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2.5"
              >
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{kpi.label}</div>
                <div
                  className={`font-mono text-base font-bold tabular-nums mt-0.5 ${
                    kpi.alert ? 'text-rose-700 dark:text-rose-300' : 'text-slate-950 dark:text-slate-50'
                  }`}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          {/* Pipeline Gantt Chart */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  <th className="py-2.5 px-3 text-left min-w-[220px]">x86-64 Instruction</th>
                  {Array.from({ length: pipelineResult.totalCycles }, (_, i) => i + 1).map((c) => (
                    <th
                      key={c}
                      className={`py-2.5 px-2 text-center font-mono min-w-[56px] ${
                        c === visibleCycle ? 'bg-amber-100/70 dark:bg-amber-900/40 text-amber-950 dark:text-amber-100' : ''
                      }`}
                    >
                      C{c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activePipelinePreset.instructions.map((inst, idx) => {
                  const rowStages = pipelineResult.grid[idx] ?? {};
                  return (
                    <tr key={inst.id} className="bg-white dark:bg-slate-900">
                      <td className="py-2 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        <span className="text-slate-400 dark:text-slate-500 mr-2">{inst.id}.</span>
                        <span className={inst.flushedAfterBranch ? 'text-slate-500 dark:text-slate-400' : ''}>
                          {inst.text}
                        </span>
                      </td>
                      {Array.from({ length: pipelineResult.totalCycles }, (_, i) => i + 1).map(
                        (c) => {
                          const stage = rowStages[c];
                          const revealed = c <= visibleCycle;
                          return (
                            <td key={c} className="p-1.5 text-center">
                              {stage && revealed ? (
                                <span
                                  className={`inline-block w-full rounded border py-1 font-mono text-[11px] font-bold ${STAGE_STYLE[stage]}`}
                                >
                                  {stage}
                                </span>
                              ) : stage ? (
                                <span className="inline-block w-full rounded border border-dashed border-slate-200 dark:border-slate-800 py-1 font-mono text-[10px] text-slate-300">
                                  ·
                                </span>
                              ) : null}
                            </td>
                          );
                        }
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Stage Legend */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1">Legend:</span>
            {(['IF', 'ID', 'EX', 'MEM', 'WB', 'STALL', 'FLUSH'] as PipelineStageCode[]).map((st) => (
              <span key={st} className={`rounded border px-2 py-0.5 font-mono font-semibold ${STAGE_STYLE[st]}`}>
                {st}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: Branch Predictor & 2-Bit Saturating Counter FSM */}
      {showBranch && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <GitBranch className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  3. Branch Prediction &amp; 2-Bit Saturating Counter FSM
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Step branch outcomes (Taken vs. Not-Taken) to compare Static Not-Taken, 1-Bit
                  history, and 2-Bit saturating hysteresis on loop exits and alternating branches.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
                {(
                  [
                    { id: 'static_nt', label: 'Static Not-Taken' },
                    { id: 'one_bit', label: '1-Bit Predictor' },
                    { id: 'two_bit', label: '2-Bit Saturating' },
                  ] as { id: BranchPredictorType; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPredictor(item.id)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      predictor === item.id
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Controls: Presets, Manual T/NT Push, Penalty */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Branch Outcome Stream ({branchOutcomes.length} branches)
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BRANCH_PATTERN_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setBranchOutcomes([...p.outcomes])}
                    className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBranchOutcomes((prev) => [...prev, true])}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Push Taken (T)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBranchOutcomes((prev) => [...prev, false])}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Push Not-Taken (NT)</span>
                </button>
                <button
                  type="button"
                  disabled={branchOutcomes.length === 0}
                  onClick={() => setBranchOutcomes((prev) => prev.slice(0, -1))}
                  className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-40 whitespace-nowrap"
                >
                  Undo
                </button>
                <button
                  type="button"
                  disabled={branchOutcomes.length === 0}
                  onClick={() => setBranchOutcomes([])}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-40 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2.5 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Misprediction Penalty:</span>
                <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 gap-0.5">
                  {[2, 3, 14].map((pen) => (
                    <button
                      key={pen}
                      type="button"
                      onClick={() => setMispredictPenalty(pen)}
                      className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        mispredictPenalty === pen
                          ? 'bg-slate-900 dark:bg-sky-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {pen} cyc
                    </button>
                  ))}
                </div>
              </div>

              {/* Outcome sequence chips */}
              <div className="flex flex-wrap gap-1 pt-1">
                {branchOutcomes.length === 0 ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    No branches queued. Push T or NT above to evaluate.
                  </span>
                ) : (
                  branchOutcomes.map((taken, idx) => (
                    <span
                      key={`${idx}-${taken ? 'T' : 'N'}`}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                        taken
                          ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {taken ? 'T' : 'NT'}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Interactive 2-Bit Saturating Counter SVG FSM + Metrics */}
            <div className="xl:col-span-7 space-y-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    2-Bit Saturating Counter State Machine
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {predictor === 'two_bit'
                      ? `Current State: ${twoBitStates[branchSim.finalStateCode]?.short ?? 'WT'} (${twoBitStates[branchSim.finalStateCode]?.bits ?? '10'})`
                      : predictor === 'one_bit'
                        ? `1-Bit State: ${branchSim.finalStateCode === 1 ? 'Taken (1)' : 'Not-Taken (0)'}`
                        : 'Static Rule: Always Predict Not-Taken'}
                  </span>
                </div>

                <svg
                  viewBox="0 0 550 156"
                  className="w-full h-auto max-h-[170px]"
                  role="img"
                  aria-label="2-bit saturating counter finite state machine"
                >
                  <defs>
                    <marker
                      id="arrow-taken"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                    </marker>
                    <marker
                      id="arrow-nt"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
                    </marker>
                  </defs>

                  {/* Predict Not-Taken vs Predict Taken Divider */}
                  <line
                    x1="275"
                    y1="14"
                    x2="275"
                    y2="144"
                    stroke="var(--theme-border)"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                  <text x="135" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
                    Predict Not-Taken (MSB = 0)
                  </text>
                  <text x="415" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
                    Predict Taken (MSB = 1)
                  </text>

                  {/* Taken transitions (top arcs moving right) */}
                  <path
                    d="M 105 56 Q 135 28 165 56"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-taken)"
                  />
                  <text x="135" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
                    T
                  </text>

                  <path
                    d="M 245 56 Q 275 28 305 56"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-taken)"
                  />
                  <text x="275" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
                    T
                  </text>

                  <path
                    d="M 385 56 Q 415 28 445 56"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-taken)"
                  />
                  <text x="415" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
                    T
                  </text>

                  {/* Not-Taken transitions (bottom arcs moving left) */}
                  <path
                    d="M 165 102 Q 135 130 105 102"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-nt)"
                  />
                  <text x="135" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">
                    NT
                  </text>

                  <path
                    d="M 305 102 Q 275 130 245 102"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-nt)"
                  />
                  <text x="275" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">
                    NT
                  </text>

                  <path
                    d="M 445 102 Q 415 130 385 102"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-nt)"
                  />
                  <text x="415" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">
                    NT
                  </text>

                  {/* State Nodes */}
                  {twoBitStates.map((node) => {
                    const isActive = predictor === 'two_bit' && branchSim.finalStateCode === node.code;
                    const isTakenSide = node.code >= 2;
                    return (
                      <g key={node.code}>
                        <rect
                          x={node.x - 42}
                          y={node.y - 24}
                          width={84}
                          height={48}
                          rx={8}
                          fill={
                            isActive
                              ? isTakenSide
                                ? '#059669'
                                : '#d97706'
                              : 'var(--theme-surface)'
                          }
                          stroke={
                            isActive
                              ? isTakenSide
                                ? '#047857'
                                : '#b45309'
                              : 'var(--theme-border)'
                          }
                          strokeWidth={isActive ? 2.5 : 1.5}
                        />
                        <text
                          x={node.x}
                          y={node.y - 3}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, monospace"
                          fill={isActive ? '#ffffff' : 'var(--theme-text)'}
                        >
                          {node.short} ({node.bits})
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 13}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="600"
                          fill={isActive ? 'var(--theme-emerald-bg)' : 'var(--theme-muted)'}
                        >
                          {node.code >= 2 ? 'Predict T' : 'Predict NT'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Predictor Accuracy KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Accuracy</div>
                  <div className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {branchSim.accuracyPct.toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Hits / Total</div>
                  <div className="font-mono text-base font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                    {branchSim.correctCount} / {branchOutcomes.length}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Mispredictions</div>
                  <div className="font-mono text-base font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                    {branchOutcomes.length - branchSim.correctCount}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Penalty Cycles</div>
                  <div className="font-mono text-base font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                    {branchSim.totalPenaltyCycles} cyc
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step-by-Step Prediction History Table */}
          {branchSim.history.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    <th className="py-2 px-3">Step</th>
                    <th className="py-2 px-3">State Before</th>
                    <th className="py-2 px-3">Predicted</th>
                    <th className="py-2 px-3">Actual</th>
                    <th className="py-2 px-3">Outcome</th>
                    <th className="py-2 px-3">State After</th>
                    <th className="py-2 px-3">Penalty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {branchSim.history.map((entry) => (
                    <tr key={entry.step} className="bg-white dark:bg-slate-900 hover:bg-slate-50/60 dark:hover:bg-slate-800/50">
                      <td className="py-2 px-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                        #{entry.step}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300">{entry.stateBefore}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {entry.predictedTaken ? 'Taken (T)' : 'Not-Taken (NT)'}
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                        <span className="inline-flex items-center gap-1">
                          <ArrowRight className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                          {entry.actualTaken ? 'Taken (T)' : 'Not-Taken (NT)'}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${
                            entry.correct
                              ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                              : 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                          }`}
                        >
                          {entry.correct ? 'HIT' : 'MISS'}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300">{entry.stateAfter}</td>
                      <td className="py-2 px-3 font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {entry.penaltyCycles > 0 ? `+${entry.penaltyCycles} cyc` : '0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
