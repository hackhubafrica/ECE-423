import React, { useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';

interface FlowStage {
  label: string;
  phase: 'FETCH' | 'DECODE' | 'EXECUTE';
  activeBlocks: string[];
  activeBuses: ('addr' | 'data' | 'ctrl' | 'internal')[];
  regs: { pc: string; mar: string; mdr: string; ir: string; acc: string; sp: string };
  controlSignals: string;
  note: string;
}

interface InstructionFlowDemo {
  id: string;
  mnemonic: string;
  addressingMode: string;
  stages: FlowStage[];
}

const FLOW_DEMOS: InstructionFlowDemo[] = [
  {
    id: 'ld_a_imm',
    mnemonic: 'LD A, 3AH',
    addressingMode: 'Immediate Addressing (2 Bytes, 7 T-States)',
    stages: [
      {
        label: 'T1–T2 (M1 Fetch)',
        phase: 'FETCH',
        activeBlocks: ['PC', 'MAR', 'MDR', 'IR'],
        activeBuses: ['addr', 'data', 'ctrl'],
        regs: { pc: '0100H', mar: '0100H', mdr: '3EH (Opcode)', ir: '3EH', acc: '00H', sp: '23FFH' },
        controlSignals: 'M1̅=0 · MREQ̅=0 · RD̅=0',
        note: 'PC drives 0100H onto A0–A15; opcode 3EH arrives via D0–D7 into Instruction Register (IR).',
      },
      {
        label: 'T3–T4 (Decode & RFSH)',
        phase: 'DECODE',
        activeBlocks: ['IR', 'CTRL'],
        activeBuses: ['internal'],
        regs: { pc: '0101H', mar: '00xxH (R)', mdr: '3EH', ir: 'LD A, n', acc: '00H', sp: '23FFH' },
        controlSignals: 'RFSH̅=0 · MREQ̅=0 (DRAM Refresh)',
        note: 'Instruction Decoder recognizes 2-byte immediate load and schedules one Memory Read M-cycle for operand n.',
      },
      {
        label: 'M2 (Operand Read → A)',
        phase: 'EXECUTE',
        activeBlocks: ['PC', 'MAR', 'MDR', 'ACC'],
        activeBuses: ['addr', 'data', 'ctrl', 'internal'],
        regs: { pc: '0102H', mar: '0101H', mdr: '3AH', ir: 'LD A, 3AH', acc: '3AH', sp: '23FFH' },
        controlSignals: 'M1̅=1 · MREQ̅=0 · RD̅=0',
        note: 'Data word 3AH flows from memory 0101H across D0–D7 into MDR and latches directly into Accumulator A.',
      },
    ],
  },
  {
    id: 'add_a_hl',
    mnemonic: 'ADD A, (HL)',
    addressingMode: 'Register Indirect Addressing (1 Byte, 7 T-States)',
    stages: [
      {
        label: 'T1–T2 (M1 Fetch)',
        phase: 'FETCH',
        activeBlocks: ['PC', 'MAR', 'MDR', 'IR'],
        activeBuses: ['addr', 'data', 'ctrl'],
        regs: { pc: '0200H', mar: '0200H', mdr: '86H', ir: '86H', acc: '14H', sp: '23FFH' },
        controlSignals: 'M1̅=0 · MREQ̅=0 · RD̅=0',
        note: 'Opcode 86H (ADD A,(HL)) fetched from program counter 0200H into IR.',
      },
      {
        label: 'T3–T4 (Decode Indirect Ptr)',
        phase: 'DECODE',
        activeBlocks: ['IR', 'CTRL', 'REGS'],
        activeBuses: ['internal'],
        regs: { pc: '0201H', mar: '4000H (HL)', mdr: '86H', ir: 'ADD A,(HL)', acc: '14H', sp: '23FFH' },
        controlSignals: 'Internal Register Mux: HL → MAR',
        note: 'Decoder routes 16-bit pointer HL (4000H) to MAR instead of incrementing PC.',
      },
      {
        label: 'M2 (Mem Read + ALU Sum)',
        phase: 'EXECUTE',
        activeBlocks: ['MAR', 'MDR', 'ALU', 'ACC'],
        activeBuses: ['addr', 'data', 'ctrl', 'internal'],
        regs: { pc: '0201H', mar: '4000H', mdr: '0BH', ir: 'ADD A,(HL)', acc: '1FH (Flags)', sp: '23FFH' },
        controlSignals: 'MREQ̅=0 · RD̅=0 · ALU ADD',
        note: 'Data byte 0BH from (4000H) enters ALU Temp alongside A=14H; ALU computes 1FH and updates Status Flags.',
      },
    ],
  },
  {
    id: 'push_hl',
    mnemonic: 'PUSH HL',
    addressingMode: 'Stack LIFO Write (1 Byte, 11 T-States)',
    stages: [
      {
        label: 'T1–T5 (M1 Fetch + SP−1)',
        phase: 'FETCH',
        activeBlocks: ['PC', 'IR', 'REGS'],
        activeBuses: ['addr', 'data', 'internal'],
        regs: { pc: '0301H', mar: '0300H', mdr: 'E5H', ir: 'PUSH HL', acc: '1FH', sp: '219AH' },
        controlSignals: 'M1̅=0 · MREQ̅=0 · RD̅=0',
        note: 'Opcode E5H fetched; internal 16-bit decrementer prepares SP−1 = 2199H.',
      },
      {
        label: 'M2 (Write High Byte H)',
        phase: 'EXECUTE',
        activeBlocks: ['REGS', 'MAR', 'MDR'],
        activeBuses: ['addr', 'data', 'ctrl'],
        regs: { pc: '0301H', mar: '2199H', mdr: 'H=00H', ir: 'PUSH HL', acc: '1FH', sp: '2199H' },
        controlSignals: 'MREQ̅=0 · WR̅=0',
        note: 'High byte H writes downward first to SP−1 (2199H).',
      },
      {
        label: 'M3 (Write Low Byte L)',
        phase: 'EXECUTE',
        activeBlocks: ['REGS', 'MAR', 'MDR'],
        activeBuses: ['addr', 'data', 'ctrl'],
        regs: { pc: '0301H', mar: '2198H', mdr: 'L=00H', ir: 'PUSH HL', acc: '1FH', sp: '2198H' },
        controlSignals: 'MREQ̅=0 · WR̅=0 (SP=2198H)',
        note: 'SP decrements again to 2198H and writes low byte L, completing Exam Q1(d) stack push.',
      },
    ],
  },
];

export const CpuBusFlowLab: React.FC = () => {
  const [demoId, setDemoId] = useState<string>('ld_a_imm');
  const [stageIdx, setStageIdx] = useState<number>(0);

  const demo = FLOW_DEMOS.find((d) => d.id === demoId) ?? FLOW_DEMOS[0];
  const st = demo.stages[stageIdx % demo.stages.length];

  const isBlockActive = (name: string) => st.activeBlocks.includes(name);
  const isBusActive = (bus: 'addr' | 'data' | 'ctrl' | 'internal') => st.activeBuses.includes(bus);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
            ECE 382 CPU Internal Architecture, Bus Organization &amp; Word Flow Lab
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Step through instruction word flow (M1 Fetch → IR) versus data word flow (ALU / Memory / Stack) across Address, Data, and Control buses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setStageIdx(0)}
            className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setStageIdx((i) => (i + 1) % demo.stages.length)}
            className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-700"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Next State ({stageIdx + 1}/{demo.stages.length})</span>
          </button>
        </div>
      </div>

      {/* Demo selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {FLOW_DEMOS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setDemoId(d.id);
              setStageIdx(0);
            }}
            className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
              demoId === d.id
                ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/35'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/45 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="font-mono text-xs font-bold text-indigo-900 dark:text-indigo-200">{d.mnemonic}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{d.addressingMode}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          <svg
            viewBox="0 0 640 280"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
            role="img"
            aria-label="Microprocessor internal CPU blocks and system buses"
          >
            {/* Internal CPU Boundary */}
            <rect x="16" y="14" width="420" height="252" rx="8" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.5" />
            <text x="28" y="34" fontSize="10.5" fontWeight="700" fill="var(--theme-wire)">
              Z80 Microprocessor Core ({st.phase})
            </text>

            {/* Internal Data Bus */}
            <line
              x1="46"
              y1="145"
              x2="410"
              y2="145"
              stroke={isBusActive('internal') ? '#4f46e5' : 'var(--theme-border)'}
              strokeWidth={isBusActive('internal') ? 3.5 : 2}
            />
            <text x="220" y="138" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#4338ca">
              Internal 8-bit Bus
            </text>

            {/* Blocks */}
            {[
              { id: 'ACC', x: 35, y: 50, w: 92, h: 48, title: 'Accumulator A', val: st.regs.acc },
              { id: 'ALU', x: 148, y: 50, w: 96, h: 48, title: 'ALU + Flags', val: 'S Z H P/V N C' },
              { id: 'REGS', x: 266, y: 50, w: 145, h: 48, title: 'Registers (BC/DE/HL/SP)', val: `SP:${st.regs.sp}` },
              { id: 'IR', x: 35, y: 175, w: 115, h: 52, title: 'Instruction Reg (IR)', val: st.regs.ir },
              { id: 'CTRL', x: 168, y: 175, w: 112, h: 52, title: 'Timing & Control', val: st.phase },
              { id: 'PC', x: 298, y: 175, w: 113, h: 52, title: 'Program Counter', val: st.regs.pc },
            ].map((blk) => {
              const active = isBlockActive(blk.id);
              return (
                <g key={blk.id}>
                  <rect
                    x={blk.x}
                    y={blk.y}
                    width={blk.w}
                    height={blk.h}
                    rx={6}
                    fill={active ? 'var(--theme-indigo-bg)' : 'var(--theme-surface-muted)'}
                    stroke={active ? '#4338ca' : 'var(--theme-muted)'}
                    strokeWidth={active ? 2 : 1.2}
                  />
                  <text
                    x={blk.x + blk.w / 2}
                    y={blk.y + 18}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="var(--theme-text)"
                  >
                    {blk.title}
                  </text>
                  <text
                    x={blk.x + blk.w / 2}
                    y={blk.y + 36}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill="#4338ca"
                  >
                    {blk.val}
                  </text>
                </g>
              );
            })}

            {/* External Buses */}
            {/* Address Bus */}
            <line
              x1="436"
              y1="66"
              x2="515"
              y2="66"
              stroke={isBusActive('addr') ? '#0284c7' : 'var(--theme-border)'}
              strokeWidth={isBusActive('addr') ? 3.5 : 2}
            />
            <text x="476" y="57" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369a1">
              A0–A15 →
            </text>

            {/* Data Bus */}
            <line
              x1="436"
              y1="145"
              x2="515"
              y2="145"
              stroke={isBusActive('data') ? '#059669' : 'var(--theme-border)'}
              strokeWidth={isBusActive('data') ? 3.5 : 2}
            />
            <text x="476" y="136" textAnchor="middle" fontSize="9" fontWeight="700" fill="#047857">
              ↔ D0–D7
            </text>

            {/* Control Bus */}
            <line
              x1="436"
              y1="215"
              x2="515"
              y2="215"
              stroke={isBusActive('ctrl') ? '#b45309' : 'var(--theme-border)'}
              strokeWidth={isBusActive('ctrl') ? 3.5 : 2}
            />
            <text x="476" y="206" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b45309">
              Control
            </text>

            {/* Memory / I/O Block */}
            <rect x="515" y="34" width="110" height="212" rx="8" fill="var(--theme-surface)" stroke="var(--theme-wire)" strokeWidth="1.5" />
            <text x="570" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--theme-text)">
              Memory / I/O
            </text>
            <text x="570" y="88" textAnchor="middle" fontSize="9" fill="var(--theme-muted)">
              MAR Address
            </text>
            <text x="570" y="104" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#0369a1">
              {st.regs.mar}
            </text>
            <text x="570" y="146" textAnchor="middle" fontSize="9" fill="var(--theme-muted)">
              MDR Word
            </text>
            <text x="570" y="162" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#047857">
              {st.regs.mdr}
            </text>
            <text x="570" y="218" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#b45309">
              {st.phase === 'FETCH' ? 'M1=0 RD=0' : st.controlSignals.split('·')[0]}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-3 text-xs">
          <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/35 p-4 space-y-2">
            <div className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">{st.phase} STATE</div>
            <div className="text-sm font-bold text-slate-950 dark:text-slate-50">{st.label}</div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{st.note}</p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1.5 font-mono tabular-nums">
            <div className="font-sans text-[11px] font-bold text-slate-900 dark:text-slate-100">Active Control Bus Strobes</div>
            <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">{st.controlSignals}</div>
          </div>

          <div className="flex gap-1.5">
            {demo.stages.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`cursor-pointer flex-1 rounded border py-1.5 text-[11px] font-semibold ${
                  stageIdx === idx
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                Step {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
