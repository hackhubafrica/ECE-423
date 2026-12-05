export type CallingConventionAbi = 'sysv_amd64' | 'win_x64';
export type PipelineStageCode = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'STALL' | 'FLUSH';
export type BranchPredictorType = 'static_nt' | 'one_bit' | 'two_bit';

export interface X64RegisterSpec {
  name: string;
  reg32: string;
  reg16: string;
  reg8: string;
  sysVRole: string;
  sysVPreserved: 'Caller-Saved' | 'Callee-Saved' | 'Stack Ptr' | 'Return';
  win64Role: string;
  win64Preserved: 'Caller-Saved' | 'Callee-Saved' | 'Stack Ptr' | 'Return';
}

export const X86_64_REGISTER_SPECS: X64RegisterSpec[] = [
  {
    name: 'RAX',
    reg32: 'EAX',
    reg16: 'AX',
    reg8: 'AL',
    sysVRole: 'Return Value (1st 64-bit)',
    sysVPreserved: 'Return',
    win64Role: 'Return Value',
    win64Preserved: 'Return',
  },
  {
    name: 'RBX',
    reg32: 'EBX',
    reg16: 'BX',
    reg8: 'BL',
    sysVRole: 'General Purpose (Preserved)',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'General Purpose (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'RCX',
    reg32: 'ECX',
    reg16: 'CX',
    reg8: 'CL',
    sysVRole: '4th Integer Argument',
    sysVPreserved: 'Caller-Saved',
    win64Role: '1st Integer Argument',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'RDX',
    reg32: 'EDX',
    reg16: 'DX',
    reg8: 'DL',
    sysVRole: '3rd Argument / 2nd Return',
    sysVPreserved: 'Caller-Saved',
    win64Role: '2nd Integer Argument',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'RSI',
    reg32: 'ESI',
    reg16: 'SI',
    reg8: 'SIL',
    sysVRole: '2nd Integer Argument',
    sysVPreserved: 'Caller-Saved',
    win64Role: 'Source Index (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'RDI',
    reg32: 'EDI',
    reg16: 'DI',
    reg8: 'DIL',
    sysVRole: '1st Integer Argument',
    sysVPreserved: 'Caller-Saved',
    win64Role: 'Dest Index (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'RBP',
    reg32: 'EBP',
    reg16: 'BP',
    reg8: 'BPL',
    sysVRole: 'Base Frame Pointer',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'Base Frame Pointer',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'RSP',
    reg32: 'ESP',
    reg16: 'SP',
    reg8: 'SPL',
    sysVRole: '16-Byte Aligned Stack Ptr',
    sysVPreserved: 'Stack Ptr',
    win64Role: '16-Byte Aligned Stack Ptr',
    win64Preserved: 'Stack Ptr',
  },
  {
    name: 'R8',
    reg32: 'R8D',
    reg16: 'R8W',
    reg8: 'R8B',
    sysVRole: '5th Integer Argument',
    sysVPreserved: 'Caller-Saved',
    win64Role: '3rd Integer Argument',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'R9',
    reg32: 'R9D',
    reg16: 'R9W',
    reg8: 'R9B',
    sysVRole: '6th Integer Argument',
    sysVPreserved: 'Caller-Saved',
    win64Role: '4th Integer Argument',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'R10',
    reg32: 'R10D',
    reg16: 'R10W',
    reg8: 'R10B',
    sysVRole: 'Scratch / Static Chain',
    sysVPreserved: 'Caller-Saved',
    win64Role: 'Scratch (Volatile)',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'R11',
    reg32: 'R11D',
    reg16: 'R11W',
    reg8: 'R11B',
    sysVRole: 'Scratch / Syscall Temp',
    sysVPreserved: 'Caller-Saved',
    win64Role: 'Scratch (Volatile)',
    win64Preserved: 'Caller-Saved',
  },
  {
    name: 'R12',
    reg32: 'R12D',
    reg16: 'R12W',
    reg8: 'R12B',
    sysVRole: 'General Purpose (Preserved)',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'General Purpose (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'R13',
    reg32: 'R13D',
    reg16: 'R13W',
    reg8: 'R13B',
    sysVRole: 'General Purpose (Preserved)',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'General Purpose (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'R14',
    reg32: 'R14D',
    reg16: 'R14W',
    reg8: 'R14B',
    sysVRole: 'General Purpose (Preserved)',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'General Purpose (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
  {
    name: 'R15',
    reg32: 'R15D',
    reg16: 'R15W',
    reg8: 'R15B',
    sysVRole: 'General Purpose (Preserved)',
    sysVPreserved: 'Callee-Saved',
    win64Role: 'General Purpose (Preserved)',
    win64Preserved: 'Callee-Saved',
  },
];

export interface CallingConventionPhase {
  phase: number;
  title: string;
  asmLine: string;
  explanation: string;
  rspHex: string;
  stackAligned16: boolean;
  registers: Record<string, string>;
  stackFrame: { addr: string; val: string; note: string }[];
}

export function buildCallingConventionTrace(
  abi: CallingConventionAbi,
  arg1: number,
  arg2: number,
  arg3: number,
  arg4: number
): CallingConventionPhase[] {
  const fmt64 = (n: number | bigint) =>
    `0x${(BigInt(n) & 0xffffffffffffffffn).toString(16).toUpperCase().padStart(16, '0')}`;

  const sum = arg1 + arg2 + arg3 + arg4;
  const isSysV = abi === 'sysv_amd64';

  const baseRegs: Record<string, string> = {
    RAX: fmt64(0xdead0001),
    RBX: fmt64(0x00001111),
    RCX: fmt64(isSysV ? arg4 : arg1),
    RDX: fmt64(isSysV ? arg3 : arg2),
    RSI: fmt64(isSysV ? arg2 : 0x00002222),
    RDI: fmt64(isSysV ? arg1 : 0x00003333),
    RBP: fmt64(0x7fffffffe140n),
    RSP: fmt64(0x7fffffffe100n),
    R8: fmt64(isSysV ? 0x00000005 : arg3),
    R9: fmt64(isSysV ? 0x00000006 : arg4),
    R10: fmt64(0xaaaaaaaa),
    R11: fmt64(0xbbbbbbbb),
    R12: fmt64(0x00004444),
    R13: fmt64(0x00005555),
    R14: fmt64(0x00006666),
    R15: fmt64(0x00007777),
  };

  const phase0: CallingConventionPhase = {
    phase: 0,
    title: '1. Caller Loads Argument Registers',
    asmLine: isSysV
      ? `MOV RDI,${arg1}; MOV RSI,${arg2}; MOV RDX,${arg3}; MOV RCX,${arg4}`
      : `MOV RCX,${arg1}; MOV RDX,${arg2}; MOV R8,${arg3}; MOV R9,${arg4}`,
    explanation: isSysV
      ? 'System V AMD64 passes the first 6 integer arguments in RDI, RSI, RDX, RCX, R8, R9 with RSP 16-byte aligned before CALL.'
      : 'Microsoft x64 passes the first 4 arguments in RCX, RDX, R8, R9 and reserves 32 bytes of shadow space on the stack.',
    rspHex: fmt64(0x7fffffffe100n),
    stackAligned16: true,
    registers: { ...baseRegs },
    stackFrame: [
      { addr: '0x7FFFFFFFE100', val: 'Caller Frame Top', note: '16-byte aligned (RSP % 16 == 0)' },
    ],
  };

  const phase1: CallingConventionPhase = {
    phase: 1,
    title: '2. CALL Instruction Pushes Return RIP',
    asmLine: 'CALL compute_sum',
    explanation:
      'CALL decrements RSP by 8 bytes and stores the return address (0x401085). Notice RSP temporarily ends in ...F8 (8-byte misaligned until prologue pushes RBP).',
    rspHex: fmt64(0x7fffffffe0f8n),
    stackAligned16: false,
    registers: { ...baseRegs, RSP: fmt64(0x7fffffffe0f8n) },
    stackFrame: [
      { addr: '0x7FFFFFFFE100', val: 'Caller Frame Top', note: 'Saved before CALL' },
      { addr: '0x7FFFFFFFE0F8', val: '0x0000000000401085', note: 'Return RIP pushed by CALL' },
    ],
  };

  const phase2: CallingConventionPhase = {
    phase: 2,
    title: '3. Callee Prologue Saves Callee-Saved Registers',
    asmLine: 'PUSH RBP; MOV RBP, RSP; PUSH RBX; PUSH R12',
    explanation:
      'Because RBX, RBP, and R12 are Callee-Saved in both ABIs, the callee must push their original values to the stack before modifying them.',
    rspHex: fmt64(0x7fffffffe0e0n),
    stackAligned16: true,
    registers: {
      ...baseRegs,
      RBP: fmt64(0x7fffffffe0f0n),
      RSP: fmt64(0x7fffffffe0e0n),
    },
    stackFrame: [
      { addr: '0x7FFFFFFFE0F8', val: '0x0000000000401085', note: 'Return RIP' },
      { addr: '0x7FFFFFFFE0F0', val: baseRegs.RBP, note: 'Saved Caller RBP' },
      { addr: '0x7FFFFFFFE0E8', val: baseRegs.RBX, note: 'Saved Callee-Saved RBX' },
      { addr: '0x7FFFFFFFE0E0', val: baseRegs.R12, note: 'Saved Callee-Saved R12 (16B aligned)' },
    ],
  };

  const phase3: CallingConventionPhase = {
    phase: 3,
    title: '4. Callee Body Clobbers Scratch & Writes Return RAX',
    asmLine: `ADD RAX, ... → RAX = ${sum} (clobbers R10, R11, RBX, R12)`,
    explanation:
      'Callee freely overwrites Caller-Saved scratch registers (R10, R11, RAX) without saving them, temporarily uses RBX/R12, and places the return value into RAX.',
    rspHex: fmt64(0x7fffffffe0e0n),
    stackAligned16: true,
    registers: {
      ...baseRegs,
      RAX: fmt64(sum),
      RBX: fmt64(0x99990001),
      R10: fmt64(0x12345678),
      R11: fmt64(0x87654321),
      R12: fmt64(0x99990002),
      RBP: fmt64(0x7fffffffe0f0n),
      RSP: fmt64(0x7fffffffe0e0n),
    },
    stackFrame: phase2.stackFrame,
  };

  const phase4: CallingConventionPhase = {
    phase: 4,
    title: '5. Callee Epilogue Restores Callee-Saved & RET',
    asmLine: 'POP R12; POP RBX; POP RBP; RET',
    explanation:
      'RBX, R12, and RBP are popped back to their exact caller values while RAX returns the result. Caller-Saved scratch (R10, R11) remain modified.',
    rspHex: fmt64(0x7fffffffe100n),
    stackAligned16: true,
    registers: {
      ...baseRegs,
      RAX: fmt64(sum),
      R10: fmt64(0x12345678),
      R11: fmt64(0x87654321),
    },
    stackFrame: [
      { addr: '0x7FFFFFFFE100', val: 'Caller Frame Top', note: 'Restored 16-byte alignment' },
    ],
  };

  return [phase0, phase1, phase2, phase3, phase4];
}

export interface PipelineInstructionSpec {
  id: number;
  text: string;
  destReg: string | null;
  srcRegs: string[];
  isLoad: boolean;
  isBranchMispredict?: boolean;
  flushedAfterBranch?: boolean;
}

export interface PipelinePreset {
  id: string;
  title: string;
  summary: string;
  instructions: PipelineInstructionSpec[];
}

export const PIPELINE_PRESETS: PipelinePreset[] = [
  {
    id: 'raw_load_use',
    title: 'Load-Use & ALU RAW Hazard',
    summary:
      'Demonstrates a Load-Use stall after MOV RAX, [RDI] followed by back-to-back ALU RAW dependencies.',
    instructions: [
      { id: 1, text: 'MOV RAX, [RDI]', destReg: 'RAX', srcRegs: ['RDI'], isLoad: true },
      { id: 2, text: 'ADD RBX, RAX', destReg: 'RBX', srcRegs: ['RBX', 'RAX'], isLoad: false },
      { id: 3, text: 'SUB RCX, RBX', destReg: 'RCX', srcRegs: ['RCX', 'RBX'], isLoad: false },
      { id: 4, text: 'MOV RDX, RCX', destReg: 'RDX', srcRegs: ['RCX'], isLoad: false },
      { id: 5, text: 'INC R8', destReg: 'R8', srcRegs: ['R8'], isLoad: false },
    ],
  },
  {
    id: 'branch_flush',
    title: 'Branch Misprediction & Pipeline Flush',
    summary:
      'Speculative instructions fetched after JNZ RAX are squashed (FLUSH) when the branch resolves taken in EX.',
    instructions: [
      { id: 1, text: 'CMP RDI, 0', destReg: 'FLAGS', srcRegs: ['RDI'], isLoad: false },
      { id: 2, text: 'JZ TARGET', destReg: null, srcRegs: ['FLAGS'], isLoad: false, isBranchMispredict: true },
      { id: 3, text: 'ADD RAX, 1  (speculative)', destReg: 'RAX', srcRegs: ['RAX'], isLoad: false, flushedAfterBranch: true },
      { id: 4, text: 'MOV RSI, 2  (speculative)', destReg: 'RSI', srcRegs: [], isLoad: false, flushedAfterBranch: true },
      { id: 5, text: 'TARGET: XOR RAX, RAX', destReg: 'RAX', srcRegs: [], isLoad: false },
    ],
  },
  {
    id: 'abi_epilogue',
    title: 'Clean Throughput (Minimal Hazards)',
    summary: 'Independent register-to-register SysV operations achieving near-1.0 IPC steady state.',
    instructions: [
      { id: 1, text: 'MOV RAX, RDI', destReg: 'RAX', srcRegs: ['RDI'], isLoad: false },
      { id: 2, text: 'MOV RBX, RSI', destReg: 'RBX', srcRegs: ['RSI'], isLoad: false },
      { id: 3, text: 'ADD RAX, RDX', destReg: 'RAX', srcRegs: ['RAX', 'RDX'], isLoad: false },
      { id: 4, text: 'SUB RBX, RCX', destReg: 'RBX', srcRegs: ['RBX', 'RCX'], isLoad: false },
      { id: 5, text: 'ADD RAX, RBX', destReg: 'RAX', srcRegs: ['RAX', 'RBX'], isLoad: false },
    ],
  },
];

export interface PipelineScheduleResult {
  totalCycles: number;
  stallCycles: number;
  flushedInstructions: number;
  retiredInstructions: number;
  ipc: number;
  grid: Record<number, Record<number, PipelineStageCode>>; // instrIndex -> cycle (1-based) -> stage
}

export function simulate5StagePipeline(
  instructions: PipelineInstructionSpec[],
  forwardingEnabled: boolean
): PipelineScheduleResult {
  const grid: Record<number, Record<number, PipelineStageCode>> = {};
  const stages: PipelineStageCode[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];

  let stallCycles = 0;
  let flushedInstructions = 0;
  let retiredInstructions = 0;

  let prevIfCycle = 0;
  let prevExCycle = 0;
  let prevMemCycle = 0;
  let prevWbCycle = 0;
  let prevDest: string | null = null;
  let prevIsLoad = false;
  let branchResolvedExCycle = -1;

  instructions.forEach((inst, idx) => {
    grid[idx] = {};

    if (inst.flushedAfterBranch && branchResolvedExCycle > 0) {
      const startIf = prevIfCycle + 1;
      for (let c = startIf; c <= branchResolvedExCycle; c++) {
        grid[idx][c] = c === branchResolvedExCycle ? 'FLUSH' : stages[c - startIf] ?? 'FLUSH';
      }
      prevIfCycle = startIf;
      flushedInstructions += 1;
      return;
    }

    let ifCycle = prevIfCycle + 1;
    if (branchResolvedExCycle > 0 && !inst.flushedAfterBranch) {
      ifCycle = Math.max(ifCycle, branchResolvedExCycle + 1);
      branchResolvedExCycle = -1;
    }
    const idCycle = ifCycle + 1;

    // Determine RAW stall on previous instruction
    let neededExCycle = idCycle + 1;
    const hasRaw = prevDest !== null && inst.srcRegs.includes(prevDest);
    if (hasRaw) {
      if (forwardingEnabled) {
        // Load-use requires 1 stall bubble (MEM -> EX forwarding); ALU->ALU needs 0 stalls (EX -> EX)
        if (prevIsLoad) {
          neededExCycle = Math.max(neededExCycle, prevMemCycle + 1);
        } else {
          neededExCycle = Math.max(neededExCycle, prevExCycle + 1);
        }
      } else {
        // Without forwarding, must wait until previous instruction completes WB
        neededExCycle = Math.max(neededExCycle, prevWbCycle + 1);
      }
    }

    const stallsForInst = Math.max(0, neededExCycle - (idCycle + 1));
    stallCycles += stallsForInst;

    grid[idx][ifCycle] = 'IF';
    grid[idx][idCycle] = 'ID';
    for (let s = 1; s <= stallsForInst; s++) {
      grid[idx][idCycle + s] = 'STALL';
    }

    const exCycle = neededExCycle;
    const memCycle = exCycle + 1;
    const wbCycle = exCycle + 2;

    grid[idx][exCycle] = 'EX';
    grid[idx][memCycle] = 'MEM';
    grid[idx][wbCycle] = 'WB';

    retiredInstructions += 1;
    prevIfCycle = ifCycle;
    prevExCycle = exCycle;
    prevMemCycle = memCycle;
    prevWbCycle = wbCycle;
    prevDest = inst.destReg;
    prevIsLoad = inst.isLoad;

    if (inst.isBranchMispredict) {
      branchResolvedExCycle = exCycle;
    }
  });

  let totalCycles = 1;
  Object.values(grid).forEach((row) => {
    Object.keys(row).forEach((cStr) => {
      totalCycles = Math.max(totalCycles, Number(cStr));
    });
  });

  const ipc = totalCycles > 0 ? retiredInstructions / totalCycles : 0;

  return {
    totalCycles,
    stallCycles,
    flushedInstructions,
    retiredInstructions,
    ipc,
    grid,
  };
}

export interface BranchHistoryEntry {
  step: number;
  stateBefore: string;
  predictedTaken: boolean;
  actualTaken: boolean;
  correct: boolean;
  stateAfter: string;
  penaltyCycles: number;
}

export interface BranchSimulationResult {
  history: BranchHistoryEntry[];
  finalStateCode: number; // 0..3 for 2-bit, 0..1 for 1-bit
  accuracyPct: number;
  totalPenaltyCycles: number;
  correctCount: number;
}

const TWO_BIT_LABELS = ['SNT (00)', 'WNT (01)', 'WT (10)', 'ST (11)'];

export function simulateBranchPredictor(
  predictor: BranchPredictorType,
  outcomes: boolean[],
  mispredictPenalty = 3
): BranchSimulationResult {
  let state = predictor === 'two_bit' ? 2 : predictor === 'one_bit' ? 1 : 0; // Start WT (10) or Taken (1)
  const history: BranchHistoryEntry[] = [];
  let correctCount = 0;
  let totalPenaltyCycles = 0;

  outcomes.forEach((actualTaken, i) => {
    let predictedTaken = false;
    let stateBefore = '';
    let stateAfter = '';

    if (predictor === 'static_nt') {
      predictedTaken = false;
      stateBefore = 'Always NT';
      stateAfter = 'Always NT';
    } else if (predictor === 'one_bit') {
      predictedTaken = state === 1;
      stateBefore = state === 1 ? 'Taken (1)' : 'Not-Taken (0)';
      state = actualTaken ? 1 : 0;
      stateAfter = state === 1 ? 'Taken (1)' : 'Not-Taken (0)';
    } else {
      predictedTaken = state >= 2;
      stateBefore = TWO_BIT_LABELS[state];
      if (actualTaken) {
        state = Math.min(3, state + 1);
      } else {
        state = Math.max(0, state - 1);
      }
      stateAfter = TWO_BIT_LABELS[state];
    }

    const correct = predictedTaken === actualTaken;
    if (correct) correctCount += 1;
    const penaltyCycles = correct ? 0 : mispredictPenalty;
    totalPenaltyCycles += penaltyCycles;

    history.push({
      step: i + 1,
      stateBefore,
      predictedTaken,
      actualTaken,
      correct,
      stateAfter,
      penaltyCycles,
    });
  });

  const accuracyPct = outcomes.length > 0 ? (correctCount / outcomes.length) * 100 : 100;

  return {
    history,
    finalStateCode: state,
    accuracyPct,
    totalPenaltyCycles,
    correctCount,
  };
}

export const BRANCH_PATTERN_PRESETS: { id: string; label: string; outcomes: boolean[] }[] = [
  {
    id: 'nested_loop',
    label: 'Loop 4× + Exit (×2): T,T,T,T,NT, T,T,T,T,NT',
    outcomes: [true, true, true, true, false, true, true, true, true, false],
  },
  {
    id: 'alternating',
    label: 'Alternating Branch: T,NT,T,NT,T,NT,T,NT',
    outcomes: [true, false, true, false, true, false, true, false],
  },
  {
    id: 'mostly_taken',
    label: 'Hot Loop w/ Rare Glitch: T,T,NT,T,T,T,NT,T,T,T',
    outcomes: [true, true, false, true, true, true, false, true, true, true],
  },
];
