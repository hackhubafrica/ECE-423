export interface Z80Flags {
  s: boolean;
  z: boolean;
  h: boolean;
  pv: boolean;
  n: boolean;
  c: boolean;
}

export interface Z80TraceLine {
  step: number;
  pc: number;
  instruction: string;
  tStatesDelta: number;
  note: string;
}

export interface Z80InstructionItem {
  lineNo: number;
  address: number;
  raw: string;
  mnemonic: string;
  args: string[];
  label?: string;
  tStates: number;
}

export interface Z80MachineState {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  h: number;
  l: number;
  ix: number;
  iy: number;
  sp: number;
  pc: number;
  flags: Z80Flags;
  iff1: boolean;
  iff2: boolean;
  im: 0 | 1 | 2;
  ram: Record<number, number>;
  portsIn: Record<number, number>;
  portsOut: Record<number, number>;
  tStates: number;
  stepCount: number;
  halted: boolean;
  error?: string;
  lastChangedRegs: string[];
  lastChangedMem: number[];
  trace: Z80TraceLine[];
}

export interface Z80Preset {
  id: string;
  title: string;
  courseTag: string;
  description: string;
  clockHz: number;
  initialMemory: Record<number, number>;
  initialPortsIn: Record<number, number>;
  watchAddresses: number[];
  source: string;
}

export function fmtHex(val: number, digits = 2): string {
  const mask = digits === 4 ? 0xffff : 0xff;
  return `${(val & mask).toString(16).toUpperCase().padStart(digits, '0')}H`;
}

export function parseZ80Number(token: string): number | null {
  const t = token.trim().toUpperCase();
  if (!t) return null;
  if (t.endsWith('H')) {
    const v = parseInt(t.slice(0, -1), 16);
    return Number.isFinite(v) ? v & 0xffff : null;
  }
  if (t.startsWith('0X')) {
    const v = parseInt(t.slice(2), 16);
    return Number.isFinite(v) ? v & 0xffff : null;
  }
  if (t.endsWith('B') && /^[01]+B$/.test(t)) {
    const v = parseInt(t.slice(0, -1), 2);
    return Number.isFinite(v) ? v & 0xffff : null;
  }
  if (/^-?\d+$/.test(t)) {
    const v = parseInt(t, 10);
    return Number.isFinite(v) ? v & 0xffff : null;
  }
  return null;
}

function splitOperands(opStr: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  for (const ch of opStr) {
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

export interface AssembledProgram {
  instructions: Z80InstructionItem[];
  labels: Record<string, number>;
  addrToIndex: Record<number, number>;
  errors: string[];
}

export function assembleZ80Source(source: string, origin = 0x0000): AssembledProgram {
  const lines = source.split(/\r?\n/);
  const labels: Record<string, number> = {};
  const instructions: Z80InstructionItem[] = [];
  const addrToIndex: Record<number, number> = {};
  const errors: string[] = [];
  let pc = origin;

  for (let i = 0; i < lines.length; i++) {
    const noComment = lines[i].split(';')[0].trim();
    if (!noComment) continue;

    let rest = noComment;
    let label: string | undefined;

    // Support both "LOOP:" and Exam Q1(d) style "LOOP."
    const colonMatch = rest.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*[:.]\s*(.*)$/);
    if (colonMatch) {
      label = colonMatch[1].toUpperCase();
      labels[label] = pc;
      rest = colonMatch[2].trim();
      if (!rest) continue;
    }

    const parts = rest.match(/^([A-Za-z]+)\s*(.*)$/);
    if (!parts) {
      errors.push(`Line ${i + 1}: Could not parse "${noComment}"`);
      continue;
    }

    const mnemonic = parts[1].toUpperCase();
    const args = parts[2] ? splitOperands(parts[2]) : [];

    if (mnemonic === 'ORG') {
      const orgVal = args[0] ? parseZ80Number(args[0]) : null;
      if (orgVal !== null) pc = orgVal;
      continue;
    }

    const tStates = estimateTStates(mnemonic, args);
    const item: Z80InstructionItem = {
      lineNo: i + 1,
      address: pc,
      raw: rest,
      mnemonic,
      args,
      label,
      tStates,
    };
    addrToIndex[pc] = instructions.length;
    instructions.push(item);
    pc = (pc + estimateByteSize(mnemonic, args)) & 0xffff;
  }

  return { instructions, labels, addrToIndex, errors };
}

function estimateByteSize(mnemonic: string, args: string[]): number {
  if (['JP', 'CALL'].includes(mnemonic)) return 3;
  if (['JR', 'DJNZ', 'IN', 'OUT'].includes(mnemonic)) return 2;
  if (mnemonic === 'LD') {
    const [dst, src] = args;
    if (
      ['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes((dst || '').toUpperCase()) &&
      !['HL', 'IX', 'IY', 'SP'].includes((src || '').toUpperCase())
    ) {
      return 3;
    }
    if ((dst || '').startsWith('(') || (src || '').startsWith('(')) {
      if (dst === '(HL)' || src === '(HL)' || dst === '(BC)' || src === '(BC)' || dst === '(DE)' || src === '(DE)') {
        return 1;
      }
      return 3;
    }
    if (src && parseZ80Number(src) !== null) return 2;
    return 1;
  }
  return 1;
}

function estimateTStates(mnemonic: string, args: string[]): number {
  switch (mnemonic) {
    case 'NOP':
    case 'HALT':
    case 'DI':
    case 'EI':
    case 'SCF':
    case 'CCF':
    case 'CPL':
    case 'EX':
      return 4;
    case 'DEC':
    case 'INC': {
      const t = (args[0] || '').toUpperCase();
      if (['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes(t)) return 6;
      if (t === '(HL)') return 11;
      return 4;
    }
    case 'LD': {
      const dst = (args[0] || '').toUpperCase();
      const src = (args[1] || '').toUpperCase();
      if (['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes(dst)) {
        return src === 'HL' ? 6 : 10;
      }
      if (dst === '(HL)' || src === '(HL)' || dst === '(BC)' || src === '(BC)' || dst === '(DE)' || src === '(DE)') {
        return src && parseZ80Number(src) !== null ? 10 : 7;
      }
      if (dst.startsWith('(') || src.startsWith('(')) return 13;
      if (parseZ80Number(src) !== null) return 7;
      return 4;
    }
    case 'PUSH':
      return 11;
    case 'POP':
      return 10;
    case 'ADD':
    case 'ADC':
    case 'SUB':
    case 'SBC':
    case 'AND':
    case 'OR':
    case 'XOR':
    case 'CP': {
      const a0 = (args[0] || '').toUpperCase();
      const a1 = (args[1] || '').toUpperCase();
      if (['HL', 'IX', 'IY'].includes(a0)) return 11;
      if (a0 === '(HL)' || a1 === '(HL)') return 7;
      if (parseZ80Number(a1 || a0) !== null) return 7;
      return 4;
    }
    case 'JP':
      return 10;
    case 'JR':
      return 12;
    case 'DJNZ':
      return 13;
    case 'CALL':
      return 17;
    case 'RET':
      return 10;
    case 'RST':
      return 11;
    case 'IN':
    case 'OUT':
      return 11;
    default:
      return 4;
  }
}

export function createInitialZ80State(preset?: Z80Preset): Z80MachineState {
  return {
    a: 0,
    b: 0,
    c: 0,
    d: 0,
    e: 0,
    h: 0,
    l: 0,
    ix: 0,
    iy: 0,
    sp: 0x23ff,
    pc: 0x0000,
    flags: { s: false, z: false, h: false, pv: false, n: false, c: false },
    iff1: false,
    iff2: false,
    im: 0,
    ram: preset ? { ...preset.initialMemory } : {},
    portsIn: preset ? { ...preset.initialPortsIn } : {},
    portsOut: {},
    tStates: 0,
    stepCount: 0,
    halted: false,
    lastChangedRegs: [],
    lastChangedMem: [],
    trace: [],
  };
}

function getReg8(s: Z80MachineState, r: string): number {
  switch (r) {
    case 'A':
      return s.a;
    case 'B':
      return s.b;
    case 'C':
      return s.c;
    case 'D':
      return s.d;
    case 'E':
      return s.e;
    case 'H':
      return s.h;
    case 'L':
      return s.l;
    case '(HL)':
      return s.ram[((s.h << 8) | s.l) & 0xffff] ?? 0;
    default:
      return 0;
  }
}

function setReg8(
  s: Z80MachineState,
  r: string,
  val: number,
  changedRegs: string[],
  changedMem: number[]
) {
  const byte = val & 0xff;
  switch (r) {
    case 'A':
      s.a = byte;
      changedRegs.push('A');
      break;
    case 'B':
      s.b = byte;
      changedRegs.push('B');
      break;
    case 'C':
      s.c = byte;
      changedRegs.push('C');
      break;
    case 'D':
      s.d = byte;
      changedRegs.push('D');
      break;
    case 'E':
      s.e = byte;
      changedRegs.push('E');
      break;
    case 'H':
      s.h = byte;
      changedRegs.push('H');
      break;
    case 'L':
      s.l = byte;
      changedRegs.push('L');
      break;
    case '(HL)': {
      const addr = ((s.h << 8) | s.l) & 0xffff;
      s.ram[addr] = byte;
      changedMem.push(addr);
      break;
    }
  }
}

function getReg16(s: Z80MachineState, rp: string): number {
  switch (rp) {
    case 'BC':
      return ((s.b << 8) | s.c) & 0xffff;
    case 'DE':
      return ((s.d << 8) | s.e) & 0xffff;
    case 'HL':
      return ((s.h << 8) | s.l) & 0xffff;
    case 'SP':
      return s.sp & 0xffff;
    case 'IX':
      return s.ix & 0xffff;
    case 'IY':
      return s.iy & 0xffff;
    case 'AF': {
      const fByte =
        (s.flags.s ? 0x80 : 0) |
        (s.flags.z ? 0x40 : 0) |
        (s.flags.h ? 0x10 : 0) |
        (s.flags.pv ? 0x04 : 0) |
        (s.flags.n ? 0x02 : 0) |
        (s.flags.c ? 0x01 : 0);
      return ((s.a << 8) | fByte) & 0xffff;
    }
    default:
      return 0;
  }
}

function setReg16(s: Z80MachineState, rp: string, val: number, changedRegs: string[]) {
  const w = val & 0xffff;
  const hi = (w >> 8) & 0xff;
  const lo = w & 0xff;
  switch (rp) {
    case 'BC':
      s.b = hi;
      s.c = lo;
      changedRegs.push('BC');
      break;
    case 'DE':
      s.d = hi;
      s.e = lo;
      changedRegs.push('DE');
      break;
    case 'HL':
      s.h = hi;
      s.l = lo;
      changedRegs.push('HL');
      break;
    case 'SP':
      s.sp = w;
      changedRegs.push('SP');
      break;
    case 'IX':
      s.ix = w;
      changedRegs.push('IX');
      break;
    case 'IY':
      s.iy = w;
      changedRegs.push('IY');
      break;
    case 'AF':
      s.a = hi;
      s.flags = {
        s: Boolean(lo & 0x80),
        z: Boolean(lo & 0x40),
        h: Boolean(lo & 0x10),
        pv: Boolean(lo & 0x04),
        n: Boolean(lo & 0x02),
        c: Boolean(lo & 0x01),
      };
      changedRegs.push('A', 'F');
      break;
  }
}

function checkCondition(flags: Z80Flags, cc: string): boolean {
  switch (cc.toUpperCase()) {
    case 'NZ':
      return !flags.z;
    case 'Z':
      return flags.z;
    case 'NC':
      return !flags.c;
    case 'C':
      return flags.c;
    case 'PO':
      return !flags.pv;
    case 'PE':
      return flags.pv;
    case 'P':
      return !flags.s;
    case 'M':
      return flags.s;
    default:
      return false;
  }
}

function parityEven(byte: number): boolean {
  let ones = 0;
  for (let i = 0; i < 8; i++) {
    if ((byte >> i) & 1) ones += 1;
  }
  return ones % 2 === 0;
}

function resolveTarget(arg: string, labels: Record<string, number>): number | null {
  const key = arg.trim().toUpperCase();
  if (key in labels) return labels[key];
  return parseZ80Number(arg);
}

export function stepZ80Program(
  prev: Z80MachineState,
  prog: AssembledProgram
): Z80MachineState {
  if (prev.halted || prev.error) return prev;
  const idx = prog.addrToIndex[prev.pc];
  if (idx === undefined) {
    return {
      ...prev,
      halted: true,
      lastChangedRegs: [],
      lastChangedMem: [],
      trace: [
        {
          step: prev.stepCount + 1,
          pc: prev.pc,
          instruction: 'END',
          tStatesDelta: 0,
          note: 'Program counter reached end of assembly block',
        },
        ...prev.trace,
      ].slice(0, 32),
    };
  }

  const inst = prog.instructions[idx];
  const nextInstr = prog.instructions[idx + 1];
  const nextSequentialPc = nextInstr ? nextInstr.address : (inst.address + 1) & 0xffff;

  const s: Z80MachineState = {
    ...prev,
    flags: { ...prev.flags },
    ram: { ...prev.ram },
    portsIn: { ...prev.portsIn },
    portsOut: { ...prev.portsOut },
    lastChangedRegs: [],
    lastChangedMem: [],
    trace: [...prev.trace],
  };

  const changedRegs: string[] = [];
  const changedMem: number[] = [];
  let nextPc = nextSequentialPc;
  let tDelta = inst.tStates;
  let note = '';

  const m = inst.mnemonic;
  const args = inst.args.map((a) => a.trim());
  const u0 = (args[0] || '').toUpperCase();
  const u1 = (args[1] || '').toUpperCase();

  const resolve8 = (tok: string): number => {
    const up = tok.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E', 'H', 'L', '(HL)'].includes(up)) return getReg8(s, up);
    if (up === '(BC)') return s.ram[getReg16(s, 'BC')] ?? 0;
    if (up === '(DE)') return s.ram[getReg16(s, 'DE')] ?? 0;
    if (up.startsWith('(') && up.endsWith(')')) {
      const addr = resolveTarget(up.slice(1, -1), prog.labels);
      return addr !== null ? (s.ram[addr] ?? 0) : 0;
    }
    return (resolveTarget(tok, prog.labels) ?? 0) & 0xff;
  };

  if (m === 'NOP') {
    note = 'No operation';
  } else if (m === 'HALT') {
    s.halted = true;
    note = 'CPU halted';
  } else if (m === 'DI') {
    s.iff1 = false;
    s.iff2 = false;
    note = 'Maskable interrupts disabled';
  } else if (m === 'EI') {
    s.iff1 = true;
    s.iff2 = true;
    note = 'Maskable interrupts enabled';
  } else if (m === 'IM') {
    const mode = parseInt(u0, 10);
    if (mode === 0 || mode === 1 || mode === 2) s.im = mode;
    note = `Interrupt Mode ${s.im} set`;
  } else if (m === 'LD') {
    const is16Dst = ['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes(u0);
    if (is16Dst) {
      if (['HL', 'IX', 'IY'].includes(u1)) {
        const val = getReg16(s, u1);
        setReg16(s, u0, val, changedRegs);
        note = `${u0} ← ${fmtHex(val, 4)}`;
      } else if (u1.startsWith('(') && u1.endsWith(')')) {
        const addr = resolveTarget(u1.slice(1, -1), prog.labels) ?? 0;
        const lo = s.ram[addr] ?? 0;
        const hi = s.ram[(addr + 1) & 0xffff] ?? 0;
        const val = ((hi << 8) | lo) & 0xffff;
        setReg16(s, u0, val, changedRegs);
        note = `${u0} ← (${fmtHex(addr, 4)}) = ${fmtHex(val, 4)}`;
      } else {
        const val = resolveTarget(args[1], prog.labels) ?? 0;
        setReg16(s, u0, val, changedRegs);
        note = `${u0} ← ${fmtHex(val, 4)}`;
      }
    } else if (u0.startsWith('(') && u0.endsWith(')') && u0 !== '(HL)') {
      if (u0 === '(BC)' || u0 === '(DE)') {
        const addr = getReg16(s, u0.slice(1, -1));
        const val = resolve8(args[1]);
        s.ram[addr] = val;
        changedMem.push(addr);
        note = `(${fmtHex(addr, 4)}) ← ${fmtHex(val)}`;
      } else {
        const addr = resolveTarget(u0.slice(1, -1), prog.labels) ?? 0;
        if (['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes(u1)) {
          const w = getReg16(s, u1);
          s.ram[addr] = w & 0xff;
          s.ram[(addr + 1) & 0xffff] = (w >> 8) & 0xff;
          changedMem.push(addr, (addr + 1) & 0xffff);
          note = `(${fmtHex(addr, 4)}) ← ${u1} (${fmtHex(w, 4)})`;
        } else {
          const val = resolve8(args[1]);
          s.ram[addr] = val;
          changedMem.push(addr);
          note = `(${fmtHex(addr, 4)}) ← ${fmtHex(val)}`;
        }
      }
    } else {
      const val = resolve8(args[1]);
      setReg8(s, u0, val, changedRegs, changedMem);
      note = `${u0} ← ${fmtHex(val)}`;
    }
  } else if (m === 'PUSH') {
    const w = getReg16(s, u0);
    const sp1 = (s.sp - 1) & 0xffff;
    const sp2 = (s.sp - 2) & 0xffff;
    s.ram[sp1] = (w >> 8) & 0xff;
    s.ram[sp2] = w & 0xff;
    s.sp = sp2;
    changedRegs.push('SP');
    changedMem.push(sp1, sp2);
    note = `Pushed ${u0} (${fmtHex(w, 4)}) → [${fmtHex(sp2, 4)}..${fmtHex(sp1, 4)}], SP=${fmtHex(sp2, 4)}`;
  } else if (m === 'POP') {
    const sp0 = s.sp;
    const sp1 = (s.sp + 1) & 0xffff;
    const lo = s.ram[sp0] ?? 0;
    const hi = s.ram[sp1] ?? 0;
    const w = ((hi << 8) | lo) & 0xffff;
    s.sp = (s.sp + 2) & 0xffff;
    setReg16(s, u0, w, changedRegs);
    changedRegs.push('SP');
    note = `Popped ${fmtHex(w, 4)} → ${u0}, SP=${fmtHex(s.sp, 4)}`;
  } else if (m === 'EX') {
    if (u0 === 'DE' && u1 === 'HL') {
      const de = getReg16(s, 'DE');
      const hl = getReg16(s, 'HL');
      setReg16(s, 'DE', hl, changedRegs);
      setReg16(s, 'HL', de, changedRegs);
      note = 'Exchanged DE ↔ HL';
    } else if (u0 === '(SP)' && u1 === 'HL') {
      const lo = s.ram[s.sp] ?? 0;
      const hi = s.ram[(s.sp + 1) & 0xffff] ?? 0;
      const top = (hi << 8) | lo;
      const hl = getReg16(s, 'HL');
      s.ram[s.sp] = hl & 0xff;
      s.ram[(s.sp + 1) & 0xffff] = (hl >> 8) & 0xff;
      setReg16(s, 'HL', top, changedRegs);
      changedMem.push(s.sp, (s.sp + 1) & 0xffff);
      note = 'Exchanged (SP) ↔ HL';
    }
  } else if (m === 'XOR' || m === 'AND' || m === 'OR') {
    const val = resolve8(args[0]);
    const res = m === 'XOR' ? s.a ^ val : m === 'AND' ? s.a & val : s.a | val;
    s.a = res & 0xff;
    s.flags = {
      s: Boolean(s.a & 0x80),
      z: s.a === 0,
      h: m === 'AND',
      pv: parityEven(s.a),
      n: false,
      c: false,
    };
    changedRegs.push('A', 'F');
    note = `${m} → A=${fmtHex(s.a)} (Z=${s.flags.z ? 1 : 0})`;
  } else if (m === 'ADD' || m === 'ADC' || m === 'SUB' || m === 'SBC' || m === 'CP') {
    if (m === 'ADD' && ['HL', 'IX', 'IY'].includes(u0)) {
      const a = getReg16(s, u0);
      const b = getReg16(s, u1);
      const sum = a + b;
      s.flags.c = sum > 0xffff;
      s.flags.n = false;
      setReg16(s, u0, sum & 0xffff, changedRegs);
      changedRegs.push('F');
      note = `${u0} ← ${fmtHex(sum & 0xffff, 4)}`;
    } else {
      const rhsTok = args.length === 2 ? args[1] : args[0];
      const val = resolve8(rhsTok);
      const carry = m === 'ADC' || m === 'SBC' ? (s.flags.c ? 1 : 0) : 0;
      const isSub = m === 'SUB' || m === 'SBC' || m === 'CP';
      const raw = isSub ? s.a - val - carry : s.a + val + carry;
      const res = raw & 0xff;
      const cFlag = isSub ? raw < 0 : raw > 0xff;
      if (m !== 'CP') {
        s.a = res;
        changedRegs.push('A');
      }
      s.flags = {
        s: Boolean(res & 0x80),
        z: res === 0,
        h: false,
        pv: false,
        n: isSub,
        c: cFlag,
      };
      changedRegs.push('F');
      note =
        m === 'CP'
          ? `Compare A(${fmtHex(s.a)}) with ${fmtHex(val)} → Z=${s.flags.z ? 1 : 0}, C=${s.flags.c ? 1 : 0}`
          : `${m} → A=${fmtHex(s.a)}`;
    }
  } else if (m === 'INC' || m === 'DEC') {
    const delta = m === 'INC' ? 1 : -1;
    if (['BC', 'DE', 'HL', 'SP', 'IX', 'IY'].includes(u0)) {
      const w = (getReg16(s, u0) + delta) & 0xffff;
      setReg16(s, u0, w, changedRegs);
      note = `${u0} ← ${fmtHex(w, 4)}`;
    } else {
      const cur = getReg8(s, u0);
      const res = (cur + delta) & 0xff;
      setReg8(s, u0, res, changedRegs, changedMem);
      s.flags.s = Boolean(res & 0x80);
      s.flags.z = res === 0;
      s.flags.n = m === 'DEC';
      changedRegs.push('F');
      note = `${m} ${u0} → ${fmtHex(res)} (Z=${s.flags.z ? 1 : 0})`;
    }
  } else if (m === 'CPL') {
    s.a = ~s.a & 0xff;
    s.flags.n = true;
    s.flags.h = true;
    changedRegs.push('A', 'F');
    note = `A ← ~A (${fmtHex(s.a)})`;
  } else if (m === 'JP' || m === 'JR') {
    if (args.length === 1) {
      if (u0 === '(HL)') {
        nextPc = getReg16(s, 'HL');
      } else {
        const tgt = resolveTarget(args[0], prog.labels);
        if (tgt !== null) nextPc = tgt;
      }
      note = `${m} → ${fmtHex(nextPc, 4)}`;
    } else {
      const taken = checkCondition(s.flags, u0);
      if (taken) {
        const tgt = resolveTarget(args[1], prog.labels);
        if (tgt !== null) nextPc = tgt;
        note = `${m} ${u0} taken → ${fmtHex(nextPc, 4)}`;
      } else {
        tDelta = m === 'JR' ? 7 : 10;
        note = `${m} ${u0} not taken`;
      }
    }
  } else if (m === 'DJNZ') {
    s.b = (s.b - 1) & 0xff;
    changedRegs.push('B');
    if (s.b !== 0) {
      const tgt = resolveTarget(args[0], prog.labels);
      if (tgt !== null) nextPc = tgt;
      tDelta = 13;
      note = `B=${fmtHex(s.b)} ≠ 0 → Jump ${fmtHex(nextPc, 4)}`;
    } else {
      tDelta = 8;
      note = 'B=00H → Loop exit';
    }
  } else if (m === 'CALL') {
    const cond = args.length === 2 ? checkCondition(s.flags, u0) : true;
    const tgtArg = args.length === 2 ? args[1] : args[0];
    if (cond) {
      const retAddr = nextSequentialPc;
      const sp1 = (s.sp - 1) & 0xffff;
      const sp2 = (s.sp - 2) & 0xffff;
      s.ram[sp1] = (retAddr >> 8) & 0xff;
      s.ram[sp2] = retAddr & 0xff;
      s.sp = sp2;
      changedRegs.push('SP');
      changedMem.push(sp1, sp2);
      const tgt = resolveTarget(tgtArg, prog.labels);
      if (tgt !== null) nextPc = tgt;
      note = `CALL ${fmtHex(nextPc, 4)} (pushed ret ${fmtHex(retAddr, 4)})`;
    } else {
      tDelta = 10;
      note = `CALL ${u0} skipped`;
    }
  } else if (m === 'RET') {
    const cond = args.length === 1 ? checkCondition(s.flags, u0) : true;
    if (cond) {
      const lo = s.ram[s.sp] ?? 0;
      const hi = s.ram[(s.sp + 1) & 0xffff] ?? 0;
      nextPc = ((hi << 8) | lo) & 0xffff;
      s.sp = (s.sp + 2) & 0xffff;
      changedRegs.push('SP');
      note = `RET → ${fmtHex(nextPc, 4)}`;
    } else {
      tDelta = 5;
      note = `RET ${u0} not taken`;
    }
  } else if (m === 'RST') {
    const vec = resolveTarget(args[0], prog.labels) ?? 0x30;
    const sp1 = (s.sp - 1) & 0xffff;
    const sp2 = (s.sp - 2) & 0xffff;
    s.ram[sp1] = (nextSequentialPc >> 8) & 0xff;
    s.ram[sp2] = nextSequentialPc & 0xff;
    s.sp = sp2;
    nextPc = vec & 0xffff;
    changedRegs.push('SP');
    changedMem.push(sp1, sp2);
    note = `RST ${fmtHex(vec)} → PC=${fmtHex(nextPc, 4)}`;
  } else if (m === 'IN') {
    const portArg = u1.startsWith('(') && u1.endsWith(')') ? u1.slice(1, -1) : u1;
    const port = portArg === 'C' ? s.c : (parseZ80Number(portArg) ?? 0) & 0xff;
    const val = s.portsIn[port] ?? 0;
    setReg8(s, u0, val, changedRegs, changedMem);
    note = `IN Port ${fmtHex(port)} → ${u0}=${fmtHex(val)}`;
  } else if (m === 'OUT') {
    const portArg = u0.startsWith('(') && u0.endsWith(')') ? u0.slice(1, -1) : u0;
    const port = portArg === 'C' ? s.c : (parseZ80Number(portArg) ?? 0) & 0xff;
    const val = resolve8(args[1]);
    s.portsOut[port] = val;
    changedRegs.push(`PORT_${fmtHex(port)}`);
    note = `OUT (${fmtHex(port)}) ← ${fmtHex(val)}`;
  }

  s.pc = nextPc;
  s.tStates += tDelta;
  s.stepCount += 1;
  s.lastChangedRegs = changedRegs;
  s.lastChangedMem = changedMem;
  s.trace = [
    {
      step: s.stepCount,
      pc: inst.address,
      instruction: inst.raw,
      tStatesDelta: tDelta,
      note,
    },
    ...s.trace,
  ].slice(0, 32);

  return s;
}

export const Z80_STEPPER_PRESETS: Z80Preset[] = [
  {
    id: 'exam_q1d_stack',
    title: 'Exam Q1(d): LD SP, 219AH & 5× PUSH HL',
    courseTag: 'ECE 481 Exam Q1(d) · ECE 382 Stack',
    description:
      'Executes LD SP, 219AH, clears HL via XOR A, loops 5 times pushing HL onto the stack (SP steps 219AH → 2198H → 2196H → 2194H → 2192H → 2190H).',
    clockHz: 1_000_000,
    initialMemory: {},
    initialPortsIn: {},
    watchAddresses: [
      0x2190, 0x2191, 0x2192, 0x2193, 0x2194, 0x2195, 0x2196, 0x2197, 0x2198, 0x2199,
    ],
    source: `LD SP, 219AH
XOR A
LD H, A
LD L, A
LD B, 05H
LOOP. PUSH HL
DEC B
JP NZ, LOOP
HALT`,
  },
  {
    id: 'exam_q1c_swap',
    title: 'Exam Q1(c): Exchange (22A2H) & (2110H) via Stack',
    courseTag: 'ECE 481 Exam Q1(c) · Stack Swap',
    description:
      'Uses register pairs HL, BC, and the system stack (SP at 23FFH inside 2000H–23FFH RAM) to swap the contents of memory locations 22A2H and 2110H.',
    clockHz: 1_000_000,
    initialMemory: {
      0x22a2: 0x3a,
      0x2110: 0x7c,
    },
    initialPortsIn: {},
    watchAddresses: [0x22a2, 0x2110, 0x23fd, 0x23fe, 0x23ff],
    source: `LD SP, 23FFH
LD HL, 22A2H
LD B, (HL)
PUSH BC
LD HL, 2110H
LD C, (HL)
PUSH BC
POP HL
LD A, L
LD (22A2H), A
POP HL
LD A, H
LD (2110H), A
HALT`,
  },
  {
    id: 'exam_q2_poll_delay',
    title: 'Exam Q2 / CAT II Q1: Poll Port 1, Compare (4000H), Blink Port 2',
    courseTag: 'ECE 481 CAT II Q1 & Exam Q2',
    description:
      'Polls Port 1, compares against (4000H), outputs 0FH (match) or F0H (mismatch) at Port 2 five times with a subroutine delay. Change Port 1 input below and step/run!',
    clockHz: 1_000_000,
    initialMemory: {
      0x4000: 0x55,
    },
    initialPortsIn: {
      0x01: 0x55,
    },
    watchAddresses: [0x4000, 0x23fd, 0x23fe],
    source: `LD SP, 23FFH
POLL: IN A, (01H)
LD HL, 4000H
CP (HL)
JP Z, MATCH
LD A, F0H
JP BLINK
MATCH: LD A, 0FH
BLINK: LD B, 05H
OUT_LOOP: OUT (02H), A
CALL DELAY
DJNZ OUT_LOOP
JP POLL
DELAY: LD C, 03H
DLY_IN: DEC C
JP NZ, DLY_IN
RET`,
  },
  {
    id: 'ece382_alu_flags',
    title: 'ECE 382: ALU Arithmetic & Status Flags (S, Z, C)',
    courseTag: 'ECE 382 Instruction Set & Flags',
    description:
      'Demonstrates 8-bit addition, carry overflow, and zero-flag conditional branching with register-indirect memory storage.',
    clockHz: 4_000_000,
    initialMemory: {
      0x3000: 0x95,
      0x3001: 0x7b,
    },
    initialPortsIn: {},
    watchAddresses: [0x3000, 0x3001, 0x3002, 0x3003],
    source: `LD HL, 3000H
LD A, (HL)
INC HL
ADD A, (HL)
INC HL
LD (HL), A
JP NC, NO_OVF
LD A, 01H
INC HL
LD (HL), A
NO_OVF: HALT`,
  },
];
