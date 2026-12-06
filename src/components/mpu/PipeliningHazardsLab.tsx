import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
  Trash2,
} from 'lucide-react';
import {
  BranchResolutionStage,
  createNopInstruction,
  HAZARD_SCENARIOS,
  HazardInstruction,
  HazardMitigationMode,
  HazardStageCode,
  simulatePipelineHazards,
} from '../../utils/pipeliningHazardsModel';

const STAGE_CELL_STYLE: Record<HazardStageCode, string> = {
  IF: 'border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200',
  ID: 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200',
  EX: 'border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200',
  MEM: 'border-violet-300 dark:border-violet-700/70 bg-violet-50 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200',
  WB: 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200',
  STALL: 'border-orange-300 bg-orange-50 text-orange-900',
  FLUSH: 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 line-through',
  NOP: 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-dashed',
};

const STAGE_LABELS: {
  key: 'IF' | 'ID' | 'EX' | 'MEM' | 'WB';
  title: string;
  desc: string;
}[] = [
  { key: 'IF', title: 'IF · Fetch', desc: 'Read instruction at PC' },
  { key: 'ID', title: 'ID · Decode', desc: 'Decode & read registers' },
  { key: 'EX', title: 'EX · Execute', desc: 'ALU / effective address' },
  { key: 'MEM', title: 'MEM · Memory', desc: 'Data cache read / write' },
  { key: 'WB', title: 'WB · Write-Back', desc: 'Commit result to register' },
];

export const PipeliningHazardsLab: React.FC = () => {
  const [scenarioId, setScenarioId] = useState<string>(HAZARD_SCENARIOS[0].id);
  const activeScenario = useMemo(
    () => HAZARD_SCENARIOS.find((s) => s.id === scenarioId) ?? HAZARD_SCENARIOS[0],
    [scenarioId]
  );

  const [program, setProgram] = useState<HazardInstruction[]>(() =>
    activeScenario.instructions.map((inst) => ({ ...inst }))
  );
  const [mitigationMode, setMitigationMode] = useState<HazardMitigationMode>('manual_nop');
  const [branchResolveStage, setBranchResolveStage] =
    useState<BranchResolutionStage>('EX');
  const [activeCycle, setActiveCycle] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const nopCounterRef = useRef<number>(1);

  const sim = useMemo(
    () =>
      simulatePipelineHazards(
        program,
        activeScenario.initialRegs,
        mitigationMode,
        branchResolveStage
      ),
    [program, activeScenario.initialRegs, mitigationMode, branchResolveStage]
  );

  // Keep stepped cycle strictly within simulation bounds
  const clampedCycle = Math.max(1, Math.min(activeCycle, Math.max(1, sim.totalCycles)));
  const currentSnapshot = sim.snapshots[clampedCycle - 1] ?? sim.snapshots[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveCycle((prev) => {
        if (prev >= sim.totalCycles) {
          setIsPlaying(false);
          return sim.totalCycles;
        }
        return prev + 1;
      });
    }, 750);
    return () => window.clearInterval(timer);
  }, [isPlaying, sim.totalCycles]);

  const handleSelectScenario = (nextId: string) => {
    const preset = HAZARD_SCENARIOS.find((s) => s.id === nextId);
    if (!preset) return;
    setIsPlaying(false);
    setScenarioId(nextId);
    setProgram(preset.instructions.map((inst) => ({ ...inst })));
    setActiveCycle(1);
  };

  const handleInjectNopAfter = (index: number) => {
    setIsPlaying(false);
    const nop = createNopInstruction(nopCounterRef.current++);
    setProgram((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, nop);
      return next;
    });
  };

  const handleRemoveNop = (uid: string) => {
    setIsPlaying(false);
    setProgram((prev) => prev.filter((inst) => inst.uid !== uid));
  };

  const handleClearAllNops = () => {
    setIsPlaying(false);
    setProgram((prev) => prev.filter((inst) => !inst.isNop));
    setActiveCycle(1);
  };

  const handleResetScenario = () => {
    setIsPlaying(false);
    setProgram(activeScenario.instructions.map((inst) => ({ ...inst })));
    setActiveCycle(1);
  };

  const injectedNopCount = program.filter((p) => p.isNop).length;

  const displayedRegKeys = useMemo(() => {
    const keys = new Set<string>();
    program.forEach((inst) => {
      if (inst.destReg) keys.add(inst.destReg);
      inst.srcRegs.forEach((r) => keys.add(r));
    });
    return Array.from(keys);
  }, [program]);

  const hasCorruption = useMemo(() => {
    return displayedRegKeys.some(
      (reg) => sim.finalPipelineRegs[reg] !== sim.finalArchitecturalRegs[reg]
    );
  }, [displayedRegKeys, sim.finalPipelineRegs, sim.finalArchitecturalRegs]);

  return (
    <div className="space-y-6">
      {/* Header & Scenario Picker */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              <span>ECE 481</span>
              <span aria-hidden="true">·</span>
              <span>Pipeline Hazard Simulator</span>
              <span aria-hidden="true">·</span>
              <span>{activeScenario.category}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50 text-balance">
              Pipelining Hazards Lab: Data Conflicts, Control Flushes &amp; Manual NOP Injection
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Step cycle-by-cycle through a 5-stage pipeline, observe RAW data corruption and
              taken-branch control flushes, and manually inject{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">NOP</span> bubbles or enable
              forwarding to resolve conflicts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClearAllNops}
              disabled={injectedNopCount === 0}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear NOPs ({injectedNopCount})</span>
            </button>
            <button
              type="button"
              onClick={handleResetScenario}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Scenario</span>
            </button>
          </div>
        </div>

        {/* Scenario Selector Tabs */}
        <div
          role="tablist"
          aria-label="Pipeline Hazard Scenarios"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
        >
          {HAZARD_SCENARIOS.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectScenario(sc.id)}
                className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/35 text-slate-950 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="text-xs font-bold text-slate-950 dark:text-slate-50 truncate">{sc.title}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{sc.category}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-4 py-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
          <p>{activeScenario.summary}</p>
          <p className="font-semibold text-slate-900 dark:text-slate-100">Lab Goal: {activeScenario.goalHint}</p>
        </div>
      </section>

      {/* Hardware Configuration & Cycle Stepper Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          {/* Hardware Mode Controls */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Hazard Mitigation Hardware
              </div>
              <div
                role="group"
                aria-label="Mitigation mode"
                className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1"
              >
                {(
                  [
                    { id: 'manual_nop', label: 'Manual NOP (No Interlock)' },
                    { id: 'interlock_stall', label: 'HW Interlock (Stall)' },
                    { id: 'forwarding', label: 'EX/MEM Forwarding' },
                  ] as { id: HazardMitigationMode; label: string }[]
                ).map((opt) => {
                  const active = mitigationMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setMitigationMode(opt.id);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-slate-900 dark:bg-sky-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Branch Resolution Stage
              </div>
              <div
                role="group"
                aria-label="Branch resolution stage"
                className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1"
              >
                {(
                  [
                    { id: 'ID', label: 'ID Stage (1 slot)' },
                    { id: 'EX', label: 'EX Stage (2 slots)' },
                  ] as { id: BranchResolutionStage; label: string }[]
                ).map((opt) => {
                  const active = branchResolveStage === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setBranchResolveStage(opt.id);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-amber-700 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stepper Transport */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveCycle(1);
              }}
              aria-label="Jump to Cycle 1"
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>C1</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveCycle((c) => Math.max(1, c - 1));
              }}
              disabled={clampedCycle <= 1}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <StepBack className="h-3.5 w-3.5" />
              <span>Step Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (clampedCycle >= sim.totalCycles) {
                  setActiveCycle(1);
                }
                setIsPlaying((p) => !p);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveCycle((c) => Math.min(sim.totalCycles, c + 1));
              }}
              disabled={clampedCycle >= sim.totalCycles}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <span>Step Forward</span>
              <StepForward className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveCycle(sim.totalCycles);
              }}
              aria-label="Jump to final cycle"
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <span>End</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Current Cycle</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              C{clampedCycle} / C{sim.totalCycles}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Committed Instr</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {sim.committedCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Injected NOPs</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {sim.nopCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">HW Stalls / Flushes</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {sim.stallCount} / {sim.flushCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Effective CPI</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {sim.cpi.toFixed(2)}
            </div>
          </div>
          <div
            className={`rounded-lg border p-3 ${
              sim.unresolvedHazards > 0 || hasCorruption
                ? 'border-rose-300 dark:border-rose-700/70 bg-rose-50/80 dark:bg-rose-950/40'
                : 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/80 dark:bg-emerald-950/40'
            }`}
          >
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">Pipeline Integrity</div>
            <div
              className={`mt-0.5 text-sm font-bold flex items-center gap-1.5 ${
                sim.unresolvedHazards > 0 || hasCorruption ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {sim.unresolvedHazards > 0 || hasCorruption ? (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="tabular-nums">{sim.unresolvedHazards} Conflict(s)</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Hazard-Free</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Live 5-Stage Datapath Snapshot for Current Cycle */}
        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
              <Cpu className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span className="tabular-nums">
                5-Stage Pipeline Register State at Cycle C{clampedCycle}
              </span>
            </div>
            {currentSnapshot && currentSnapshot.forwardingPaths.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                {currentSnapshot.forwardingPaths.map((fp, idx) => (
                  <span key={`${fp.reg}-${idx}`} className="inline-flex items-center gap-1">
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>
                      Bypass {fp.fromStage} ({fp.reg}) to {fp.toAsm}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {STAGE_LABELS.map((st) => {
              const occ = currentSnapshot?.stages[st.key];
              const isHazardAlert = occ?.note?.startsWith('Hazard');
              const isFwdAlert = occ?.note?.startsWith('Fwd');
              return (
                <div
                  key={st.key}
                  className={`rounded-lg border p-3 transition-colors ${
                    isHazardAlert
                      ? 'border-rose-400 dark:border-rose-600 bg-rose-50 dark:bg-rose-950/40'
                      : isFwdAlert
                      ? 'border-indigo-400 dark:border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/35'
                      : occ
                      ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{st.title}</span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{st.desc}</span>
                  </div>
                  <div className="mt-2 min-h-[42px] flex flex-col justify-center">
                    {occ ? (
                      <>
                        <div className="font-mono text-xs font-bold text-slate-950 dark:text-slate-50 truncate">
                          {occ.asm}
                        </div>
                        {occ.note && (
                          <div
                            className={`mt-1 text-[11px] font-semibold ${
                              isHazardAlert ? 'text-rose-700 dark:text-rose-300' : 'text-indigo-700 dark:text-indigo-300'
                            }`}
                          >
                            {occ.note}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">Idle</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {currentSnapshot && currentSnapshot.activeAlerts.length > 0 && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-900 dark:text-rose-200 space-y-1">
              {currentSnapshot.activeAlerts.map((alert, idx) => (
                <div key={idx} className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300 shrink-0" />
                  <span>{alert}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Interactive Space-Time Matrix + Inline Manual NOP Injection */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Cycle-by-Cycle Space-Time Diagram &amp; Manual NOP Injector
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Click <span className="font-semibold text-slate-900 dark:text-slate-100">+ NOP</span> beside any
              instruction to insert a 1-cycle bubble immediately after it, or click any cycle header
              (C1–C{sim.totalCycles}) to inspect that clock edge.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
            <span>! = Unresolved Hazard</span>
            <span aria-hidden="true">·</span>
            <span>FWD = Register Bypass</span>
            <span aria-hidden="true">·</span>
            <span>STALL = HW Bubble</span>
            <span aria-hidden="true">·</span>
            <span>FLUSH = Squashed Path</span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                <th className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-left font-bold min-w-[270px] border-r border-slate-200 dark:border-slate-800">
                  Instruction Stream &amp; NOP Controls
                </th>
                {Array.from({ length: sim.totalCycles }, (_, idx) => {
                  const cNum = idx + 1;
                  const isCurrent = cNum === clampedCycle;
                  return (
                    <th
                      key={cNum}
                      className={`px-1.5 py-2 text-center font-mono tabular-nums min-w-[54px] ${
                        isCurrent ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100 font-bold' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setActiveCycle(cNum);
                        }}
                        className="cursor-pointer w-full rounded px-1 py-0.5 hover:bg-amber-200/60 dark:hover:bg-amber-900/40"
                      >
                        C{cNum}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {program.map((inst, rowIdx) => {
                const rowCells = sim.cells[rowIdx] ?? [];
                return (
                  <tr
                    key={inst.uid}
                    className={inst.isNop ? 'bg-slate-50/80 dark:bg-slate-800/50' : 'bg-white dark:bg-slate-900 hover:bg-slate-50/40'}
                  >
                    <td className="sticky left-0 z-10 bg-inherit px-3 py-2 border-r border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                              {String(rowIdx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`font-mono text-xs truncate ${
                                inst.isNop
                                  ? 'text-slate-500 dark:text-slate-400 italic'
                                  : 'font-semibold text-slate-950 dark:text-slate-50'
                              }`}
                            >
                              {inst.asm}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleInjectNopAfter(rowIdx)}
                            title={`Inject NOP after ${inst.asm}`}
                            className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:border-amber-500 hover:text-amber-900 dark:hover:text-amber-200 whitespace-nowrap shrink-0"
                          >
                            <Plus className="h-3 w-3" />
                            <span>NOP</span>
                          </button>
                          {inst.isNop && (
                            <button
                              type="button"
                              onClick={() => handleRemoveNop(inst.uid)}
                              aria-label={`Remove NOP at line ${rowIdx + 1}`}
                              className="cursor-pointer inline-flex items-center justify-center rounded border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/40 p-1 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 shrink-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>

                    {Array.from({ length: sim.totalCycles }, (_, colIdx) => {
                      const cell = rowCells[colIdx];
                      const isCurrentCol = colIdx + 1 === clampedCycle;
                      return (
                        <td
                          key={colIdx}
                          className={`p-1 text-center align-middle ${
                            isCurrentCol ? 'bg-amber-50/70 dark:bg-amber-950/35' : ''
                          }`}
                        >
                          {cell ? (
                            <div
                              className={`relative rounded border px-1.5 py-1 font-mono text-[11px] font-bold leading-tight ${
                                cell.hasHazard && cell.stage !== 'FLUSH'
                                  ? 'border-rose-500 bg-rose-100 dark:bg-rose-900/50 text-rose-900 dark:text-rose-200'
                                  : STAGE_CELL_STYLE[cell.stage]
                              }`}
                              title={
                                cell.hasHazard
                                  ? `${cell.hazardKind} hazard at C${colIdx + 1}`
                                  : cell.forwardedFrom
                                  ? `Forwarded ${cell.forwardedFrom.reg} from ${cell.forwardedFrom.fromStage}`
                                  : cell.stage
                              }
                            >
                              <span>{cell.stage}</span>
                              {cell.hasHazard && (
                                <span className="ml-0.5 text-rose-700 dark:text-rose-300 font-extrabold">!</span>
                              )}
                              {cell.forwardedFrom && (
                                <span className="block text-[9px] font-semibold text-indigo-800 dark:text-indigo-300">
                                  FWD
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-200 font-mono">·</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 2-Column Split: Conflict Diagnostics + Register Corruption Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Hazard Diagnostics */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Hazard Analysis &amp; Resolution Diagnostics
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {sim.conflicts.length} event(s) detected
            </span>
          </div>

          {sim.conflicts.length === 0 ? (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Zero Pipeline Hazards</div>
                <p className="mt-0.5">
                  All register dependencies and control transfers execute cleanly without stale
                  reads, stalls, or wrong-path instruction fetches.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sim.conflicts.map((conf) => {
                const isError = conf.severity === 'error';
                const isResolved =
                  conf.severity === 'resolved_nop' || conf.severity === 'resolved_fwd';
                const boxStyle = isError
                  ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
                  : isResolved
                  ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                  : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100';
                const statusLabel = isError
                  ? 'UNRESOLVED CONFLICT'
                  : conf.severity === 'resolved_nop'
                  ? 'RESOLVED WITH NOP'
                  : conf.severity === 'resolved_fwd'
                  ? 'RESOLVED VIA BYPASS'
                  : 'HW STALL / FLUSH';

                return (
                  <div key={conf.id} className={`rounded-lg border p-3 text-xs space-y-1 ${boxStyle}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold flex items-center gap-1.5">
                        {isError ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300 shrink-0" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                        )}
                        <span>
                          {conf.kind} · {conf.registerOrTarget}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-semibold tabular-nums">
                        {statusLabel} · C{conf.cycle}
                      </span>
                    </div>
                    <p className="leading-relaxed">{conf.message}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Register File Comparison (Pipeline vs Architectural Truth) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Architectural vs. Pipeline Register Check
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              At C{clampedCycle}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Compares live pipeline register writes against ideal sequential execution. Unresolved
            RAW hazards in Manual NOP mode produce stale register results.
          </p>

          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                  <th className="px-3 py-2 text-left font-semibold">Reg</th>
                  <th className="px-3 py-2 text-right font-semibold">Live (C{clampedCycle})</th>
                  <th className="px-3 py-2 text-right font-semibold">Final Pipe</th>
                  <th className="px-3 py-2 text-right font-semibold">Expected</th>
                  <th className="px-3 py-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                {displayedRegKeys.map((reg) => {
                  const liveVal = currentSnapshot?.pipelineRegs[reg] ?? 0;
                  const finalPipe = sim.finalPipelineRegs[reg] ?? 0;
                  const expected = sim.finalArchitecturalRegs[reg] ?? 0;
                  const mismatch = finalPipe !== expected;
                  return (
                    <tr key={reg} className={mismatch ? 'bg-rose-50/70 dark:bg-rose-950/35' : 'bg-white dark:bg-slate-900'}>
                      <td className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">{reg}</td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{liveVal}</td>
                      <td
                        className={`px-3 py-2 text-right font-semibold ${
                          mismatch ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {finalPipe}
                      </td>
                      <td className="px-3 py-2 text-right text-emerald-800 dark:text-emerald-300 font-semibold">
                        {expected}
                      </td>
                      <td className="px-3 py-2 text-right font-sans text-[11px] font-semibold">
                        {mismatch ? (
                          <span className="text-rose-700 dark:text-rose-300">STALE</span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-300">OK</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
