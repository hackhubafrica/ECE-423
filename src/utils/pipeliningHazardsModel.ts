export type HazardMitigationMode = 'manual_nop' | 'interlock_stall' | 'forwarding';
export type BranchResolutionStage = 'ID' | 'EX';

export type HazardStageCode = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'STALL' | 'FLUSH' | 'NOP';

export interface HazardInstruction {
  uid: string;
  opcode: string;
  asm: string;
  destReg: string | null;
  srcRegs: string[];
  isLoad?: boolean;
  isStore?: boolean;
  isBranch?: boolean;
  branchTaken?: boolean;
  branchTargetLabel?: string;
  label?: string;
  isNop?: boolean;
  /** Simplified deterministic computation to reveal stale-read corruption */
  computeDesc: string;
}

export interface HazardScenarioPreset {
  id: string;
  title: string;
  category: 'Data Hazard' | 'Control Hazard' | 'Combined Hazards';
  summary: string;
  goalHint: string;
  initialRegs: Record<string, number>;
  instructions: HazardInstruction[];
}

export interface DetectedConflict {
  id: string;
  kind: 'RAW' | 'LOAD_USE' | 'CONTROL';
  severity: 'error' | 'resolved_nop' | 'resolved_fwd' | 'stalled';
  producerIdx: number;
  consumerIdx: number;
  registerOrTarget: string;
  cycle: number;
  nopsNeededWithoutFwd: number;
  nopsNeededWithFwd: number;
  message: string;
}

export interface PipelineCellInfo {
  stage: HazardStageCode;
  hasHazard?: boolean;
  hazardKind?: 'RAW' | 'LOAD_USE' | 'CONTROL';
  forwardedFrom?: {
    producerUid: string;
    producerAsm: string;
    fromStage: 'MEM' | 'WB';
    reg: string;
  };
}

export interface CycleSnapshot {
  cycle: number; // 1-indexed
  stages: {
    IF: { uid: string; asm: string; isNop?: boolean; note?: string } | null;
    ID: { uid: string; asm: string; isNop?: boolean; note?: string } | null;
    EX: { uid: string; asm: string; isNop?: boolean; note?: string } | null;
    MEM: { uid: string; asm: string; isNop?: boolean; note?: string } | null;
    WB: { uid: string; asm: string; isNop?: boolean; note?: string } | null;
  };
  forwardingPaths: {
    fromStage: 'EX/MEM' | 'MEM/WB';
    reg: string;
    toAsm: string;
  }[];
  activeAlerts: string[];
  pipelineRegs: Record<string, number>;
  architecturalRegs: Record<string, number>;
}

export interface HazardSimulationResult {
  totalCycles: number;
  committedCount: number;
  nopCount: number;
  stallCount: number;
  flushCount: number;
  unresolvedHazards: number;
  cpi: number;
  /** cells[rowIdx][cycleIdx (0-based)] */
  cells: (PipelineCellInfo | null)[][];
  conflicts: DetectedConflict[];
  snapshots: CycleSnapshot[];
  finalPipelineRegs: Record<string, number>;
  finalArchitecturalRegs: Record<string, number>;
}

const BASE_REGS: Record<string, number> = {
  R0: 0,
  R1: 4,
  R2: 10,
  R3: 6,
  R4: 2,
  R5: 8,
  R6: 12,
  R7: 3,
  R8: 1,
  FLAGS: 0,
};

export const HAZARD_SCENARIOS: HazardScenarioPreset[] = [
  {
    id: 'raw_alu_chain',
    title: '1. Back-to-Back RAW Data Hazard',
    category: 'Data Hazard',
    summary:
      'ADD writes R1 in WB (Cycle 5), while SUB and AND immediately read R1 in ID/EX. Without forwarding, stale values of R1 are read unless 2 NOPs separate ADD and SUB.',
    goalHint:
      'In Manual NOP Mode, inject 2 NOPs right after ADD R1, R2, R3 so R1 commits to WB before SUB reads it.',
    initialRegs: { ...BASE_REGS },
    instructions: [
      {
        uid: 'raw-1',
        opcode: 'ADD',
        asm: 'ADD R1, R2, R3',
        destReg: 'R1',
        srcRegs: ['R2', 'R3'],
        computeDesc: 'R1 <- R2 + R3 (10 + 6 = 16)',
      },
      {
        uid: 'raw-2',
        opcode: 'SUB',
        asm: 'SUB R4, R1, R5',
        destReg: 'R4',
        srcRegs: ['R1', 'R5'],
        computeDesc: 'R4 <- R1 - R5 (16 - 8 = 8)',
      },
      {
        uid: 'raw-3',
        opcode: 'AND',
        asm: 'AND R6, R1, R7',
        destReg: 'R6',
        srcRegs: ['R1', 'R7'],
        computeDesc: 'R6 <- R1 & R7 (16 & 3 = 0)',
      },
      {
        uid: 'raw-4',
        opcode: 'OR',
        asm: 'OR  R8, R4, R2',
        destReg: 'R8',
        srcRegs: ['R4', 'R2'],
        computeDesc: 'R8 <- R4 | R2 (8 | 10 = 10)',
      },
    ],
  },
  {
    id: 'load_use_hazard',
    title: '2. Load-Use Memory Data Hazard',
    category: 'Data Hazard',
    summary:
      'LDR only receives memory data at the end of MEM (Cycle 4). Even with EX/MEM forwarding enabled, an immediately following ADD needs 1 cycle of separation.',
    goalHint:
      'Try Forwarding Mode vs Manual NOP Mode: 1 NOP fixes Load-Use with forwarding; 2 NOPs are required with no forwarding.',
    initialRegs: { ...BASE_REGS },
    instructions: [
      {
        uid: 'lu-1',
        opcode: 'LDR',
        asm: 'LDR R1, [R0, #4]',
        destReg: 'R1',
        srcRegs: ['R0'],
        isLoad: true,
        computeDesc: 'R1 <- Mem[4] (24)',
      },
      {
        uid: 'lu-2',
        opcode: 'ADD',
        asm: 'ADD R2, R1, R3',
        destReg: 'R2',
        srcRegs: ['R1', 'R3'],
        computeDesc: 'R2 <- R1 + R3 (24 + 6 = 30)',
      },
      {
        uid: 'lu-3',
        opcode: 'SUB',
        asm: 'SUB R4, R2, R7',
        destReg: 'R4',
        srcRegs: ['R2', 'R7'],
        computeDesc: 'R4 <- R2 - R7 (30 - 3 = 27)',
      },
      {
        uid: 'lu-4',
        opcode: 'MOV',
        asm: 'MOV R8, R4',
        destReg: 'R8',
        srcRegs: ['R4'],
        computeDesc: 'R8 <- R4 (27)',
      },
    ],
  },
  {
    id: 'control_branch_hazard',
    title: '3. Control Hazard (Taken Branch & Squash)',
    category: 'Control Hazard',
    summary:
      'BEQ TARGET jumps when FLAGS == 0, but sequential instructions after BEQ are speculatively fetched into IF/ID before the branch resolves.',
    goalHint:
      'Switch branch resolution between ID (1 delay slot) and EX (2 delay slots), or inject NOP delay slots after BEQ so wrong-path instructions are never fetched.',
    initialRegs: { ...BASE_REGS, R1: 10, R2: 10 },
    instructions: [
      {
        uid: 'ctrl-1',
        opcode: 'CMP',
        asm: 'CMP R1, R2',
        destReg: 'FLAGS',
        srcRegs: ['R1', 'R2'],
        computeDesc: 'FLAGS <- (R1 == R2 ? 1 : 0)',
      },
      {
        uid: 'ctrl-2',
        opcode: 'BEQ',
        asm: 'BEQ TARGET',
        destReg: null,
        srcRegs: ['FLAGS'],
        isBranch: true,
        branchTaken: true,
        branchTargetLabel: 'TARGET',
        computeDesc: 'Branch to TARGET if FLAGS == 1',
      },
      {
        uid: 'ctrl-3',
        opcode: 'ADD',
        asm: 'ADD R3, R3, #99',
        destReg: 'R3',
        srcRegs: ['R3'],
        computeDesc: 'Wrong-path fall-through (should NOT execute)',
      },
      {
        uid: 'ctrl-4',
        opcode: 'SUB',
        asm: 'SUB R4, R4, #50',
        destReg: 'R4',
        srcRegs: ['R4'],
        computeDesc: 'Wrong-path fall-through #2 (should NOT execute)',
      },
      {
        uid: 'ctrl-5',
        opcode: 'MOV',
        asm: 'TARGET: MOV R5, #42',
        label: 'TARGET',
        destReg: 'R5',
        srcRegs: [],
        computeDesc: 'R5 <- 42 (Branch target)',
      },
    ],
  },
  {
    id: 'combined_hazards',
    title: '4. Combined Load-Use + Branch Hazard',
    category: 'Combined Hazards',
    summary:
      'A classic microprocessor exam trace: LDR loads R1, CMP immediately tests R1, and BNE branches around a guarded arithmetic update.',
    goalHint:
      'Resolve the Load-Use hazard between LDR and CMP, then handle the RAW dependency on FLAGS + branch control shadow after BNE.',
    initialRegs: { ...BASE_REGS },
    instructions: [
      {
        uid: 'comb-1',
        opcode: 'LDR',
        asm: 'LDR R1, [R0, #8]',
        destReg: 'R1',
        srcRegs: ['R0'],
        isLoad: true,
        computeDesc: 'R1 <- Mem[8] (24)',
      },
      {
        uid: 'comb-2',
        opcode: 'CMP',
        asm: 'CMP R1, #0',
        destReg: 'FLAGS',
        srcRegs: ['R1'],
        computeDesc: 'FLAGS <- (R1 != 0 ? 1 : 0)',
      },
      {
        uid: 'comb-3',
        opcode: 'BNE',
        asm: 'BNE SKIP',
        destReg: null,
        srcRegs: ['FLAGS'],
        isBranch: true,
        branchTaken: true,
        branchTargetLabel: 'SKIP',
        computeDesc: 'Branch to SKIP if FLAGS == 1',
      },
      {
        uid: 'comb-4',
        opcode: 'ADD',
        asm: 'ADD R6, R6, #1',
        destReg: 'R6',
        srcRegs: ['R6'],
        computeDesc: 'Wrong-path update to R6',
      },
      {
        uid: 'comb-5',
        opcode: 'MOV',
        asm: 'SKIP: MOV R7, R1',
        label: 'SKIP',
        destReg: 'R7',
        srcRegs: ['R1'],
        computeDesc: 'R7 <- R1 (24)',
      },
    ],
  },
];

export function createNopInstruction(counter: number): HazardInstruction {
  return {
    uid: `nop-${Date.now()}-${counter}-${Math.random().toString(36).slice(2, 6)}`,
    opcode: 'NOP',
    asm: 'NOP (Bubble)',
    destReg: null,
    srcRegs: [],
    isNop: true,
    computeDesc: 'No operation — 1 cycle pipeline spacer',
  };
}

function evalInstructionValue(
  inst: HazardInstruction,
  regs: Record<string, number>
): number | null {
  if (inst.isNop || inst.isBranch) return null;
  if (inst.opcode === 'LDR') {
    return 24;
  }
  if (inst.opcode === 'ADD') {
    if (inst.asm.includes('#99')) return (regs.R3 ?? 0) + 99;
    if (inst.asm.includes('#1')) return (regs.R6 ?? 0) + 1;
    const s0 = regs[inst.srcRegs[0]] ?? 0;
    const s1 = regs[inst.srcRegs[1]] ?? 0;
    return s0 + s1;
  }
  if (inst.opcode === 'SUB') {
    if (inst.asm.includes('#50')) return (regs.R4 ?? 0) - 50;
    const s0 = regs[inst.srcRegs[0]] ?? 0;
    const s1 = regs[inst.srcRegs[1]] ?? 0;
    return s0 - s1;
  }
  if (inst.opcode === 'AND') {
    const s0 = regs[inst.srcRegs[0]] ?? 0;
    const s1 = regs[inst.srcRegs[1]] ?? 0;
    return s0 & s1;
  }
  if (inst.opcode === 'OR') {
    const s0 = regs[inst.srcRegs[0]] ?? 0;
    const s1 = regs[inst.srcRegs[1]] ?? 0;
    return s0 | s1;
  }
  if (inst.opcode === 'MOV') {
    if (inst.asm.includes('#42')) return 42;
    const s0 = inst.srcRegs[0];
    return s0 ? regs[s0] ?? 0 : 0;
  }
  if (inst.opcode === 'CMP') {
    if (inst.asm.includes('#0')) {
      return (regs[inst.srcRegs[0]] ?? 0) !== 0 ? 1 : 0;
    }
    const s0 = regs[inst.srcRegs[0]] ?? 0;
    const s1 = regs[inst.srcRegs[1]] ?? 0;
    return s0 === s1 ? 1 : 0;
  }
  return null;
}

/**
 * Simulates a classic 5-stage RISC/x86-style in-order pipeline (IF, ID, EX, MEM, WB)
 * supporting three modes:
 * - manual_nop: no hardware interlocks or forwarding; RAW hazards cause stale reads unless user injects NOPs.
 * - interlock_stall: hardware stalls consumer in ID until producer completes WB.
 * - forwarding: EX/MEM & MEM/WB forwarding bypasses ALU RAW dependencies; 1-cycle stall only for Load-Use.
 */
export function simulatePipelineHazards(
  instructions: HazardInstruction[],
  initialRegs: Record<string, number>,
  mode: HazardMitigationMode,
  branchResolveStage: BranchResolutionStage
): HazardSimulationResult {
  const n = instructions.length;
  if (n === 0) {
    return {
      totalCycles: 0,
      committedCount: 0,
      nopCount: 0,
      stallCount: 0,
      flushCount: 0,
      unresolvedHazards: 0,
      cpi: 1,
      cells: [],
      conflicts: [],
      snapshots: [],
      finalPipelineRegs: { ...initialRegs },
      finalArchitecturalRegs: { ...initialRegs },
    };
  }

  // 1. Compute golden architectural reference (skipping wrong-path instructions after taken branch)
  const archRegs: Record<string, number> = { ...initialRegs };
  const skippedByBranch = new Set<number>();
  for (let i = 0; i < n; i++) {
    const inst = instructions[i];
    if (skippedByBranch.has(i) || inst.isNop) continue;
    const val = evalInstructionValue(inst, archRegs);
    if (inst.destReg && val !== null) {
      archRegs[inst.destReg] = val;
    }
    if (inst.isBranch && inst.branchTaken && inst.branchTargetLabel) {
      const targetIdx = instructions.findIndex((item) => item.label === inst.branchTargetLabel);
      if (targetIdx > i) {
        for (let k = i + 1; k < targetIdx; k++) {
          skippedByBranch.add(k);
        }
      }
    }
  }

  // 2. Schedule each instruction across cycles
  // Track stage per instruction index per cycle (0-indexed cycles)
  const stageSchedule: Map<number, HazardStageCode[]> = new Map();
  for (let i = 0; i < n; i++) {
    stageSchedule.set(i, []);
  }

  // Track cycle when each instruction enters IF, ID, EX, MEM, WB (1-indexed cycles)
  const wbCycle: (number | null)[] = new Array(n).fill(null);
  const memCycle: (number | null)[] = new Array(n).fill(null);
  const exCycle: (number | null)[] = new Array(n).fill(null);
  const idCycle: (number | null)[] = new Array(n).fill(null);
  const ifCycle: (number | null)[] = new Array(n).fill(null);
  const flushedRow = new Set<number>();

  // First pass: determine IF..WB cycle numbers with branch-delay & hazard scheduling
  // Determine which instructions fall inside a taken branch's control shadow
  const branchResolvesAtOffset = branchResolveStage === 'ID' ? 1 : 2; // relative to branch IF cycle
  const branchInfoMap = new Map<
    number,
    { branchIdx: number; targetIdx: number; branchIfCycle: number; resolveCycle: number }
  >();

  let nextIfCycle = 1;
  const conflicts: DetectedConflict[] = [];
  const hazardCells = new Map<string, PipelineCellInfo>(); // key: `${row}:${cycle1}`

  for (let i = 0; i < n; i++) {
    const inst = instructions[i];

    // Check if this instruction is in the shadow of an earlier taken branch
    const shadowInfo = branchInfoMap.get(i);
    if (shadowInfo) {
      // Only enters IF if its fetch cycle <= resolveCycle
      const fetchAt = nextIfCycle;
      if (fetchAt <= shadowInfo.resolveCycle) {
        ifCycle[i] = fetchAt;
        if (inst.isNop) {
          stageSchedule.set(i, ['NOP']);
          conflicts.push({
            id: `ctrl-${shadowInfo.branchIdx}-${i}`,
            kind: 'CONTROL',
            severity: 'resolved_nop',
            producerIdx: shadowInfo.branchIdx,
            consumerIdx: i,
            registerOrTarget:
              shadowInfo.targetIdx >= 0
                ? instructions[shadowInfo.targetIdx].label || 'TARGET'
                : 'TARGET',
            cycle: fetchAt,
            nopsNeededWithoutFwd: 0,
            nopsNeededWithFwd: 0,
            message: `NOP delay slot at C${fetchAt} cleanly shields the pipeline while ${instructions[shadowInfo.branchIdx].asm} resolves at C${shadowInfo.resolveCycle}.`,
          });
          nextIfCycle = fetchAt + 1;
          continue;
        }

        // Non-NOP speculative instruction gets flushed once branch resolves!
        const stages: HazardStageCode[] = ['IF'];
        if (fetchAt + 1 <= shadowInfo.resolveCycle) {
          idCycle[i] = fetchAt + 1;
          stages.push('ID');
        }
        stages.push('FLUSH');
        flushedRow.add(i);
        stageSchedule.set(i, stages);
        hazardCells.set(`${i}:${fetchAt + stages.length - 1}`, {
          stage: 'FLUSH',
          hasHazard: true,
          hazardKind: 'CONTROL',
        });

        conflicts.push({
          id: `ctrl-${shadowInfo.branchIdx}-${i}`,
          kind: 'CONTROL',
          severity: mode === 'manual_nop' ? 'error' : 'stalled',
          producerIdx: shadowInfo.branchIdx,
          consumerIdx: i,
          registerOrTarget:
            shadowInfo.targetIdx >= 0
              ? instructions[shadowInfo.targetIdx].label || 'TARGET'
              : 'TARGET',
          cycle: shadowInfo.resolveCycle,
          nopsNeededWithoutFwd: Math.max(1, shadowInfo.resolveCycle - fetchAt + 1),
          nopsNeededWithFwd: Math.max(1, shadowInfo.resolveCycle - fetchAt + 1),
          message: `Control hazard: ${inst.asm} was speculatively fetched at C${fetchAt} after ${instructions[shadowInfo.branchIdx].asm} and flushed at C${shadowInfo.resolveCycle}. Inject NOP delay slots after the branch.`,
        });

        nextIfCycle = fetchAt + 1;
        continue;
      } else {
        // Branch already resolved before this non-target fall-through was fetched -> skipped cleanly!
        flushedRow.add(i);
        stageSchedule.set(i, []);
        continue;
      }
    }

    // If instruction i is the branch target of an earlier taken branch, it cannot be fetched until resolveCycle + 1
    for (const info of branchInfoMap.values()) {
      if (info.targetIdx === i) {
        nextIfCycle = Math.max(nextIfCycle, info.resolveCycle + 1);
        break;
      }
    }

    // Normal (or NOP) instruction enters IF at nextIfCycle
    const myIf = nextIfCycle;
    const myId = myIf + 1;
    let myEx = myId + 1;
    let stallsInserted = 0;

    // Inspect dependencies with prior non-flushed, non-NOP producers
    if (!inst.isNop && inst.srcRegs.length > 0) {
      for (let p = i - 1; p >= 0; p--) {
        if (flushedRow.has(p)) continue;
        const prod = instructions[p];
        if (prod.isNop || !prod.destReg) continue;
        if (!inst.srcRegs.includes(prod.destReg)) continue;

        const pWb = wbCycle[p];
        const pMem = memCycle[p];
        const pEx = exCycle[p];
        if (pWb === null || pMem === null || pEx === null) continue;

        const isLoadUse = Boolean(prod.isLoad);
        const neededExWithoutFwd = pWb + 1;
        const neededExWithFwd = isLoadUse ? pMem + 1 : pEx + 1;

        if (mode === 'manual_nop') {
          if (myEx < neededExWithoutFwd) {
            const gapCycles = neededExWithoutFwd - myEx;
            conflicts.push({
              id: `raw-${p}-${i}`,
              kind: isLoadUse ? 'LOAD_USE' : 'RAW',
              severity: 'error',
              producerIdx: p,
              consumerIdx: i,
              registerOrTarget: prod.destReg,
              cycle: myEx,
              nopsNeededWithoutFwd: gapCycles,
              nopsNeededWithFwd: isLoadUse ? Math.max(0, pMem + 1 - myEx) : 0,
              message: `${isLoadUse ? 'Load-Use' : 'RAW'} hazard on ${prod.destReg}: ${inst.asm} enters EX at C${myEx} before ${prod.asm} writes ${prod.destReg} at C${pWb}. Inject ${gapCycles} NOP${gapCycles > 1 ? 's' : ''} between them.`,
            });
            hazardCells.set(`${i}:${myEx}`, {
              stage: 'EX',
              hasHazard: true,
              hazardKind: isLoadUse ? 'LOAD_USE' : 'RAW',
            });
          } else {
            const nopsBetween = instructions
              .slice(p + 1, i)
              .filter((x) => x.isNop).length;
            if (nopsBetween > 0) {
              conflicts.push({
                id: `resolved-${p}-${i}`,
                kind: isLoadUse ? 'LOAD_USE' : 'RAW',
                severity: 'resolved_nop',
                producerIdx: p,
                consumerIdx: i,
                registerOrTarget: prod.destReg,
                cycle: myEx,
                nopsNeededWithoutFwd: 0,
                nopsNeededWithFwd: 0,
                message: `Resolved with NOPs: ${prod.destReg} written by ${prod.asm} at C${pWb} before ${inst.asm} executes at C${myEx}.`,
              });
            }
          }
        } else if (mode === 'interlock_stall') {
          if (myEx < neededExWithoutFwd) {
            const extra = neededExWithoutFwd - myEx;
            stallsInserted = Math.max(stallsInserted, extra);
            conflicts.push({
              id: `stall-${p}-${i}`,
              kind: isLoadUse ? 'LOAD_USE' : 'RAW',
              severity: 'stalled',
              producerIdx: p,
              consumerIdx: i,
              registerOrTarget: prod.destReg,
              cycle: myId,
              nopsNeededWithoutFwd: extra,
              nopsNeededWithFwd: isLoadUse ? 1 : 0,
              message: `Hardware interlock stalled ${inst.asm} for ${extra} cycle${extra > 1 ? 's' : ''} waiting on ${prod.destReg} from ${prod.asm} (WB at C${pWb}).`,
            });
          }
        } else {
          // forwarding mode
          if (myEx < neededExWithFwd) {
            const extra = neededExWithFwd - myEx;
            stallsInserted = Math.max(stallsInserted, extra);
            conflicts.push({
              id: `fwd-stall-${p}-${i}`,
              kind: 'LOAD_USE',
              severity: 'stalled',
              producerIdx: p,
              consumerIdx: i,
              registerOrTarget: prod.destReg,
              cycle: myId,
              nopsNeededWithoutFwd: neededExWithoutFwd - myEx,
              nopsNeededWithFwd: extra,
              message: `Load-Use hazard on ${prod.destReg}: forwarding from MEM still incurs 1 stall cycle after ${prod.asm} unless 1 NOP is inserted.`,
            });
          } else if (myEx < neededExWithoutFwd) {
            const fromStage: 'MEM' | 'WB' = myEx === pEx + 1 ? 'MEM' : 'WB';
            conflicts.push({
              id: `fwd-${p}-${i}`,
              kind: isLoadUse ? 'LOAD_USE' : 'RAW',
              severity: 'resolved_fwd',
              producerIdx: p,
              consumerIdx: i,
              registerOrTarget: prod.destReg,
              cycle: myEx,
              nopsNeededWithoutFwd: neededExWithoutFwd - myEx,
              nopsNeededWithFwd: 0,
              message: `EX bypass forwarded ${prod.destReg} from ${prod.asm} (${fromStage}/WB pipeline register) into ${inst.asm} EX at C${myEx} — zero stall.`,
            });
            hazardCells.set(`${i}:${myEx}`, {
              stage: 'EX',
              forwardedFrom: {
                producerUid: prod.uid,
                producerAsm: prod.asm,
                fromStage,
                reg: prod.destReg,
              },
            });
          }
        }
        // Only bind to most recent producer of this register
        break;
      }
    }

    myEx += stallsInserted;
    const myMem = myEx + 1;
    const myWb = myMem + 1;

    ifCycle[i] = myIf;
    idCycle[i] = myId;
    exCycle[i] = myEx;
    memCycle[i] = myMem;
    wbCycle[i] = myWb;

    const seq: HazardStageCode[] = inst.isNop
      ? ['NOP', 'NOP', 'NOP', 'NOP', 'NOP']
      : ['IF', 'ID'];
    for (let s = 0; s < stallsInserted; s++) {
      seq.push('STALL');
    }
    if (!inst.isNop) {
      seq.push('EX', 'MEM', 'WB');
    }
    stageSchedule.set(i, seq);

    // If this is a taken branch, mark fall-through instructions up to targetLabel
    if (inst.isBranch && inst.branchTaken && inst.branchTargetLabel) {
      const targetIdx = instructions.findIndex((item) => item.label === inst.branchTargetLabel);
      if (targetIdx > i) {
        const resolveAt = branchResolveStage === 'ID' ? myId : myEx;
        for (let k = i + 1; k < targetIdx; k++) {
          branchInfoMap.set(k, {
            branchIdx: i,
            targetIdx,
            branchIfCycle: myIf,
            resolveCycle: resolveAt,
          });
        }
      }
    }

    // Next instruction can enter IF 1 cycle after current ID cleared (i.e. myIf + 1 + stallsInserted)
    nextIfCycle = myIf + 1 + stallsInserted;
  }

  // Ensure target instructions right after shadow wait for branch resolveCycle + 1
  // (Handled cleanly because any instruction inside branchInfoMap advances nextIfCycle by 1; if total shadow instructions < resolveCycle, bump target)
  let totalCycles = 0;
  for (let i = 0; i < n; i++) {
    const start = ifCycle[i];
    const seq = stageSchedule.get(i) ?? [];
    if (start !== null && seq.length > 0) {
      totalCycles = Math.max(totalCycles, start + seq.length - 1);
    }
  }

  // Build cells matrix
  const cells: (PipelineCellInfo | null)[][] = Array.from({ length: n }, () =>
    Array.from({ length: totalCycles }, () => null)
  );

  let nopCount = 0;
  let stallCount = 0;
  let flushCount = 0;
  let committedCount = 0;

  for (let i = 0; i < n; i++) {
    const start = ifCycle[i];
    const seq = stageSchedule.get(i) ?? [];
    if (start === null || seq.length === 0) continue;
    if (instructions[i].isNop) nopCount++;
    else if (!flushedRow.has(i)) committedCount++;

    seq.forEach((stage, offset) => {
      const c1 = start + offset;
      if (stage === 'STALL') stallCount++;
      if (stage === 'FLUSH') flushCount++;
      const override = hazardCells.get(`${i}:${c1}`);
      cells[i][c1 - 1] = override
        ? { ...override, stage }
        : { stage };
    });
  }

  // 3. Build cycle-by-cycle register snapshots & pipeline execution trace
  const pipeRegs: Record<string, number> = { ...initialRegs };
  const archStepRegs: Record<string, number> = { ...initialRegs };
  const capturedWrongReads = new Map<number, Record<string, number>>();
  const snapshots: CycleSnapshot[] = [];

  for (let c = 1; c <= totalCycles; c++) {
    // Update register values at WB (1st half) or EX stale read capture
    for (let i = 0; i < n; i++) {
      if (flushedRow.has(i)) continue;
      const inst = instructions[i];
      if (inst.isNop) continue;

      // Capture operands when entering ID/EX for pipeline simulation
      if (exCycle[i] === c) {
        capturedWrongReads.set(i, { ...pipeRegs });
        // In forwarding mode, apply available forwarded values into capturedWrongReads
        if (mode === 'forwarding') {
          const cell = cells[i][c - 1];
          if (cell?.forwardedFrom) {
            const pIdx = instructions.findIndex((x) => x.uid === cell.forwardedFrom!.producerUid);
            if (pIdx >= 0) {
              const pCaptured = capturedWrongReads.get(pIdx) ?? pipeRegs;
              const fwdVal = evalInstructionValue(instructions[pIdx], pCaptured);
              if (fwdVal !== null && instructions[pIdx].destReg) {
                capturedWrongReads.get(i)![instructions[pIdx].destReg!] = fwdVal;
              }
            }
          }
        }
      }

      if (wbCycle[i] === c && inst.destReg) {
        const readSnapshot = capturedWrongReads.get(i) ?? pipeRegs;
        const computed = evalInstructionValue(inst, readSnapshot);
        if (computed !== null) {
          pipeRegs[inst.destReg] = computed;
        }
        if (!skippedByBranch.has(i)) {
          const archVal = evalInstructionValue(inst, archStepRegs);
          if (archVal !== null) {
            archStepRegs[inst.destReg] = archVal;
          }
        }
      }
    }

    const findStage = (targetStage: HazardStageCode) => {
      for (let i = 0; i < n; i++) {
        const cell = cells[i][c - 1];
        if (cell && cell.stage === targetStage) {
          return {
            uid: instructions[i].uid,
            asm: instructions[i].asm,
            isNop: instructions[i].isNop,
            note: cell.hasHazard
              ? `Hazard (${cell.hazardKind})`
              : cell.forwardedFrom
              ? `Fwd ${cell.forwardedFrom.reg} from ${cell.forwardedFrom.fromStage}`
              : undefined,
          };
        }
      }
      return null;
    };

    const forwardingPaths: CycleSnapshot['forwardingPaths'] = [];
    const activeAlerts: string[] = [];
    for (let i = 0; i < n; i++) {
      const cell = cells[i][c - 1];
      if (!cell) continue;
      if (cell.forwardedFrom) {
        forwardingPaths.push({
          fromStage: cell.forwardedFrom.fromStage === 'MEM' ? 'EX/MEM' : 'MEM/WB',
          reg: cell.forwardedFrom.reg,
          toAsm: instructions[i].asm,
        });
      }
      if (cell.hasHazard) {
        activeAlerts.push(
          `${cell.hazardKind === 'CONTROL' ? 'Control Flush' : 'Stale Read Hazard'}: ${instructions[i].asm}`
        );
      }
      if (cell.stage === 'STALL') {
        activeAlerts.push(`Hardware Stall: ${instructions[i].asm} waiting in ID`);
      }
    }

    snapshots.push({
      cycle: c,
      stages: {
        IF: findStage('IF'),
        ID: findStage('ID'),
        EX: findStage('EX'),
        MEM: findStage('MEM'),
        WB: findStage('WB'),
      },
      forwardingPaths,
      activeAlerts,
      pipelineRegs: { ...pipeRegs },
      architecturalRegs: { ...archStepRegs },
    });
  }

  // Wait: what if a flushed instruction wasn't skipped in manual_nop? No, our model marks speculative wrong-path instructions as FLUSH in all modes if branch resolves in ID/EX, OR let's count unresolved RAW/LOAD_USE hazards + unpadded control flushes in manual_nop
  const unresolvedHazards = conflicts.filter((c) => c.severity === 'error').length;
  const effectiveInstructions = Math.max(1, committedCount);
  const cpi = Number((totalCycles / effectiveInstructions).toFixed(2));

  return {
    totalCycles,
    committedCount,
    nopCount,
    stallCount,
    flushCount,
    unresolvedHazards,
    cpi,
    cells,
    conflicts,
    snapshots,
    finalPipelineRegs: pipeRegs,
    finalArchitecturalRegs: archRegs,
  };
}
