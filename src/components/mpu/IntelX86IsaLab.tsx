import React, { useMemo, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import {
  applySubSliceWrite,
  computeRealModePhysicalAddr,
  decode4LevelPagingAddress,
  extractRaxSubSlices,
  formatBigHex,
  INTEL_ISA_EVOLUTION_ROWS,
  INTEL_X86_PRESETS,
  IntelX86StepState,
  stepIntelX86Preset,
  X86FlagsState,
  X86SubRegSlice,
} from '../../utils/intelX86IsaModel';

export const IntelX86IsaLab: React.FC = () => {
  const [presetId, setPresetId] = useState<string>(INTEL_X86_PRESETS[2].id);
  const preset = useMemo(
    () => INTEL_X86_PRESETS.find((p) => p.id === presetId) ?? INTEL_X86_PRESETS[0],
    [presetId]
  );

  const [simState, setSimState] = useState<IntelX86StepState>(() => ({
    ...preset.initialState,
    flags: { ...preset.initialState.flags },
    stackSlots: [...preset.initialState.stackSlots],
    stepIndex: 0,
    lastEffect: 'Ready to step Intel instruction sequence.',
  }));

  // Interactive RAX sub-register slice writer
  const [activeSlice, setActiveSlice] = useState<X86SubRegSlice>('EAX');
  const [sliceWriteHex, setSliceWriteHex] = useState<string>('0000CAFE');

  // Interactive Address Translation Explorers (8086 Real Mode & x86-64 4-Level Paging)
  const [segInputHex, setSegInputHex] = useState<string>('2000');
  const [offInputHex, setOffInputHex] = useState<string>('0140');
  const [virtAddrHex, setVirtAddrHex] = useState<string>('00007FFFFFFFE100');

  const selectPreset = (nextId: string) => {
    const found = INTEL_X86_PRESETS.find((p) => p.id === nextId);
    if (!found) return;
    setPresetId(found.id);
    setSimState({
      ...found.initialState,
      flags: { ...found.initialState.flags },
      stackSlots: [...found.initialState.stackSlots],
      stepIndex: 0,
      lastEffect: `Loaded preset: ${found.title}`,
    });
  };

  const resetPreset = () => selectPreset(preset.id);

  const handleStep = () => {
    setSimState((prev) => stepIntelX86Preset(preset, prev));
  };

  const toggleFlag = (key: keyof X86FlagsState) => {
    setSimState((prev) => ({
      ...prev,
      flags: { ...prev.flags, [key]: !prev.flags[key] },
      lastEffect: `Manually toggled ${key.toUpperCase()} flag`,
    }));
  };

  const handleWriteSlice = (sliceOverride?: X86SubRegSlice, hexOverride?: string) => {
    const slice = sliceOverride ?? activeSlice;
    const hex = hexOverride ?? sliceWriteHex;
    setSimState((prev) => {
      const nextRax = applySubSliceWrite(prev.rax, slice, hex);
      const rule =
        slice === 'EAX'
          ? '32-bit EAX write zero-extended bits 63..32 of RAX.'
          : slice === 'RAX'
            ? '64-bit RAX write updated all 64 bits.'
            : `${slice} write updated lower byte/word while preserving upper RAX bits.`;
      return {
        ...prev,
        rax: nextRax,
        lastEffect: `${slice} ← 0x${hex.toUpperCase()}: ${rule}`,
      };
    });
  };

  const raxSlices = useMemo(() => extractRaxSubSlices(simState.rax), [simState.rax]);

  const realModeAddr = useMemo(() => {
    const seg = parseInt(segInputHex.replace(/[^0-9a-fA-F]/g, '') || '0', 16);
    const off = parseInt(offInputHex.replace(/[^0-9a-fA-F]/g, '') || '0', 16);
    return computeRealModePhysicalAddr(seg, off);
  }, [segInputHex, offInputHex]);

  const pagingWalk = useMemo(() => decode4LevelPagingAddress(virtAddrHex), [virtAddrHex]);

  const regDigits = simState.mode === 'real_8086' ? 4 : simState.mode === 'protected_ia32' ? 8 : 16;
  const modeLabel =
    simState.mode === 'real_8086'
      ? '8086 Real Mode (16-bit · 1 MB)'
      : simState.mode === 'protected_ia32'
        ? 'IA-32 Protected Mode (32-bit · Ring 3 · Paging)'
        : '8th Gen Core x86-64 Long Mode (64-bit · 4-Level Paging)';

  const done = simState.stepIndex >= preset.instructions.length;

  return (
    <div className="space-y-6">
      {/* Header & Mode Presets */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Intel ISA Evolution</span>
              <span aria-hidden="true">·</span>
              <span>8086 Real Mode</span>
              <span aria-hidden="true">·</span>
              <span>IA-32 Protected Mode</span>
              <span aria-hidden="true">·</span>
              <span>8th Gen x86-64 Long Mode</span>
            </div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              Intel x86 ISA Lab: 8086 Segmentation to 8th Gen x86-64
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Step live Intel instructions across 16-bit Real Mode, 32-bit Protected Mode, and 64-bit Long Mode; test RAX/EAX/AX/AL sub-register aliasing; and compare 20-bit segmentation against 4-level OS paging.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleStep}
              disabled={done}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                done
                  ? 'cursor-not-allowed bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  : 'cursor-pointer bg-indigo-700 text-white hover:bg-indigo-800'
              }`}
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>{done ? 'Program Complete' : 'Step Instruction'}</span>
            </button>
            <button
              type="button"
              onClick={resetPreset}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {INTEL_X86_PRESETS.map((p) => {
            const active = p.id === preset.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {p.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
          <span>{preset.summary}</span>
          <span className="font-mono font-semibold text-indigo-900 dark:text-indigo-200">{modeLabel}</span>
        </div>
      </div>

      {/* Interactive x86-64 Register Aliasing Map (RAX / EAX / AX / AH / AL) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
              x86 Register Aliasing Anatomy: RAX (64) · EAX (32) · AX (16) · AH / AL (8)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Notice the key x86-64 architectural rule: writing <span className="font-mono font-semibold">EAX</span> automatically zeroes bits <span className="font-mono">63..32</span>, while writing <span className="font-mono font-semibold">AX</span>, <span className="font-mono font-semibold">AH</span>, or <span className="font-mono font-semibold">AL</span> preserves upper bits.
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-slate-100">
            RAX = 0x{raxSlices.raxHex}
          </span>
        </div>

        {/* Bit Field Diagram */}
        <div className="grid grid-cols-12 gap-1.5 font-mono tabular-nums text-center text-xs">
          <div className="col-span-12 sm:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Upper 32 Bits [63..32]</div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">0x{raxSlices.upper32Hex}</div>
          </div>
          <div className="col-span-6 sm:col-span-3 rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/35 p-2.5">
            <div className="text-[11px] font-sans text-indigo-900 dark:text-indigo-200">Bits [31..16] (in EAX)</div>
            <div className="text-sm font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">
              0x{raxSlices.eaxHex.slice(0, 4)}
            </div>
          </div>
          <div className="col-span-3 sm:col-span-1 rounded-lg border border-sky-300 dark:border-sky-700/70 bg-sky-50 dark:bg-sky-950/40 p-2.5">
            <div className="text-[11px] font-sans text-sky-900 dark:text-sky-200">AH [15..8]</div>
            <div className="text-sm font-bold text-sky-950 dark:text-sky-100 mt-0.5">{raxSlices.ahHex}</div>
          </div>
          <div className="col-span-3 sm:col-span-2 rounded-lg border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 p-2.5">
            <div className="text-[11px] font-sans text-emerald-900 dark:text-emerald-200">AL [7..0]</div>
            <div className="text-sm font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">0x{raxSlices.alHex}</div>
          </div>
        </div>

        {/* Sub-register write controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 font-mono">
            {(['RAX', 'EAX', 'AX', 'AH', 'AL'] as X86SubRegSlice[]).map((sl) => (
              <button
                key={sl}
                type="button"
                onClick={() => {
                  setActiveSlice(sl);
                  setSliceWriteHex(
                    sl === 'RAX'
                      ? 'DEADBEEF12345678'
                      : sl === 'EAX'
                        ? '0000CAFE'
                        : sl === 'AX'
                          ? 'BEEF'
                          : '42'
                  );
                }}
                className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors whitespace-nowrap ${
                  activeSlice === sl
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {sl}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={sliceWriteHex}
            onChange={(e) => setSliceWriteHex(e.target.value)}
            aria-label="Hex value to write into selected sub-register"
            className="w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs uppercase"
          />
          <button
            type="button"
            onClick={() => handleWriteSlice()}
            className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 whitespace-nowrap"
          >
            Write {activeSlice}
          </button>
          <button
            type="button"
            onClick={() => handleWriteSlice('EAX', '0000CAFE')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Test MOV EAX, 0000CAFEH
          </button>
          <button
            type="button"
            onClick={() => handleWriteSlice('AL', '77')}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Test MOV AL, 77H
          </button>
        </div>
      </div>

      {/* Main Stepper + Live Registers + Stack */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Program Trace */}
        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">Instruction Sequence</h3>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Step {simState.stepIndex}/{preset.instructions.length}
              </span>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs">
              {preset.instructions.map((line, idx) => {
                const isNext = idx === simState.stepIndex;
                const isPast = idx < simState.stepIndex;
                return (
                  <div
                    key={`${idx}-${line}`}
                    className={`px-3 py-2 flex items-center justify-between ${
                      isNext
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 font-bold'
                        : isPast
                          ? 'text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span>
                      <span className="inline-block w-6 text-slate-400 dark:text-slate-500">{idx + 1}.</span>
                      {line}
                    </span>
                    {isNext && <span className="text-[11px] text-indigo-700 dark:text-indigo-300">NEXT</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-950 dark:text-slate-50">Execution Trace: </span>
            <span>{simState.lastEffect}</span>
          </div>
        </div>

        {/* Live Registers & RFLAGS */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">Live Registers &amp; RFLAGS</h3>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              CPL Ring {simState.cpl} · Paging {simState.cr0Pg ? 'ON' : 'OFF'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-xs">
            {[
              { name: simState.mode === 'real_8086' ? 'AX' : simState.mode === 'protected_ia32' ? 'EAX' : 'RAX', val: simState.rax },
              { name: simState.mode === 'real_8086' ? 'BX' : simState.mode === 'protected_ia32' ? 'EBX' : 'RBX', val: simState.rbx },
              { name: simState.mode === 'real_8086' ? 'CX' : simState.mode === 'protected_ia32' ? 'ECX' : 'RCX', val: simState.rcx },
              { name: simState.mode === 'real_8086' ? 'DX' : simState.mode === 'protected_ia32' ? 'EDX' : 'RDX', val: simState.rdx },
              { name: simState.mode === 'real_8086' ? 'IP' : simState.mode === 'protected_ia32' ? 'EIP' : 'RIP', val: simState.rip },
              { name: simState.mode === 'real_8086' ? 'SP' : simState.mode === 'protected_ia32' ? 'ESP' : 'RSP', val: simState.rsp },
            ].map((r) => (
              <div key={r.name} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2">
                <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">{r.name}</div>
                <div className="font-bold text-slate-950 dark:text-slate-50 truncate">0x{formatBigHex(r.val, regDigits)}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 font-mono tabular-nums text-xs">
            {[
              { lbl: 'CS', v: simState.cs },
              { lbl: 'DS', v: simState.ds },
              { lbl: 'SS', v: simState.ss },
              { lbl: 'ES', v: simState.es },
            ].map((s) => (
              <div key={s.lbl} className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-center">
                <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{s.lbl}</div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {s.v.toString(16).toUpperCase().padStart(4, '0')}H
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              EFLAGS / RFLAGS (Click any flag to toggle)
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-xs">
              {(
                [
                  { k: 'cf', lbl: 'CF' },
                  { k: 'pf', lbl: 'PF' },
                  { k: 'af', lbl: 'AF' },
                  { k: 'zf', lbl: 'ZF' },
                  { k: 'sf', lbl: 'SF' },
                  { k: 'iflag', lbl: 'IF' },
                  { k: 'df', lbl: 'DF' },
                  { k: 'of', lbl: 'OF' },
                ] as { k: keyof X86FlagsState; lbl: string }[]
              ).map((f) => {
                const on = simState.flags[f.k];
                return (
                  <button
                    key={f.k}
                    type="button"
                    onClick={() => toggleFlag(f.k)}
                    className={`cursor-pointer rounded border py-1.5 text-center transition-colors ${
                      on
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div>{f.lbl}</div>
                    <div>{on ? '1' : '0'}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Stack Frame */}
        <div className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">Stack Memory</h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {simState.mode === 'real_8086' ? '16-bit PUSH' : simState.mode === 'protected_ia32' ? '32-bit PUSH' : '64-bit PUSH'}
            </span>
          </div>

          <div className="space-y-1.5 font-mono text-xs tabular-nums">
            {[...simState.stackSlots].reverse().map((slot, idx) => (
              <div
                key={`${slot.addrHex}-${idx}`}
                className={`rounded-lg border p-2.5 ${
                  idx === 0
                    ? 'border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/70 dark:bg-indigo-950/35'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">{slot.addrHex}</span>
                  <span className="font-sans font-semibold text-indigo-800 dark:text-indigo-300">
                    {idx === 0 ? '← TOP (SP/RSP)' : slot.label}
                  </span>
                </div>
                <div className="font-bold text-slate-950 dark:text-slate-50 mt-0.5 truncate">0x{slot.valueHex}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Address Translation Lab: 8086 Real Mode vs 8th Gen x86-64 4-Level Paging */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
              8086 Real-Mode Physical Address Calculator
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mt-0.5">
              16-bit 8086 shifts the Segment register left by 4 bits (<span className="font-mono">× 16</span>) and adds the 16-bit Offset to reach 1 MB (<span className="font-mono">2²⁰</span>).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Segment (Hex)</span>
              <input
                type="text"
                value={segInputHex}
                onChange={(e) => setSegInputHex(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono uppercase"
              />
            </label>
            <label className="block">
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Offset (Hex)</span>
              <input
                type="text"
                value={offInputHex}
                onChange={(e) => setOffInputHex(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono uppercase"
              />
            </label>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 p-3.5 font-mono tabular-nums space-y-1">
            <div className="text-slate-700 dark:text-slate-300">
              Shifted Segment: {realModeAddr.segHex}H × 10H = {realModeAddr.shiftedHex}H
            </div>
            <div className="text-slate-700 dark:text-slate-300">
              + Offset: {realModeAddr.offHex}H
            </div>
            <div className="text-sm font-bold text-amber-950 dark:text-amber-100 pt-1 border-t border-amber-200 dark:border-amber-800/70">
              20-Bit Physical Address = {realModeAddr.physHex}H
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
              8th Gen x86-64 Virtual Address 4-Level Page Table Walk
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mt-0.5">
              Hardware MMU (<span className="font-mono">CR3</span> root) splits a 48-bit canonical virtual address into four 9-bit page directory indices plus a 12-bit byte offset (<span className="font-mono">4 KB</span> page).
            </p>
          </div>

          <label className="block">
            <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">48-Bit Virtual Address (Hex)</span>
            <input
              type="text"
              value={virtAddrHex}
              onChange={(e) => setVirtAddrHex(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono uppercase"
            />
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono tabular-nums text-center">
            <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 p-2.5">
              <div className="font-sans text-[10px] text-indigo-900 dark:text-indigo-200">PML4 [47:39]</div>
              <div className="text-sm font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">#{pagingWalk.pml4}</div>
            </div>
            <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50 dark:bg-sky-950/40 p-2.5">
              <div className="font-sans text-[10px] text-sky-900 dark:text-sky-200">PDPT [38:30]</div>
              <div className="text-sm font-bold text-sky-950 dark:text-sky-100 mt-0.5">#{pagingWalk.pdpt}</div>
            </div>
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 p-2.5">
              <div className="font-sans text-[10px] text-emerald-900 dark:text-emerald-200">PD [29:21]</div>
              <div className="text-sm font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">#{pagingWalk.pd}</div>
            </div>
            <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-2.5">
              <div className="font-sans text-[10px] text-amber-900 dark:text-amber-200">PT [20:12]</div>
              <div className="text-sm font-bold text-amber-950 dark:text-amber-100 mt-0.5">#{pagingWalk.pt}</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-2.5">
              <div className="font-sans text-[10px] text-slate-600 dark:text-slate-400">Offset [11:0]</div>
              <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">0x{pagingWalk.offsetHex}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Intel ISA Evolution & Lab Suitability Matrix */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-950 dark:text-slate-50">
            Intel ISA Evolution: Why 8th Gen Core Differs from 8085 / 8086 / Z80 Labs
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comparing bus exposure, privilege protection, and why modern Core CPUs serve OS/ISA labs while 8/16-bit MPUs and ESP32 MCUs handle pin-level interfacing.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4 font-semibold">Processor Generation</th>
                <th className="py-2 pr-4 font-semibold">Width</th>
                <th className="py-2 pr-4 font-semibold">Memory</th>
                <th className="py-2 pr-4 font-semibold">Addressing &amp; MMU</th>
                <th className="py-2 pr-4 font-semibold">Privilege</th>
                <th className="py-2 font-semibold">Lab Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {INTEL_ISA_EVOLUTION_ROWS.map((row) => (
                <tr key={row.generation}>
                  <td className="py-2.5 pr-4 font-bold text-slate-950 dark:text-slate-50">{row.generation}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{row.width}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{row.maxRam}</td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{row.addressing}</td>
                  <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{row.privilege}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-400">{row.labSuitability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
