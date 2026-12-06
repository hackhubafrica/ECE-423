import React, { useMemo, useState } from 'react';
import { Cpu, FastForward, RotateCcw, StepForward } from 'lucide-react';
import {
  assembleMultiCpuSource,
  createInitialMultiCpuState,
  MULTI_CPU_PRESETS,
  MultiCpuPreset,
  MultiCpuState,
  stepMultiCpuState,
} from '../../utils/multiCpuEngine';

interface MultiCpuBenchProps {
  onPort80Write?: (val: number, archLabel: string) => void;
}

function fmtHexN(val: number, digits: number): string {
  return `${(val >>> 0).toString(16).toUpperCase().padStart(digits, '0')}H`;
}

export const MultiCpuBench: React.FC<MultiCpuBenchProps> = ({ onPort80Write }) => {
  const [presetId, setPresetId] = useState<string>(MULTI_CPU_PRESETS[0].id);
  const activePreset: MultiCpuPreset =
    MULTI_CPU_PRESETS.find((p) => p.id === presetId) ?? MULTI_CPU_PRESETS[0];

  const [sourceCode, setSourceCode] = useState<string>(activePreset.source);
  const [cpu, setCpu] = useState<MultiCpuState>(() =>
    createInitialMultiCpuState(activePreset)
  );

  const assembled = useMemo(
    () => assembleMultiCpuSource(activePreset.arch, sourceCode),
    [activePreset.arch, sourceCode]
  );

  const switchPreset = (id: string) => {
    const nextP = MULTI_CPU_PRESETS.find((p) => p.id === id) ?? MULTI_CPU_PRESETS[0];
    setPresetId(nextP.id);
    setSourceCode(nextP.source);
    setCpu(createInitialMultiCpuState(nextP));
  };

  const resetCpu = () => {
    setCpu(createInitialMultiCpuState({ ...activePreset, source: sourceCode }));
  };

  const handleStep = () => {
    const next = stepMultiCpuState(cpu, assembled);
    setCpu(next);
    if (
      onPort80Write &&
      next.lastChanged.includes('PORT_80H') &&
      next.mmio.PORT_80H !== undefined
    ) {
      onPort80Write(next.mmio.PORT_80H, activePreset.arch === 'intel_8085' ? '8085' : '8086');
    }
  };

  const handleRun = () => {
    let cur = cpu;
    for (let i = 0; i < 40; i++) {
      if (cur.halted) break;
      const next = stepMultiCpuState(cur, assembled);
      if (
        onPort80Write &&
        next.lastChanged.includes('PORT_80H') &&
        next.mmio.PORT_80H !== undefined
      ) {
        onPort80Write(next.mmio.PORT_80H, activePreset.arch === 'intel_8085' ? '8085' : '8086');
      }
      cur = next;
    }
    setCpu(cur);
  };

  const currentIdx = assembled.addrToIndex[cpu.pc];
  const regDigits =
    cpu.arch === 'esp32_xtensa' ? 8 : cpu.arch === 'intel_8086' ? 4 : 2;

  // Compute 8086 20-bit physical address DS:BX
  const physAddr8086 =
    cpu.arch === 'intel_8086'
      ? (((cpu.segments.DS ?? 0) << 4) + (cpu.regs.BX ?? 0)) & 0xfffff
      : null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-700 dark:text-indigo-300" />
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
              Multi-Architecture Processor Simulator (Intel 8085 · Intel 8086 · ESP32)
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Switch between Intel 8085 (8-bit multiplexed bus), Intel 8086 (16-bit segmented addressing), and ESP32 Xtensa LX6 (32-bit GPIO Matrix &amp; Timer MMIO). Intel 8085/8086 Port 80H writes feed directly into the live 8255 PPI monitor above.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={resetCpu}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleStep}
            disabled={cpu.halted}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-45 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Step</span>
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={cpu.halted}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-45 whitespace-nowrap"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>Run Batch</span>
          </button>
        </div>
      </div>

      {/* Architecture Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {MULTI_CPU_PRESETS.map((p) => {
          const active = presetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPreset(p.id)}
              className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                active
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 hover:bg-slate-100/70 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className="text-[11px] font-mono font-semibold text-indigo-800 dark:text-indigo-300">
                {p.clockLabel}
              </div>
              <div className="text-xs font-bold text-slate-950 dark:text-slate-50 mt-0.5">{p.title}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{p.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Assembly Program + Listing */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {activePreset.arch === 'esp32_xtensa'
                ? 'ESP32 Xtensa LX6 Assembly'
                : activePreset.arch === 'intel_8086'
                ? 'Intel 8086 Assembly'
                : 'Intel 8085 Assembly'}
            </span>
            <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
              PC: {fmtHexN(cpu.pc, cpu.arch === 'esp32_xtensa' ? 8 : 4)} · {cpu.halted ? 'HALTED' : 'READY'}
            </span>
          </div>

          <textarea
            value={sourceCode}
            onChange={(e) => setSourceCode(e.target.value)}
            rows={11}
            spellCheck={false}
            aria-label="Multi-CPU assembly program editor"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-indigo-500 focus:outline-none"
          />

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 max-h-[150px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-[11px] font-mono tabular-nums">
            {assembled.instructions.map((ins, idx) => {
              const isCur = idx === currentIdx && !cpu.halted;
              return (
                <div
                  key={`${ins.lineNo}-${ins.addr}`}
                  className={`flex items-center justify-between px-3 py-1 ${
                    isCur ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-950 dark:text-indigo-100 font-bold' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    <span className="text-slate-400 dark:text-slate-500 mr-2">
                      {fmtHexN(ins.addr, cpu.arch === 'esp32_xtensa' ? 8 : 4)}
                    </span>
                    {ins.raw}
                  </span>
                  {isCur && <span className="text-[9px] font-sans font-bold text-indigo-800 dark:text-indigo-300">PC</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Architecture Registers, Bus / MMIO / GPIO Peripherals & Trace */}
        <div className="lg:col-span-7 space-y-4">
          {/* General Registers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums">
            {Object.entries(cpu.regs).map(([name, val]) => {
              const changed = cpu.lastChanged.includes(name);
              const digits = name === 'SP' || name === 'A0' || name === 'A1_SP'
                ? cpu.arch === 'esp32_xtensa'
                  ? 8
                  : 4
                : regDigits;
              return (
                <div
                  key={name}
                  className={`rounded-lg border px-2.5 py-2 transition-colors ${
                    changed
                      ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="font-sans text-[10px] font-semibold text-slate-500 dark:text-slate-400">{name}</div>
                  <div className="text-xs font-bold mt-0.5">{fmtHexN(val, digits)}</div>
                </div>
              );
            })}
          </div>

          {/* Flags & Architecture-Specific Bus / Segment / ESP32 GPIO Matrix */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-3.5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums">
                <span className="font-sans font-semibold text-slate-600 dark:text-slate-400 mr-1">Flags:</span>
                {Object.entries(cpu.flags).map(([k, on]) => (
                  <span
                    key={k}
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${
                      on
                        ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {k}:{on ? '1' : '0'}
                  </span>
                ))}
              </div>
              <span className="font-mono tabular-nums text-[11px] text-slate-700 dark:text-slate-300">
                Steps: <strong>{cpu.stepCount}</strong> · Cycles: <strong>{cpu.cycles}</strong>
              </span>
            </div>

            {cpu.arch === 'intel_8086' && physAddr8086 !== null && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono tabular-nums text-[11px]">
                {Object.entries(cpu.segments).map(([seg, val]) => (
                  <div key={seg} className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                    <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{seg} Segment</div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{fmtHexN(val, 4)}</div>
                  </div>
                ))}
                <div className="rounded border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1.5">
                  <div className="font-sans text-[10px] text-indigo-800 dark:text-indigo-300">DS:BX Physical (20-bit)</div>
                  <div className="font-bold text-indigo-950 dark:text-indigo-100">{fmtHexN(physAddr8086, 5)}</div>
                </div>
              </div>
            )}

            {cpu.arch === 'intel_8085' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums text-[11px]">
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">IO/M̅ Pin</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    {cpu.segments['IO/M̅']} ({cpu.segments['IO/M̅'] ? 'I/O Cycle' : 'Memory'})
                  </div>
                </div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">Port 80H (8255 PA)</div>
                  <div className="font-bold text-emerald-900 dark:text-emerald-200">{fmtHexN(cpu.mmio.PORT_80H ?? 0, 2)}</div>
                </div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">Port 83H (CWR)</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{fmtHexN(cpu.mmio.PORT_83H_CWR ?? 0, 2)}</div>
                </div>
                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">RAM (2500H)</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{fmtHexN(cpu.memory[0x2500] ?? 0, 2)}</div>
                </div>
              </div>
            )}

            {cpu.arch === 'esp32_xtensa' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono tabular-nums text-[11px]">
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                    <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">GPIO_ENABLE_REG</div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      0x{(cpu.mmio.GPIO_ENABLE >>> 0).toString(16).toUpperCase().padStart(8, '0')}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                    <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">GPIO_OUT_REG</div>
                    <div className="font-bold text-emerald-900 dark:text-emerald-200">
                      0x{(cpu.mmio.GPIO_OUT >>> 0).toString(16).toUpperCase().padStart(8, '0')}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5">
                    <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">TIMG0_T0LOAD_REG</div>
                    <div className="font-bold text-indigo-900 dark:text-indigo-200">
                      {(cpu.mmio.TIMG0_LOAD >>> 0).toLocaleString()} ticks
                    </div>
                  </div>
                </div>

                {/* Live ESP32 GPIO Matrix Pins */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 font-mono text-[10px] text-center">
                  {[2, 4, 5, 18, 19, 21].map((pin) => {
                    const outEn = Boolean((cpu.mmio.GPIO_ENABLE >>> pin) & 1);
                    const high = Boolean((cpu.mmio.GPIO_OUT >>> pin) & 1);
                    return (
                      <div
                        key={pin}
                        className={`rounded border px-2 py-1.5 ${
                          outEn && high
                            ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold'
                            : outEn
                            ? 'border-indigo-300 dark:border-indigo-700/70 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        <div>GPIO{pin}</div>
                        <div className="font-sans text-[9px]">
                          {outEn ? (high ? 'OUT HIGH' : 'OUT LOW') : 'Hi-Z IN'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Execution Trace */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 p-3 space-y-1.5">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Execution Trace</div>
            {cpu.trace.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click Step or Run Batch to execute instructions on {activePreset.title}.
              </p>
            ) : (
              <div className="max-h-[140px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono tabular-nums">
                {cpu.trace.map((tr) => (
                  <div key={tr.step} className="px-2.5 py-1.5 flex flex-wrap justify-between gap-2">
                    <span className="text-slate-900 dark:text-slate-100">
                      #{tr.step} [{tr.pcLabel}] <strong>{tr.instruction}</strong>
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">{tr.note}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
