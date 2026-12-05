// 8253 Programmable Interval Timer (PIT) Register State + Simulation
// and Multi-Architecture CPU Steppers (Intel 8085, Intel 8086, ESP32 Xtensa LX6)

export interface PitChannelState {
  channel: 0 | 1 | 2;
  controlWord: number; // Last CWR targeting this counter
  mode: 0 | 1 | 2 | 3 | 4 | 5;
  rwFormat: 0 | 1 | 2 | 3; // 0=Latch, 1=LSB, 2=MSB, 3=LSB+MSB
  bcdMode: boolean;
  reloadCount: number; // 16-bit (or BCD) initial count
  currentCount: number; // live countdown value
  latchedCount: number | null;
  awaitingMsbWrite: boolean;
  awaitingMsbRead: boolean;
  gateHigh: boolean;
  outHigh: boolean;
  armed: boolean;
}

export interface Pit8253BenchState {
  basePort: number; // e.g. 0x84 -> C0=84H, C1=85H, C2=86H, CWR=87H
  lastCwrWord: number;
  clockHz: number;
  channels: [PitChannelState, PitChannelState, PitChannelState];
  lastEvent: string;
}

export const INITIAL_PIT_8253_STATE: Pit8253BenchState = {
  basePort: 0x84,
  lastCwrWord: 0x36, // Ch 0, LSB+MSB, Mode 3 Square Wave, Binary
  clockHz: 2_000_000,
  channels: [
    {
      channel: 0,
      controlWord: 0x36,
      mode: 3,
      rwFormat: 3,
      bcdMode: false,
      reloadCount: 2000, // 2 MHz / 2000 = 1 kHz
      currentCount: 2000,
      latchedCount: null,
      awaitingMsbWrite: false,
      awaitingMsbRead: false,
      gateHigh: true,
      outHigh: true,
      armed: true,
    },
    {
      channel: 1,
      controlWord: 0x74, // Ch 1, LSB+MSB, Mode 2 Rate Gen, Binary
      mode: 2,
      rwFormat: 3,
      bcdMode: false,
      reloadCount: 200,
      currentCount: 200,
      latchedCount: null,
      awaitingMsbWrite: false,
      awaitingMsbRead: false,
      gateHigh: true,
      outHigh: true,
      armed: true,
    },
    {
      channel: 2,
      controlWord: 0xb0, // Ch 2, LSB+MSB, Mode 0 Int on Terminal Count
      mode: 0,
      rwFormat: 3,
      bcdMode: false,
      reloadCount: 500,
      currentCount: 500,
      latchedCount: null,
      awaitingMsbWrite: false,
      awaitingMsbRead: false,
      gateHigh: true,
      outHigh: false,
      armed: true,
    },
  ],
  lastEvent: 'Initialized 8253 PIT: C0 Mode 3 (Square Wave 1.00 kHz), C1 Mode 2, C2 Mode 0.',
};

export const PIT_MODE_NAMES: Record<0 | 1 | 2 | 3 | 4 | 5, string> = {
  0: 'Mode 0: Interrupt on Terminal Count',
  1: 'Mode 1: Hardware Retriggerable One-Shot',
  2: 'Mode 2: Rate Generator (÷N Pulse)',
  3: 'Mode 3: Square Wave Generator',
  4: 'Mode 4: Software Triggered Strobe',
  5: 'Mode 5: Hardware Triggered Strobe',
};

export const PIT_RW_NAMES: Record<0 | 1 | 2 | 3, string> = {
  0: 'Counter Latch Command',
  1: 'Read/Load LSB Only',
  2: 'Read/Load MSB Only',
  3: 'Read/Load LSB then MSB',
};

export function decode8253ControlWord(cw: number) {
  const byte = cw & 0xff;
  const sc = ((byte >> 6) & 0x03) as 0 | 1 | 2 | 3;
  const rw = ((byte >> 4) & 0x03) as 0 | 1 | 2 | 3;
  const rawMode = (byte >> 1) & 0x07;
  // On 8253, mode bits 6 (110) and 7 (111) map to modes 2 and 3 respectively
  const mode = (rawMode === 6 ? 2 : rawMode === 7 ? 3 : rawMode) as 0 | 1 | 2 | 3 | 4 | 5;
  const bcd = Boolean(byte & 0x01);

  return {
    byte,
    sc,
    isReadBack: sc === 3,
    rw,
    rwLabel: PIT_RW_NAMES[rw],
    mode,
    modeLabel: PIT_MODE_NAMES[mode],
    bcd,
  };
}

function fmtHex2(n: number): string {
  return `${(n & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`;
}

function fmtHex4(n: number): string {
  return `${(n & 0xffff).toString(16).toUpperCase().padStart(4, '0')}H`;
}

export function applyPit8253Write(
  prev: Pit8253BenchState,
  offset: 0 | 1 | 2 | 3,
  value: number,
  sourceLabel: string
): Pit8253BenchState {
  const byte = value & 0xff;
  const portHex = fmtHex2((prev.basePort + offset) & 0xff);

  if (offset === 3) {
    const dec = decode8253ControlWord(byte);
    if (dec.isReadBack) {
      return {
        ...prev,
        lastCwrWord: byte,
        lastEvent: `${sourceLabel}: Wrote CWR (${portHex}) ← ${fmtHex2(byte)} (SC=11 Read-Back)`,
      };
    }

    const nextChannels = prev.channels.map((ch, idx) => {
      if (idx !== dec.sc) return ch;
      if (dec.rw === 0) {
        return {
          ...ch,
          latchedCount: ch.currentCount,
          awaitingMsbRead: false,
        };
      }
      return {
        ...ch,
        controlWord: byte,
        mode: dec.mode,
        rwFormat: dec.rw,
        bcdMode: dec.bcd,
        awaitingMsbWrite: false,
        awaitingMsbRead: false,
        outHigh: dec.mode === 0 ? false : true,
        armed: false,
      };
    }) as [PitChannelState, PitChannelState, PitChannelState];

    return {
      ...prev,
      lastCwrWord: byte,
      channels: nextChannels,
      lastEvent: `${sourceLabel}: CWR (${portHex}) ← ${fmtHex2(byte)} · Ch${dec.sc} ${
        dec.rw === 0 ? 'Latched' : `${dec.modeLabel}, ${dec.rwLabel}`
      }`,
    };
  }

  // Writing to Counter 0/1/2
  const nextChannels = prev.channels.map((ch, idx) => {
    if (idx !== offset) return ch;
    let nextReload = ch.reloadCount;
    let nextAwaitingMsb = ch.awaitingMsbWrite;
    let nextArmed = ch.armed;

    if (ch.rwFormat === 1) {
      nextReload = (ch.reloadCount & 0xff00) | byte;
      nextArmed = true;
    } else if (ch.rwFormat === 2) {
      nextReload = (byte << 8) | (ch.reloadCount & 0x00ff);
      nextArmed = true;
    } else {
      if (!ch.awaitingMsbWrite) {
        nextReload = (ch.reloadCount & 0xff00) | byte;
        nextAwaitingMsb = true;
      } else {
        nextReload = (byte << 8) | (ch.reloadCount & 0x00ff);
        nextAwaitingMsb = false;
        nextArmed = true;
      }
    }

    return {
      ...ch,
      reloadCount: nextReload,
      currentCount: nextArmed ? nextReload : ch.currentCount,
      awaitingMsbWrite: nextAwaitingMsb,
      armed: nextArmed,
      outHigh: ch.mode === 0 ? false : true,
    };
  }) as [PitChannelState, PitChannelState, PitChannelState];

  return {
    ...prev,
    channels: nextChannels,
    lastEvent: `${sourceLabel}: Wrote Counter ${offset} (${portHex}) ← ${fmtHex2(byte)} (Reload=${fmtHex4(
      nextChannels[offset].reloadCount
    )})`,
  };
}

export function applyPit8253Read(
  prev: Pit8253BenchState,
  channel: 0 | 1 | 2
): { nextState: Pit8253BenchState; readByte: number } {
  const ch = prev.channels[channel];
  const srcVal = ch.latchedCount !== null ? ch.latchedCount : ch.currentCount;
  let readByte = srcVal & 0xff;
  let nextAwaitingMsbRead = ch.awaitingMsbRead;
  let nextLatched = ch.latchedCount;

  if (ch.rwFormat === 1) {
    readByte = srcVal & 0xff;
    nextLatched = null;
  } else if (ch.rwFormat === 2) {
    readByte = (srcVal >> 8) & 0xff;
    nextLatched = null;
  } else if (!ch.awaitingMsbRead) {
    readByte = srcVal & 0xff;
    nextAwaitingMsbRead = true;
  } else {
    readByte = (srcVal >> 8) & 0xff;
    nextAwaitingMsbRead = false;
    nextLatched = null;
  }

  const nextChannels = prev.channels.map((item, idx) =>
    idx === channel
      ? {
          ...item,
          awaitingMsbRead: nextAwaitingMsbRead,
          latchedCount: nextLatched,
        }
      : item
  ) as [PitChannelState, PitChannelState, PitChannelState];

  const portHex = fmtHex2((prev.basePort + channel) & 0xff);
  return {
    readByte,
    nextState: {
      ...prev,
      channels: nextChannels,
      lastEvent: `RD Counter ${channel} (${portHex}) → ${fmtHex2(readByte)} (${
        ch.awaitingMsbRead ? 'MSB' : 'LSB'
      } of ${fmtHex4(srcVal)})`,
    },
  };
}

export function pulsePit8253ChannelClock(
  prev: Pit8253BenchState,
  channel: 0 | 1 | 2,
  ticks = 1
): Pit8253BenchState {
  const ch = prev.channels[channel];
  if (!ch.gateHigh && (ch.mode === 0 || ch.mode === 2 || ch.mode === 3)) {
    return {
      ...prev,
      lastEvent: `Ch${channel} CLK ignored: GATE${channel}=0 pauses Mode ${ch.mode} counting.`,
    };
  }

  const effReload = ch.reloadCount === 0 ? 65536 : ch.reloadCount;
  let count = ch.currentCount;
  let outHigh = ch.outHigh;

  const stepTicks = Math.max(1, ticks);
  const nextRaw = count - stepTicks;
  if (nextRaw <= 0) {
    if (ch.mode === 0) {
      count = 0;
      outHigh = true; // Terminal count sets OUT=1
    } else if (ch.mode === 2) {
      count = effReload;
      outHigh = true;
    } else if (ch.mode === 3) {
      count = effReload;
      outHigh = !ch.outHigh;
    } else {
      count = effReload;
      outHigh = !ch.outHigh;
    }
  } else {
    count = nextRaw;
    if (ch.mode === 3) {
      outHigh = count > Math.floor(effReload / 2);
    }
  }

  const nextChannels = prev.channels.map((item, idx) =>
    idx === channel
      ? {
          ...item,
          currentCount: count,
          outHigh,
        }
      : item
  ) as [PitChannelState, PitChannelState, PitChannelState];

  return {
    ...prev,
    channels: nextChannels,
    lastEvent: `Ch${channel} CLK +${stepTicks}: Count=${count} (${fmtHex4(count)}), OUT${channel}=${
      outHigh ? '1' : '0'
    }`,
  };
}

// ============================================================================
// MULTI-ARCHITECTURE PROCESSOR SIMULATOR (INTEL 8085, INTEL 8086, ESP32)
// ============================================================================

export type ProcessorArchId = 'intel_8085' | 'intel_8086' | 'esp32_xtensa';

export interface MultiCpuTraceEntry {
  step: number;
  pcLabel: string;
  instruction: string;
  note: string;
}

export interface MultiCpuPreset {
  id: string;
  arch: ProcessorArchId;
  title: string;
  subtitle: string;
  clockLabel: string;
  source: string;
}

export const MULTI_CPU_PRESETS: MultiCpuPreset[] = [
  {
    id: 'i8085_ppi_out',
    arch: 'intel_8085',
    title: 'Intel 8085: 8255 PPI Port Init & Counter',
    subtitle: '8-bit multiplexed AD0–AD7 bus · IO/M̅ · SOD/SID',
    clockLabel: '3.072 MHz (8085A)',
    source: `ORG 2000H
MVI A, 80H      ; 8255 Mode 0 All Outputs
OUT 83H         ; Write CWR (IO/M#=1)
MVI B, 04H      ; Loop counter = 4
MVI A, 01H      ; Initial LED pattern
LOOP: OUT 80H   ; Drive Port A
ADD A           ; Shift left (A = A + A)
DCR B           ; Decrement B
JNZ LOOP        ; Loop until B=0
STA 2500H       ; Save final pattern to RAM
HLT`,
  },
  {
    id: 'i8086_seg_loop',
    arch: 'intel_8086',
    title: 'Intel 8086: Segmented Physical Addressing & Stack',
    subtitle: '16-bit registers · CS:IP / DS:BX → 20-bit Bus',
    clockLabel: '5 MHz (8086)',
    source: `ORG 0100H
MOV AX, 1000H   ; Set data segment base
MOV DS, AX
MOV BX, 0040H   ; Offset = 0040H -> PA=10040H
MOV CX, 0003H   ; Loop count = 3
MOV AX, 000AH   ; Accumulator = 10
NEXT: ADD AX, 0005H
PUSH AX         ; Push to SS:SP
LOOP NEXT       ; Decrement CX & branch
POP DX          ; Pop top result into DX
OUT 80H, AL     ; Write AL to 8255 Port A
HLT`,
  },
  {
    id: 'esp32_gpio_timer',
    arch: 'esp32_xtensa',
    title: 'ESP32 (Xtensa LX6): GPIO Matrix & Timer0 MMIO',
    subtitle: '32-bit Dual-Core SoC · Memory-Mapped GPIO & TIMG0',
    clockLabel: '240 MHz (Xtensa LX6)',
    source: `ORG 400D0000H
MOVI A2, 24     ; Pin mask (GPIO2 + GPIO4 = 0x14)
S32I A2, GPIO_ENABLE ; Enable output drivers
MOVI A3, 1000   ; Timer reload ticks
S32I A3, TIMG0_LOAD  ; Configure TIMG0
MOVI A4, 04H    ; Drive GPIO2 LED HIGH
LOOP: S32I A4, GPIO_OUT
ADDI A4, A4, 16 ; Toggle bit 4 (GPIO4)
ADDI A5, A5, 1  ; Increment cycle counter
MOVI A6, 3
BLT A5, A6, LOOP
WAITI 0         ; Sleep Core 0 until IRQ`,
  },
];

export interface MultiCpuParsedLine {
  lineNo: number;
  addr: number;
  raw: string;
  mnemonic: string;
  args: string[];
}

export interface MultiCpuState {
  arch: ProcessorArchId;
  pc: number;
  stepCount: number;
  cycles: number;
  halted: boolean;
  regs: Record<string, number>;
  segments: Record<string, number>; // 8086 CS/DS/SS/ES or ESP32 core/PS
  flags: Record<string, boolean>;
  memory: Record<number, number>;
  mmio: Record<string, number>; // ESP32 GPIO_ENABLE, GPIO_OUT, TIMG0_LOAD, 8085/8086 ports
  stack: number[];
  lastChanged: string[];
  trace: MultiCpuTraceEntry[];
}

function parseMultiNum(tok: string): number | null {
  const t = tok.trim().toUpperCase();
  if (!t) return null;
  if (t.endsWith('H')) {
    const v = parseInt(t.slice(0, -1), 16);
    return Number.isFinite(v) ? v : null;
  }
  if (t.startsWith('0X')) {
    const v = parseInt(t.slice(2), 16);
    return Number.isFinite(v) ? v : null;
  }
  if (/^-?\d+$/.test(t)) {
    const v = parseInt(t, 10);
    return Number.isFinite(v) ? v : null;
  }
  return null;
}

export function assembleMultiCpuSource(arch: ProcessorArchId, source: string) {
  const defaultOrigin =
    arch === 'intel_8085' ? 0x2000 : arch === 'intel_8086' ? 0x0100 : 0x400d0000;
  const stepBytes = arch === 'esp32_xtensa' ? 3 : 2;
  let pc = defaultOrigin;
  const lines = source.split(/\r?\n/);
  const instructions: MultiCpuParsedLine[] = [];
  const labels: Record<string, number> = {};
  const addrToIndex: Record<number, number> = {};

  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i].split(';')[0].trim();
    if (!clean) continue;

    let rest = clean;
    const lblMatch = rest.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (lblMatch) {
      labels[lblMatch[1].toUpperCase()] = pc;
      rest = lblMatch[2].trim();
      if (!rest) continue;
    }

    const parts = rest.match(/^([A-Za-z0-9_.]+)\s*(.*)$/);
    if (!parts) continue;
    const mnemonic = parts[1].toUpperCase();
    const args = parts[2]
      ? parts[2].split(',').map((a) => a.trim()).filter(Boolean)
      : [];

    if (mnemonic === 'ORG') {
      const v = args[0] ? parseMultiNum(args[0]) : null;
      if (v !== null) pc = v >>> 0;
      continue;
    }

    addrToIndex[pc] = instructions.length;
    instructions.push({
      lineNo: i + 1,
      addr: pc,
      raw: rest,
      mnemonic,
      args,
    });
    pc = (pc + stepBytes) >>> 0;
  }

  return { instructions, labels, addrToIndex };
}

export function createInitialMultiCpuState(preset: MultiCpuPreset): MultiCpuState {
  const assembled = assembleMultiCpuSource(preset.arch, preset.source);
  const startPc = assembled.instructions[0]?.addr ?? 0;

  if (preset.arch === 'intel_8085') {
    return {
      arch: 'intel_8085',
      pc: startPc,
      stepCount: 0,
      cycles: 0,
      halted: false,
      regs: { A: 0, B: 0, C: 0, D: 0, E: 0, H: 0x25, L: 0x00, SP: 0x27ff },
      segments: { 'IO/M̅': 0, ALE: 1 },
      flags: { S: false, Z: false, AC: false, P: false, CY: false },
      memory: { 0x2500: 0x00 },
      mmio: { PORT_80H: 0x00, PORT_83H_CWR: 0x90 },
      stack: [],
      lastChanged: [],
      trace: [],
    };
  }

  if (preset.arch === 'intel_8086') {
    return {
      arch: 'intel_8086',
      pc: startPc,
      stepCount: 0,
      cycles: 0,
      halted: false,
      regs: { AX: 0, BX: 0, CX: 0, DX: 0, SI: 0, DI: 0, BP: 0, SP: 0xfffe },
      segments: { CS: 0x2000, DS: 0x1000, SS: 0x3000, ES: 0x1000 },
      flags: { SF: false, ZF: false, AF: false, PF: false, CF: false, OF: false },
      memory: { 0x10040: 0x42 },
      mmio: { PORT_80H: 0x00 },
      stack: [],
      lastChanged: [],
      trace: [],
    };
  }

  return {
    arch: 'esp32_xtensa',
    pc: startPc,
    stepCount: 0,
    cycles: 0,
    halted: false,
    regs: { A0: 0x400d0000, A1_SP: 0x3ffb8000, A2: 0, A3: 0, A4: 0, A5: 0, A6: 0, A7: 0 },
    segments: { CORE_ID: 0, PRO_APP_SYNC: 1 },
    flags: { INT_EN: true, ZERO: false, CARRY: false, TIMG0_RUN: false },
    memory: {},
    mmio: { GPIO_ENABLE: 0x00000000, GPIO_OUT: 0x00000000, TIMG0_LOAD: 0x00000000 },
    stack: [],
    lastChanged: [],
    trace: [],
  };
}

export function stepMultiCpuState(
  state: MultiCpuState,
  assembled: ReturnType<typeof assembleMultiCpuSource>
): MultiCpuState {
  if (state.halted) return state;
  const idx = assembled.addrToIndex[state.pc];
  if (idx === undefined) {
    return { ...state, halted: true };
  }
  const ins = assembled.instructions[idx];
  const nextPcDefault = assembled.instructions[idx + 1]?.addr ?? state.pc;
  const m = ins.mnemonic.toUpperCase();
  const a0 = (ins.args[0] ?? '').toUpperCase();
  const a1 = (ins.args[1] ?? '').toUpperCase();
  const a2 = (ins.args[2] ?? '').toUpperCase();

  const regs = { ...state.regs };
  const segments = { ...state.segments };
  const flags = { ...state.flags };
  const memory = { ...state.memory };
  const mmio = { ...state.mmio };
  const stack = [...state.stack];
  let pc = nextPcDefault;
  let halted = false;
  let cycleDelta = 4;
  let note = 'Executed';
  const changed: string[] = [];

  if (state.arch === 'intel_8085') {
    const mask8 = (v: number) => v & 0xff;
    const setFlags8 = (v: number) => {
      const b = mask8(v);
      flags.Z = b === 0;
      flags.S = (b & 0x80) !== 0;
      flags.CY = v > 0xff || v < 0;
    };

    if (m === 'MVI') {
      const imm = mask8(parseMultiNum(a1) ?? 0);
      regs[a0] = imm;
      changed.push(a0);
      segments['IO/M̅'] = 0;
      cycleDelta = 7;
      note = `${a0} ← ${fmtHex2(imm)}`;
    } else if (m === 'OUT') {
      const port = mask8(parseMultiNum(a0) ?? 0);
      mmio[`PORT_${fmtHex2(port)}`] = mask8(regs.A);
      segments['IO/M̅'] = 1;
      changed.push(`PORT_${fmtHex2(port)}`);
      cycleDelta = 10;
      note = `IO/M̅=1: Port ${fmtHex2(port)} ← ${fmtHex2(regs.A)}`;
    } else if (m === 'ADD') {
      const val = a0 === 'A' ? regs.A : regs[a0] ?? 0;
      const sum = regs.A + val;
      regs.A = mask8(sum);
      setFlags8(sum);
      changed.push('A');
      cycleDelta = 4;
      note = `A ← ${fmtHex2(regs.A)} (Z=${flags.Z ? 1 : 0})`;
    } else if (m === 'DCR') {
      const val = mask8((regs[a0] ?? 0) - 1);
      regs[a0] = val;
      flags.Z = val === 0;
      flags.S = (val & 0x80) !== 0;
      changed.push(a0);
      cycleDelta = 4;
      note = `${a0} ← ${fmtHex2(val)} (Z=${flags.Z ? 1 : 0})`;
    } else if (m === 'JNZ') {
      cycleDelta = !flags.Z ? 10 : 7;
      if (!flags.Z && assembled.labels[a0] !== undefined) {
        pc = assembled.labels[a0];
        note = `Jump to ${a0} (${fmtHex4(pc)})`;
      } else {
        note = 'Z=1, fall through';
      }
    } else if (m === 'STA') {
      const addr = (parseMultiNum(a0) ?? 0x2500) & 0xffff;
      memory[addr] = mask8(regs.A);
      segments['IO/M̅'] = 0;
      changed.push(`MEM_${fmtHex4(addr)}`);
      cycleDelta = 13;
      note = `(${fmtHex4(addr)}) ← ${fmtHex2(regs.A)}`;
    } else if (m === 'HLT') {
      halted = true;
      pc = state.pc;
      cycleDelta = 5;
      note = '8085 Halted';
    }
  } else if (state.arch === 'intel_8086') {
    const mask16 = (v: number) => v & 0xffff;
    const readOp = (tok: string): number => {
      if (tok === 'AL') return regs.AX & 0xff;
      if (tok in regs) return regs[tok];
      if (tok in segments) return segments[tok];
      return parseMultiNum(tok) ?? 0;
    };

    if (m === 'MOV') {
      const val = mask16(readOp(a1));
      if (a0 in segments) {
        segments[a0] = val;
        changed.push(a0);
      } else {
        regs[a0] = val;
        changed.push(a0);
      }
      cycleDelta = 4;
      note = `${a0} ← ${fmtHex4(val)}`;
    } else if (m === 'ADD') {
      const res = (regs[a0] ?? 0) + readOp(a1);
      regs[a0] = mask16(res);
      flags.ZF = regs[a0] === 0;
      flags.CF = res > 0xffff;
      changed.push(a0);
      cycleDelta = 4;
      note = `${a0} ← ${fmtHex4(regs[a0])}`;
    } else if (m === 'PUSH') {
      const val = mask16(readOp(a0));
      regs.SP = mask16(regs.SP - 2);
      stack.push(val);
      changed.push('SP');
      cycleDelta = 11;
      note = `Pushed ${fmtHex4(val)} onto SS:SP (${fmtHex4(regs.SP)})`;
    } else if (m === 'POP') {
      const popped = stack.pop() ?? 0;
      regs[a0] = mask16(popped);
      regs.SP = mask16(regs.SP + 2);
      changed.push(a0, 'SP');
      cycleDelta = 8;
      note = `${a0} ← ${fmtHex4(popped)}`;
    } else if (m === 'LOOP') {
      regs.CX = mask16(regs.CX - 1);
      changed.push('CX');
      if (regs.CX !== 0 && assembled.labels[a0] !== undefined) {
        pc = assembled.labels[a0];
        cycleDelta = 17;
        note = `CX=${regs.CX} → Loop ${a0}`;
      } else {
        cycleDelta = 5;
        note = 'CX=0, loop exit';
      }
    } else if (m === 'OUT') {
      const port = (parseMultiNum(a0) ?? 0x80) & 0xff;
      const val = readOp(a1) & 0xff;
      mmio[`PORT_${fmtHex2(port)}`] = val;
      changed.push(`PORT_${fmtHex2(port)}`);
      cycleDelta = 10;
      note = `Port ${fmtHex2(port)} ← ${fmtHex2(val)}`;
    } else if (m === 'HLT') {
      halted = true;
      pc = state.pc;
      cycleDelta = 2;
      note = '8086 Halted';
    }
  } else {
    // ESP32 Xtensa LX6
    if (m === 'MOVI') {
      const val = (parseMultiNum(a1) ?? 0) | 0;
      regs[a0] = val >>> 0;
      changed.push(a0);
      cycleDelta = 1;
      note = `${a0} ← 0x${(regs[a0] >>> 0).toString(16).toUpperCase()}`;
    } else if (m === 'ADDI') {
      const imm = parseMultiNum(a2) ?? 0;
      regs[a0] = ((regs[a1] ?? 0) + imm) >>> 0;
      flags.ZERO = regs[a0] === 0;
      changed.push(a0);
      cycleDelta = 1;
      note = `${a0} ← ${a1} + ${imm} = ${regs[a0]}`;
    } else if (m === 'S32I') {
      const val = regs[a0] ?? 0;
      mmio[a1] = val >>> 0;
      if (a1 === 'TIMG0_LOAD') flags.TIMG0_RUN = true;
      changed.push(a1);
      cycleDelta = 2;
      note = `MMIO[${a1}] ← 0x${(val >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
    } else if (m === 'BLT') {
      const lhs = regs[a0] ?? 0;
      const rhs = regs[a1] ?? 0;
      if (lhs < rhs && assembled.labels[a2] !== undefined) {
        pc = assembled.labels[a2];
        cycleDelta = 3;
        note = `${a0}(${lhs}) < ${a1}(${rhs}) → Branch ${a2}`;
      } else {
        cycleDelta = 1;
        note = `${a0}(${lhs}) >= ${a1}(${rhs}), fall through`;
      }
    } else if (m === 'WAITI') {
      halted = true;
      pc = state.pc;
      cycleDelta = 1;
      note = 'Xtensa Core 0 entered WAITI low-power state';
    }
  }

  const nextStep = state.stepCount + 1;
  return {
    ...state,
    pc,
    stepCount: nextStep,
    cycles: state.cycles + cycleDelta,
    halted,
    regs,
    segments,
    flags,
    memory,
    mmio,
    stack,
    lastChanged: changed,
    trace: [
      {
        step: nextStep,
        pcLabel:
          state.arch === 'esp32_xtensa'
            ? `0x${(state.pc >>> 0).toString(16).toUpperCase().padStart(8, '0')}`
            : fmtHex4(state.pc),
        instruction: ins.raw,
        note,
      },
      ...state.trace,
    ].slice(0, 14),
  };
}
