export interface Decoder74LS138Config {
  mode: 'memory' | 'io';
  e1BarSource: 'gnd' | 'mreq' | 'iorq' | 'a15' | 'a7';
  e2BarSource: 'gnd' | 'mreq' | 'iorq' | 'a15' | 'a7';
  e3Source: 'vcc' | 'a15' | 'a14' | 'a13' | 'a7';
  cBit: string; // MSB select
  bBit: string;
  aBit: string; // LSB select
  selectedOutput: number; // 0..7
  deviceType: 'eprom_2732' | 'ram_6116' | 'z80_pio' | 'octal_latch';
  dontCareBitValue: 0 | 1;
}

export interface DecoderPreset {
  id: string;
  title: string;
  courseNote: string;
  config: Decoder74LS138Config;
  description: string;
}

export interface SolvedDecoderResult {
  enableExpression: string;
  isMemoryMapped: boolean;
  bitLabels: string[];
  bitValues: (0 | 1 | 'X' | 'C/D' | 'B/A' | 'CHIP')[];
  baseAddressHex: string;
  endAddressHex: string;
  pioRegisters?: {
    name: string;
    cdBar: 0 | 1;
    baBar: 0 | 1;
    hexAddress: string;
    binary: string;
  }[];
  truthTableRows: {
    outputName: string;
    cba: string;
    active: boolean;
    baseHex: string;
  }[];
}

export const DECODER_PRESETS: DecoderPreset[] = [
  {
    id: 'exam_q6_cat2_q3_pio',
    title: 'Exam Q6 & CAT II Q3: 74LS138 + Z80 PIO',
    courseNote: 'ECE 481 CAT II Q3 · Exam Q6',
    description:
      'E1̅ = GND, E2̅ = GND, E3 = A7 (active high), C/B/A = A4/A3/A2, O1̅ → CE̅ of Z80 PIO, A1 → C/D̅, A0 → B/A̅.',
    config: {
      mode: 'io',
      e1BarSource: 'gnd',
      e2BarSource: 'gnd',
      e3Source: 'a7',
      cBit: 'A4',
      bBit: 'A3',
      aBit: 'A2',
      selectedOutput: 1,
      deviceType: 'z80_pio',
      dontCareBitValue: 0,
    },
  },
  {
    id: 'exam_q3_2732_eprom',
    title: 'Exam Q3: 74LS138 + 2732 EPROM (4096×8)',
    courseNote: 'ECE 481 Exam Q3 · ECE 382 Memory',
    description:
      '2732 EPROM uses 12 address lines (A11–A0 = 4 KB). 74LS138 decodes A14, A13, A12 with E1̅ = MREQ̅, E2̅ = GND, E3 = A15.',
    config: {
      mode: 'memory',
      e1BarSource: 'mreq',
      e2BarSource: 'gnd',
      e3Source: 'a15',
      cBit: 'A14',
      bBit: 'A13',
      aBit: 'A12',
      selectedOutput: 0,
      deviceType: 'eprom_2732',
      dontCareBitValue: 0,
    },
  },
  {
    id: 'ece382_sram_2k',
    title: 'ECE 382: 2 KB Static RAM (6116) Bank 2000H–27FFH',
    courseNote: 'ECE 382 Memory Decoding',
    description:
      '2048×8 SRAM uses A10–A0 (11 lines). 74LS138 decodes A13, A12, A11 on O4̅ (with A15=0, A14=0 → 2000H–27FFH).',
    config: {
      mode: 'memory',
      e1BarSource: 'mreq',
      e2BarSource: 'a15',
      e3Source: 'vcc',
      cBit: 'A13',
      bBit: 'A12',
      aBit: 'A11',
      selectedOutput: 4,
      deviceType: 'ram_6116',
      dontCareBitValue: 0,
    },
  },
];

export function solve74LS138Decoder(cfg: Decoder74LS138Config): SolvedDecoderResult {
  const isIo = cfg.mode === 'io' && cfg.deviceType === 'z80_pio';
  const width = isIo ? 8 : 16;
  const bitValues: (0 | 1 | 'X' | 'C/D' | 'B/A' | 'CHIP')[] = Array.from(
    { length: width },
    () => 'X'
  );

  const setFixedBit = (name: string, val: 0 | 1) => {
    const m = name.match(/^A(\d+)$/i);
    if (!m) return;
    const idx = parseInt(m[1], 10);
    if (idx >= 0 && idx < width) {
      bitValues[idx] = val;
    }
  };

  if (cfg.e1BarSource === 'a15') setFixedBit('A15', 0);
  if (cfg.e1BarSource === 'a7') setFixedBit('A7', 0);
  if (cfg.e2BarSource === 'a15') setFixedBit('A15', 0);
  if (cfg.e2BarSource === 'a7') setFixedBit('A7', 0);
  if (cfg.e3Source === 'a15') setFixedBit('A15', 1);
  if (cfg.e3Source === 'a14') setFixedBit('A14', 1);
  if (cfg.e3Source === 'a13') setFixedBit('A13', 1);
  if (cfg.e3Source === 'a7') setFixedBit('A7', 1);

  const out = Math.max(0, Math.min(7, cfg.selectedOutput));
  setFixedBit(cfg.cBit, ((out >> 2) & 1) as 0 | 1);
  setFixedBit(cfg.bBit, ((out >> 1) & 1) as 0 | 1);
  setFixedBit(cfg.aBit, (out & 1) as 0 | 1);

  if (cfg.deviceType === 'eprom_2732') {
    for (let i = 0; i <= 11; i++) bitValues[i] = 'CHIP';
  } else if (cfg.deviceType === 'ram_6116') {
    for (let i = 0; i <= 10; i++) bitValues[i] = 'CHIP';
  } else if (cfg.deviceType === 'z80_pio') {
    bitValues[1] = 'C/D';
    bitValues[0] = 'B/A';
  }

  const calcHex = (fillChip: 0 | 1, fillDontCare: 0 | 1, override1?: 0 | 1, override0?: 0 | 1) => {
    let val = 0;
    for (let i = 0; i < width; i++) {
      let b: 0 | 1 = fillDontCare;
      const cell = bitValues[i];
      if (cell === 0 || cell === 1) b = cell;
      else if (cell === 'CHIP') b = fillChip;
      else if (cell === 'C/D') b = override1 ?? 0;
      else if (cell === 'B/A') b = override0 ?? 0;
      val |= b << i;
    }
    const digits = width === 8 ? 2 : 4;
    return `${val.toString(16).toUpperCase().padStart(digits, '0')}H`;
  };

  const baseAddressHex = calcHex(0, cfg.dontCareBitValue, 0, 0);
  const endAddressHex = calcHex(1, cfg.dontCareBitValue, 1, 1);

  const pioRegisters =
    cfg.deviceType === 'z80_pio'
      ? (
          [
            { name: 'Port A Data', cdBar: 0, baBar: 0 },
            { name: 'Port B Data', cdBar: 0, baBar: 1 },
            { name: 'Port A Control', cdBar: 1, baBar: 0 },
            { name: 'Port B Control', cdBar: 1, baBar: 1 },
          ] as const
        ).map((r) => {
          const hex = calcHex(0, cfg.dontCareBitValue, r.cdBar, r.baBar);
          const num = parseInt(hex.slice(0, -1), 16);
          return {
            ...r,
            hexAddress: hex,
            binary: num.toString(2).padStart(width, '0'),
          };
        })
      : undefined;

  const truthTableRows = Array.from({ length: 8 }, (_, k) => {
    const c = (k >> 2) & 1;
    const b = (k >> 1) & 1;
    const a = k & 1;
    const cloneBits = [...bitValues];
    const applyBit = (name: string, v: 0 | 1) => {
      const m = name.match(/^A(\d+)$/i);
      if (m) {
        const idx = parseInt(m[1], 10);
        if (idx < width) cloneBits[idx] = v;
      }
    };
    applyBit(cfg.cBit, c as 0 | 1);
    applyBit(cfg.bBit, b as 0 | 1);
    applyBit(cfg.aBit, a as 0 | 1);

    let v = 0;
    for (let i = 0; i < width; i++) {
      const cell = cloneBits[i];
      const bit = cell === 1 ? 1 : cell === 0 ? 0 : cell === 'X' ? cfg.dontCareBitValue : 0;
      v |= bit << i;
    }
    return {
      outputName: `O${k}̅`,
      cba: `${c}${b}${a}`,
      active: k === out,
      baseHex: `${v.toString(16).toUpperCase().padStart(width === 8 ? 2 : 4, '0')}H`,
    };
  });

  const bitLabels = Array.from({ length: width }, (_, i) => `A${width - 1 - i}`);
  const orderedBits = [...bitValues].reverse();

  return {
    enableExpression: `E1̅=${cfg.e1BarSource.toUpperCase()} (0) · E2̅=${cfg.e2BarSource.toUpperCase()} (0) · E3=${cfg.e3Source.toUpperCase()} (1)`,
    isMemoryMapped: cfg.mode === 'memory',
    bitLabels,
    bitValues: orderedBits,
    baseAddressHex,
    endAddressHex,
    pioRegisters,
    truthTableRows,
  };
}

export function computeZ80DelayLoop(params: {
  clockHz: number;
  targetSeconds: number;
  outerCount: number;
  innerCount: number;
  innerLoopTStates: number;
  outerOverheadTStates: number;
  callRetTStates: number;
}) {
  const fClk = Math.max(100_000, params.clockHz);
  const tPeriodSec = 1 / fClk;
  const targetTStates = params.targetSeconds * fClk;
  const innerT = Math.max(1, params.innerCount) * params.innerLoopTStates;
  const totalTStates =
    params.callRetTStates +
    Math.max(1, params.outerCount) * (innerT + params.outerOverheadTStates);
  const achievedSeconds = totalTStates * tPeriodSec;
  const errorPct =
    params.targetSeconds > 0
      ? ((achievedSeconds - params.targetSeconds) / params.targetSeconds) * 100
      : 0;
  return {
    tPeriodUs: tPeriodSec * 1e6,
    targetTStates,
    totalTStates,
    achievedSeconds,
    errorPct,
  };
}

export function decode8255ControlWord(cw: number) {
  const byte = cw & 0xff;
  const isModeSet = Boolean(byte & 0x80);
  if (!isModeSet) {
    const bit = (byte >> 1) & 0x07;
    const set = Boolean(byte & 0x01);
    return {
      isModeSet: false,
      summary: `BSR Mode: Port C bit PC${bit} → ${set ? 'SET (1)' : 'RESET (0)'}`,
      groupAMode: 'BSR',
      portADir: 'Unchanged',
      portCHiDir: 'BSR',
      groupBMode: 'BSR',
      portBDir: 'Unchanged',
      portCLoDir: 'BSR',
    };
  }
  const gaModeBits = (byte >> 5) & 0x03;
  const groupAMode = gaModeBits === 0 ? 'Mode 0 (Simple)' : gaModeBits === 1 ? 'Mode 1 (Handshake)' : 'Mode 2 (Bidir)';
  const portADir = byte & 0x10 ? 'Input' : 'Output';
  const portCHiDir = byte & 0x08 ? 'Input' : 'Output';
  const groupBMode = byte & 0x04 ? 'Mode 1 (Handshake)' : 'Mode 0 (Simple)';
  const portBDir = byte & 0x02 ? 'Input' : 'Output';
  const portCLoDir = byte & 0x01 ? 'Input' : 'Output';
  return {
    isModeSet: true,
    summary: `I/O Mode Set (${byte.toString(16).toUpperCase().padStart(2, '0')}H): PA=${portADir} (${groupAMode}), PB=${portBDir} (${groupBMode}), PC_hi=${portCHiDir}, PC_lo=${portCLoDir}`,
    groupAMode,
    portADir,
    portCHiDir,
    groupBMode,
    portBDir,
    portCLoDir,
  };
}

export function compute8253Timer(params: {
  clockHz: number;
  desiredHz: number;
  bcdMode: boolean;
}) {
  const fIn = Math.max(1, params.clockHz);
  const fOut = Math.max(0.1, params.desiredHz);
  const rawN = Math.round(fIn / fOut);
  const maxN = params.bcdMode ? 9999 : 65535;
  const clampedN = Math.max(1, Math.min(maxN, rawN));
  const actualHz = fIn / clampedN;
  return {
    rawN,
    clampedN,
    hexN: `${clampedN.toString(16).toUpperCase().padStart(4, '0')}H`,
    lsbHex: `${(clampedN & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`,
    msbHex: `${((clampedN >> 8) & 0xff).toString(16).toUpperCase().padStart(2, '0')}H`,
    actualHz,
    periodMs: 1000 / actualHz,
  };
}

export function computeAdcDac(params: {
  bits: number;
  vRef: number;
  vIn: number;
  dacCode: number;
}) {
  const n = Math.max(4, Math.min(16, Math.round(params.bits)));
  const levels = 1 << n;
  const lsbStepV = params.vRef / levels;
  const maxFullScaleV = params.vRef * ((levels - 1) / levels);
  const clampedVin = Math.max(0, Math.min(maxFullScaleV, params.vIn));
  const adcCode = Math.min(levels - 1, Math.floor(clampedVin / lsbStepV));
  const quantizedV = adcCode * lsbStepV;
  const quantErrorMv = (clampedVin - quantizedV) * 1000;
  const clampedDac = Math.max(0, Math.min(levels - 1, Math.round(params.dacCode)));
  const dacOutV = clampedDac * lsbStepV;
  return {
    levels,
    lsbStepV,
    lsbStepMv: lsbStepV * 1000,
    maxFullScaleV,
    adcCode,
    adcHex: `${adcCode.toString(16).toUpperCase()}H`,
    adcBin: adcCode.toString(2).padStart(n, '0'),
    quantizedV,
    quantErrorMv,
    dacOutV,
  };
}

export interface TimingSignalRow {
  name: string;
  activeLow?: boolean;
  values: (0 | 1 | 'ADDR' | 'DATA' | 'Z')[];
}

export function getZ80TimingDiagram(
  cycleType: 'm1_fetch' | 'mem_read' | 'mem_write' | 'io_read' | 'io_write',
  waitStates: number
) {
  const w = Math.max(0, Math.min(2, waitStates));
  const tLabels = ['T1↑', 'T1↓', 'T2↑', 'T2↓'];
  for (let i = 0; i < w; i++) {
    tLabels.push(`Tw${i + 1}↑`, `Tw${i + 1}↓`);
  }
  if (cycleType === 'm1_fetch') {
    tLabels.push('T3↑', 'T3↓', 'T4↑', 'T4↓');
  } else {
    tLabels.push('T3↑', 'T3↓');
  }

  const len = tLabels.length;
  const clk: (0 | 1)[] = Array.from({ length: len }, (_, i) => (i % 2 === 0 ? 1 : 0));

  const m1Bar: (0 | 1)[] = Array.from({ length: len }, (_, i) =>
    cycleType === 'm1_fetch' && i < len - 4 ? 0 : 1
  );

  const addr: ('ADDR' | 'Z')[] = Array.from({ length: len }, (_, i) => {
    if (cycleType === 'm1_fetch' && i >= len - 4) return 'ADDR'; // Refresh addr during T3/T4
    return 'ADDR';
  });

  const isMem = cycleType === 'm1_fetch' || cycleType === 'mem_read' || cycleType === 'mem_write';
  const isRead = cycleType === 'm1_fetch' || cycleType === 'mem_read' || cycleType === 'io_read';

  const mreqBar: (0 | 1)[] = Array.from({ length: len }, (_, i) => {
    if (!isMem) return 1;
    if (cycleType === 'm1_fetch') {
      if (i >= 1 && i <= len - 5) return 0; // T1↓ .. T2/Tw
      if (i >= len - 3 && i <= len - 2) return 0; // Refresh T3..T4
      return 1;
    }
    return i >= 1 && i <= len - 1 ? 0 : 1;
  });

  const iorqBar: (0 | 1)[] = Array.from({ length: len }, (_, i) =>
    !isMem && i >= 2 && i <= len - 1 ? 0 : 1
  );

  const rdBar: (0 | 1)[] = Array.from({ length: len }, (_, i) => {
    if (!isRead) return 1;
    if (cycleType === 'm1_fetch') return i >= 1 && i <= len - 5 ? 0 : 1;
    if (cycleType === 'io_read') return i >= 2 && i <= len - 1 ? 0 : 1;
    return i >= 1 && i <= len - 1 ? 0 : 1;
  });

  const wrBar: (0 | 1)[] = Array.from({ length: len }, (_, i) => {
    if (isRead) return 1;
    return i >= 3 && i <= len - 1 ? 0 : 1;
  });

  const data: ('DATA' | 'Z')[] = Array.from({ length: len }, (_, i) => {
    if (cycleType === 'm1_fetch') return i >= 3 && i <= len - 5 ? 'DATA' : 'Z';
    if (isRead) return i >= 3 && i <= len - 1 ? 'DATA' : 'Z';
    return i >= 2 && i <= len - 1 ? 'DATA' : 'Z';
  });

  const signals: TimingSignalRow[] = [
    { name: 'CLK', values: clk },
    { name: 'A0–A15', values: addr },
    { name: 'M1̅', activeLow: true, values: m1Bar },
    { name: 'MREQ̅', activeLow: true, values: mreqBar },
    { name: 'IORQ̅', activeLow: true, values: iorqBar },
    { name: 'RD̅', activeLow: true, values: rdBar },
    { name: 'WR̅', activeLow: true, values: wrBar },
    { name: 'D0–D7', values: data },
  ];

  return { tLabels, signals };
}

export type IoMemoryMapMode = 'isolated_io' | 'memory_mapped';
export type IoMemStrobeSource = 'iorq' | 'mreq' | 'none';
export type ExtraAddressConstraint = '0' | '1' | 'X';
export type BusProbeCycle = 'io_read' | 'io_write' | 'mem_read' | 'mem_write';

export interface IoMemoryMapConfig {
  mode: IoMemoryMapMode;
  decoderStrobe: IoMemStrobeSource;
  e2BarSource: 'gnd' | 'a15' | 'a14' | 'a7' | 'a6' | 'a5';
  e3Source: 'vcc' | 'a15' | 'a14' | 'a13' | 'a7' | 'a6' | 'a5';
  cBit: string;
  bBit: string;
  aBit: string;
  ppi8255Output: number; // 0..7 or -1
  pit8253Output: number; // 0..7 or -1
  eprom2732Output: number; // 0..7 or -1
  sram6116Output: number; // 0..7 or -1
  extraConstraints: Record<string, ExtraAddressConstraint>;
  showDontCareAs: 0 | 1;
}

export interface IoMemoryMapPreset {
  id: string;
  title: string;
  badge: string;
  description: string;
  labNote: string;
  config: IoMemoryMapConfig;
  defaultProbeAddr: number;
  defaultCycle: BusProbeCycle;
}

export const IO_MEMORY_MAP_PRESETS: IoMemoryMapPreset[] = [
  {
    id: 'ece481_io_8255_8253',
    title: 'ECE 481 Lab: Dual 8255 PPI + 8253 PIT (Isolated I/O)',
    badge: 'Isolated I/O · 80H–87H',
    description:
      '74LS138 gated by IORQ̅ (E1̅=IORQ̅, E2̅=GND, E3=A7) with C/B/A = A4/A3/A2 and A6=0, A5=0. O0̅ selects 8255 PPI (80H–83H) and O1̅ selects 8253 PIT (84H–87H).',
    labNote: 'Full 8-bit I/O decoding leaves all 64 KB of RAM/ROM untouched and avoids foldback mirrors.',
    defaultProbeAddr: 0x83,
    defaultCycle: 'io_write',
    config: {
      mode: 'isolated_io',
      decoderStrobe: 'iorq',
      e2BarSource: 'gnd',
      e3Source: 'a7',
      cBit: 'A4',
      bBit: 'A3',
      aBit: 'A2',
      ppi8255Output: 0,
      pit8253Output: 1,
      eprom2732Output: -1,
      sram6116Output: -1,
      extraConstraints: { A6: '0', A5: '0' },
      showDontCareAs: 0,
    },
  },
  {
    id: 'ece481_mem_mapped_system',
    title: 'ECE 481: Memory-Mapped 8255 + 8253 + ROM/RAM',
    badge: 'Memory-Mapped · 64 KB',
    description:
      '74LS138 gated by MREQ̅ with C/B/A = A15/A14/A13 (8 KB slots): O0̅ → 2732 EPROM (0000H–0FFFH), O1̅ → 6116 SRAM (2000H–27FFH), O4̅ → 8255 PPI (8000H–8003H), O5̅ → 8253 PIT (A000H–A003H).',
    labNote: 'Controlled via LD A,(nn) / LD (nn),A instead of IN/OUT. Upper bits A12..A2 default to 0 when fully gated, or X for partial decoding.',
    defaultProbeAddr: 0x8003,
    defaultCycle: 'mem_write',
    config: {
      mode: 'memory_mapped',
      decoderStrobe: 'mreq',
      e2BarSource: 'gnd',
      e3Source: 'vcc',
      cBit: 'A15',
      bBit: 'A14',
      aBit: 'A13',
      ppi8255Output: 4,
      pit8253Output: 5,
      eprom2732Output: 0,
      sram6116Output: 1,
      extraConstraints: {
        A12: '0',
        A11: '0',
        A10: '0',
        A9: '0',
        A8: '0',
        A7: '0',
        A6: '0',
        A5: '0',
        A4: '0',
        A3: '0',
        A2: '0',
      },
      showDontCareAs: 0,
    },
  },
  {
    id: 'ece481_partial_foldback',
    title: 'Partial Decoding & Foldback Mirrors (40H/60H)',
    badge: 'Foldback Lab · A5=X',
    description:
      'E2̅=A7 (=0), E3=A6 (=1), C/B/A=A4/A3/A2, with A5 left unconnected (X). 8255 PPI (O0̅) responds at 40H–43H AND folds back to 60H–63H; 8253 PIT (O1̅) responds at 44H–47H and 64H–67H.',
    labNote: 'Toggle A5 from X to 1 in the bit table below to eliminate the foldback mirror and lock the block strictly to 60H–67H.',
    defaultProbeAddr: 0x64,
    defaultCycle: 'io_write',
    config: {
      mode: 'isolated_io',
      decoderStrobe: 'iorq',
      e2BarSource: 'a7',
      e3Source: 'a6',
      cBit: 'A4',
      bBit: 'A3',
      aBit: 'A2',
      ppi8255Output: 0,
      pit8253Output: 1,
      eprom2732Output: -1,
      sram6116Output: -1,
      extraConstraints: { A5: 'X' },
      showDontCareAs: 0,
    },
  },
  {
    id: 'ece481_conflict_debug',
    title: 'Fault Hunt: Bus Contention & Missing IORQ̅',
    badge: 'Debug Challenge',
    description:
      'Deliberate bench fault: both 8255 PPI and 8253 PIT are wired to O2̅, and E1̅ is missing IORQ̅ gating (set to None). Probe any cycle to observe contention and cross-bus aliasing.',
    labNote: 'Fix both faults: set E1̅ Strobe to IORQ̅ and move 8253 PIT CS̅ to a separate decoder output (e.g. O3̅).',
    defaultProbeAddr: 0x88,
    defaultCycle: 'mem_read',
    config: {
      mode: 'isolated_io',
      decoderStrobe: 'none',
      e2BarSource: 'gnd',
      e3Source: 'a7',
      cBit: 'A4',
      bBit: 'A3',
      aBit: 'A2',
      ppi8255Output: 2,
      pit8253Output: 2,
      eprom2732Output: -1,
      sram6116Output: -1,
      extraConstraints: { A6: '0', A5: '0' },
      showDontCareAs: 0,
    },
  },
];

export type ChipId = 'ppi_8255' | 'pit_8253' | 'eprom_2732' | 'sram_6116';

export interface DecodedRegisterEntry {
  label: string;
  shortName: string;
  a1: 0 | 1;
  a0: 0 | 1;
  primaryHex: string;
  binaryPattern: string;
  access: string;
  mirrorHexes: string[];
}

export interface DecodedChipSummary {
  chipId: ChipId;
  chipName: string;
  shortName: string;
  assignedOutput: number;
  primaryBaseHex: string;
  primaryEndHex: string;
  foldbackCount: number;
  mirrorRanges: string[];
  bitRoles: string[]; // MSB -> LSB
  registers?: DecodedRegisterEntry[];
  hasContention: boolean;
}

export interface IoPortCellInfo {
  port: number;
  hex: string;
  chips: ChipId[];
  isMirror: boolean;
  hasContention: boolean;
  primaryLabel: string;
}

export interface MemoryBlock1KInfo {
  blockIndex: number; // 0..63
  startHex: string;
  endHex: string;
  chips: ChipId[];
  hasMirror: boolean;
  hasContention: boolean;
}

export interface SolvedIoMemoryMap {
  width: 8 | 16;
  bitLabels: string[]; // MSB -> LSB
  baseBitRoles: ('0' | '1' | 'C' | 'B' | 'A' | 'A1' | 'A0' | 'X' | 'ERR')[];
  bitSources: string[];
  warnings: string[];
  chips: Record<ChipId, DecodedChipSummary | null>;
  decoderRows: {
    outputIndex: number;
    outputName: string;
    cba: string;
    assignedChips: { id: ChipId; name: string }[];
    baseHex: string;
    endHex: string;
    hasContention: boolean;
  }[];
  ioPortGrid: IoPortCellInfo[]; // 256 entries in isolated_io mode
  memoryBlocks1K: MemoryBlock1KInfo[]; // 64 entries in memory_mapped mode
  checklist: {
    id: string;
    label: string;
    passed: boolean;
    detail: string;
  }[];
}

function parseBitIndex(bitName: string): number {
  const m = bitName.match(/^A(\d+)$/i);
  return m ? parseInt(m[1], 10) : -1;
}

function formatHexAddr(val: number, width: 8 | 16): string {
  const digits = width === 8 ? 2 : 4;
  return `${(val & ((1 << width) - 1)).toString(16).toUpperCase().padStart(digits, '0')}H`;
}

export function solveIoMemoryMap(cfg: IoMemoryMapConfig): SolvedIoMemoryMap {
  const width: 8 | 16 = cfg.mode === 'isolated_io' ? 8 : 16;
  const warnings: string[] = [];

  // Bit rules stored LSB (0) .. MSB (width-1)
  type BitRule =
    | { kind: 'reg'; label: 'A1' | 'A0' }
    | { kind: 'fixed'; val: 0 | 1; source: string }
    | { kind: 'select'; pin: 'C' | 'B' | 'A' }
    | { kind: 'dontcare' }
    | { kind: 'conflict'; source: string };

  const rules: BitRule[] = Array.from({ length: width }, () => ({ kind: 'dontcare' }));
  rules[0] = { kind: 'reg', label: 'A0' };
  rules[1] = { kind: 'reg', label: 'A1' };

  const applyFixed = (bitName: string, val: 0 | 1, source: string) => {
    const idx = parseBitIndex(bitName);
    if (idx < 0 || idx >= width) return;
    const existing = rules[idx];
    if (existing.kind === 'fixed' && existing.val !== val) {
      rules[idx] = { kind: 'conflict', source: `${existing.source} vs ${source}` };
      warnings.push(
        `Enable conflict on A${idx}: ${existing.source} forces ${existing.val} while ${source} forces ${val}. Decoder is permanently disabled.`
      );
      return;
    }
    if (existing.kind === 'select') {
      warnings.push(
        `Pin overlap on A${idx}: used by both ${source} and 74LS138 select ${existing.pin}.`
      );
    }
    rules[idx] = { kind: 'fixed', val, source };
  };

  if (cfg.e2BarSource !== 'gnd') {
    applyFixed(cfg.e2BarSource.toUpperCase(), 0, 'E2̅ (=0)');
  }
  if (cfg.e3Source !== 'vcc') {
    applyFixed(cfg.e3Source.toUpperCase(), 1, 'E3 (=1)');
  }

  const assignSelect = (bitName: string, pin: 'C' | 'B' | 'A') => {
    const idx = parseBitIndex(bitName);
    if (idx < 2 || idx >= width) {
      warnings.push(`Select ${pin} (${bitName}) is out of range for ${width}-bit mode.`);
      return;
    }
    const existing = rules[idx];
    if (existing.kind === 'select') {
      warnings.push(
        `Select collision on A${idx}: wired to both ${existing.pin} and ${pin}. Only ${pin} subsets of O0̅–O7̅ can be reached.`
      );
    } else if (existing.kind === 'fixed') {
      warnings.push(
        `Pin overlap on A${idx}: tied to ${existing.source} and select ${pin}.`
      );
    }
    rules[idx] = { kind: 'select', pin };
  };

  assignSelect(cfg.cBit, 'C');
  assignSelect(cfg.bBit, 'B');
  assignSelect(cfg.aBit, 'A');

  // Apply extraConstraints on remaining free bits (>= A2)
  for (let idx = 2; idx < width; idx++) {
    const key = `A${idx}`;
    if (rules[idx].kind === 'dontcare') {
      const c = cfg.extraConstraints[key];
      if (c === '0' || c === '1') {
        rules[idx] = { kind: 'fixed', val: c === '0' ? 0 : 1, source: 'Gate' };
      }
    }
  }

  // Check strobe correctness
  if (cfg.decoderStrobe === 'none') {
    warnings.push(
      'E1̅ Strobe is None (GND): 74LS138 is not gated by IORQ̅ or MREQ̅, causing memory and I/O cycles to alias onto the same peripherals.'
    );
  } else if (cfg.mode === 'isolated_io' && cfg.decoderStrobe === 'mreq') {
    warnings.push(
      'Strobe mismatch: Isolated I/O mode should gate E1̅ with IORQ̅, not MREQ̅ (IN/OUT instructions will never activate the 74LS138).'
    );
  } else if (cfg.mode === 'memory_mapped' && cfg.decoderStrobe === 'iorq') {
    warnings.push(
      'Strobe mismatch: Memory-Mapped I/O should gate E1̅ with MREQ̅, not IORQ̅ (LD A,(nn)/LD (nn),A will never activate the 74LS138).'
    );
  }

  // Output assignment map
  const activeChipDefs: { id: ChipId; name: string; shortName: string; output: number }[] = [
    { id: 'ppi_8255', name: '8255A PPI', shortName: '8255 PPI', output: cfg.ppi8255Output },
    { id: 'pit_8253', name: '8253 PIT', shortName: '8253 PIT', output: cfg.pit8253Output },
  ];
  if (cfg.mode === 'memory_mapped') {
    activeChipDefs.push(
      { id: 'eprom_2732', name: '2732 EPROM (4 KB)', shortName: '2732 EPROM', output: cfg.eprom2732Output },
      { id: 'sram_6116', name: '6116 SRAM (2 KB)', shortName: '6116 SRAM', output: cfg.sram6116Output }
    );
  }

  const outputToChips = new Map<number, { id: ChipId; name: string; shortName: string }[]>();
  for (let k = 0; k < 8; k++) outputToChips.set(k, []);
  for (const ch of activeChipDefs) {
    if (ch.output >= 0 && ch.output <= 7) {
      outputToChips.get(ch.output)!.push({ id: ch.id, name: ch.name, shortName: ch.shortName });
    }
  }

  for (let k = 0; k < 8; k++) {
    const list = outputToChips.get(k)!;
    if (list.length > 1) {
      warnings.push(
        `Bus contention on O${k}̅: ${list.map((x) => x.shortName).join(' & ')} share the same chip-select pin.`
      );
    }
  }

  const cIdx = parseBitIndex(cfg.cBit);
  const bIdx = parseBitIndex(cfg.bBit);
  const aIdx = parseBitIndex(cfg.aBit);

  // Build helper to compute base/end and masks for a given output index k (0..7) and optional internal address width
  const resolveOutputWindow = (k: number, internalLowBits: number) => {
    const cVal = ((k >> 2) & 1) as 0 | 1;
    const bVal = ((k >> 1) & 1) as 0 | 1;
    const aVal = (k & 1) as 0 | 1;

    const bitCharsLSB: string[] = [];
    const dontCareIndices: number[] = [];
    let fixedMask = 0;
    let fixedVal = 0;

    for (let i = 0; i < width; i++) {
      let resolved: 0 | 1 | 'X' | 'INT' = 'X';
      const rule = rules[i];

      if (i < internalLowBits) {
        resolved = 'INT';
      } else if (i === cIdx || i === bIdx || i === aIdx) {
        // Select lines take priority for output k
        if (i === cIdx) resolved = cVal;
        else if (i === bIdx) resolved = bVal;
        else resolved = aVal;
      } else if (rule.kind === 'fixed') {
        resolved = rule.val;
      } else if (rule.kind === 'conflict') {
        resolved = 0;
      } else {
        resolved = 'X';
      }

      if (resolved === 0 || resolved === 1) {
        fixedMask |= 1 << i;
        if (resolved === 1) fixedVal |= 1 << i;
        bitCharsLSB.push(String(resolved));
      } else if (resolved === 'INT') {
        bitCharsLSB.push(`A${i}`);
      } else {
        dontCareIndices.push(i);
        bitCharsLSB.push('X');
      }
    }

    const dontCareCount = dontCareIndices.length;
    const foldbackCount = 1 << Math.min(dontCareCount, 12);

    const makeAddrWithX = (xMaskVal: number, lowVal: number) => {
      let addr = fixedVal | (lowVal & ((1 << internalLowBits) - 1));
      for (let d = 0; d < dontCareIndices.length; d++) {
        if ((xMaskVal >> d) & 1) {
          addr |= 1 << dontCareIndices[d];
        }
      }
      return addr;
    };

    // Primary range uses showDontCareAs (or 0 for canonical primary base)
    const canonicalX = cfg.showDontCareAs === 1 ? (1 << Math.min(dontCareCount, 12)) - 1 : 0;
    const lowMax = (1 << internalLowBits) - 1;
    const primaryBase = makeAddrWithX(canonicalX, 0);
    const primaryEnd = makeAddrWithX(canonicalX, lowMax);

    const mirrorRanges: string[] = [];
    const maxSampleMirrors = Math.min(1 << Math.min(dontCareCount, 4), 4);
    for (let m = 0; m < maxSampleMirrors; m++) {
      const b = makeAddrWithX(m, 0);
      const e = makeAddrWithX(m, lowMax);
      mirrorRanges.push(
        `${formatHexAddr(b, width)}–${formatHexAddr(e, width)}${m === 0 ? ' (Primary)' : ` (Mirror #${m})`}`
      );
    }

    return {
      bitRolesMSB: [...bitCharsLSB].reverse(),
      dontCareIndices,
      dontCareCount,
      foldbackCount: dontCareCount >= 12 ? 1 << dontCareCount : foldbackCount,
      primaryBase,
      primaryEnd,
      primaryBaseHex: formatHexAddr(primaryBase, width),
      primaryEndHex: formatHexAddr(primaryEnd, width),
      mirrorRanges,
      makeAddrWithX,
    };
  };

  // Build chips record
  const chips: Record<ChipId, DecodedChipSummary | null> = {
    ppi_8255: null,
    pit_8253: null,
    eprom_2732: null,
    sram_6116: null,
  };

  for (const def of activeChipDefs) {
    if (def.output < 0 || def.output > 7) continue;
    const internalBits =
      def.id === 'eprom_2732' ? 12 : def.id === 'sram_6116' ? 11 : 2;
    const win = resolveOutputWindow(def.output, internalBits);
    const shared = outputToChips.get(def.output)!.length > 1;

    let registers: DecodedRegisterEntry[] | undefined;
    if (def.id === 'ppi_8255' || def.id === 'pit_8253') {
      const regDefs =
        def.id === 'ppi_8255'
          ? [
              { label: 'Port A Data (PA)', shortName: 'PA', a1: 0 as const, a0: 0 as const, access: 'Read / Write' },
              { label: 'Port B Data (PB)', shortName: 'PB', a1: 0 as const, a0: 1 as const, access: 'Read / Write' },
              { label: 'Port C Data (PC)', shortName: 'PC', a1: 1 as const, a0: 0 as const, access: 'Read / Write' },
              { label: 'Control Word Reg (CWR)', shortName: 'CWR', a1: 1 as const, a0: 1 as const, access: 'Write-Only' },
            ]
          : [
              { label: 'Counter 0 (C0)', shortName: 'C0', a1: 0 as const, a0: 0 as const, access: 'Read / Write' },
              { label: 'Counter 1 (C1)', shortName: 'C1', a1: 0 as const, a0: 1 as const, access: 'Read / Write' },
              { label: 'Counter 2 (C2)', shortName: 'C2', a1: 1 as const, a0: 0 as const, access: 'Read / Write' },
              { label: 'Control Word Reg (CWR)', shortName: 'CWR', a1: 1 as const, a0: 1 as const, access: 'Write-Only' },
            ];

      registers = regDefs.map((r) => {
        const lowVal = (r.a1 << 1) | r.a0;
        const canonicalX = cfg.showDontCareAs === 1 ? (1 << Math.min(win.dontCareCount, 12)) - 1 : 0;
        const primaryAddr = win.makeAddrWithX(canonicalX, lowVal);
        const patternBits = [...win.bitRolesMSB];
        patternBits[patternBits.length - 2] = String(r.a1);
        patternBits[patternBits.length - 1] = String(r.a0);

        const mirrorHexes: string[] = [];
        if (win.dontCareCount > 0) {
          const cap = Math.min(1 << Math.min(win.dontCareCount, 3), 4);
          for (let m = 1; m < cap; m++) {
            mirrorHexes.push(formatHexAddr(win.makeAddrWithX(m, lowVal), width));
          }
        }

        return {
          label: r.label,
          shortName: r.shortName,
          a1: r.a1,
          a0: r.a0,
          primaryHex: formatHexAddr(primaryAddr, width),
          binaryPattern: patternBits.join(''),
          access: r.access,
          mirrorHexes,
        };
      });
    }

    chips[def.id] = {
      chipId: def.id,
      chipName: def.name,
      shortName: def.shortName,
      assignedOutput: def.output,
      primaryBaseHex: win.primaryBaseHex,
      primaryEndHex: win.primaryEndHex,
      foldbackCount: win.foldbackCount,
      mirrorRanges: win.mirrorRanges,
      bitRoles: win.bitRolesMSB,
      registers,
      hasContention: shared,
    };
  }

  // Decoder 8-row summary
  const decoderRows = Array.from({ length: 8 }, (_, k) => {
    const win = resolveOutputWindow(k, 2);
    const assigned = outputToChips.get(k)!;
    return {
      outputIndex: k,
      outputName: `O${k}̅`,
      cba: `${(k >> 2) & 1}${(k >> 1) & 1}${k & 1}`,
      assignedChips: assigned.map((a) => ({ id: a.id, name: a.shortName })),
      baseHex: win.primaryBaseHex,
      endHex: win.primaryEndHex,
      hasContention: assigned.length > 1,
    };
  });

  // Helper to evaluate which chips match an address (ignoring strobe)
  const hasEnableConflict = rules.some((r) => r.kind === 'conflict');
  const e2IdxMap = cfg.e2BarSource === 'gnd' ? -1 : parseBitIndex(cfg.e2BarSource);
  const e3IdxMap = cfg.e3Source === 'vcc' ? -1 : parseBitIndex(cfg.e3Source);

  const evaluateAddressHardware = (addr: number): { outputIdx: number | null; chipsHit: ChipId[] } => {
    if (hasEnableConflict) return { outputIdx: null, chipsHit: [] };
    // First check decoder-level fixed enables (E2_bar, E3)
    if (e2IdxMap >= 0 && e2IdxMap < width && ((addr >> e2IdxMap) & 1) !== 0) {
      return { outputIdx: null, chipsHit: [] };
    }
    if (e3IdxMap >= 0 && e3IdxMap < width && ((addr >> e3IdxMap) & 1) !== 1) {
      return { outputIdx: null, chipsHit: [] };
    }

    const cVal = cIdx >= 0 && cIdx < width ? (addr >> cIdx) & 1 : 0;
    const bVal = bIdx >= 0 && bIdx < width ? (addr >> bIdx) & 1 : 0;
    const aVal = aIdx >= 0 && aIdx < width ? (addr >> aIdx) & 1 : 0;
    const k = (cVal << 2) | (bVal << 1) | aVal;

    // For each chip wired to O_k, verify extraConstraints only above that chip's internal address bus
    const candidates = outputToChips.get(k)!;
    const chipsHit: ChipId[] = [];
    for (const cand of candidates) {
      const internalLowBits =
        cand.id === 'eprom_2732' ? 12 : cand.id === 'sram_6116' ? 11 : 2;
      let extraOk = true;
      for (let i = internalLowBits; i < width; i++) {
        if (i === cIdx || i === bIdx || i === aIdx || i === e2IdxMap || i === e3IdxMap) continue;
        const c = cfg.extraConstraints[`A${i}`];
        if (c === '0' && ((addr >> i) & 1) !== 0) {
          extraOk = false;
          break;
        }
        if (c === '1' && ((addr >> i) & 1) !== 1) {
          extraOk = false;
          break;
        }
      }
      if (extraOk) chipsHit.push(cand.id);
    }

    return { outputIdx: k, chipsHit };
  };

  // Exact 256-port grid for Isolated I/O
  const ioPortGrid: IoPortCellInfo[] = [];
  if (cfg.mode === 'isolated_io') {
    const firstSeenByChip = new Map<ChipId, number>();
    for (let p = 0; p < 256; p++) {
      const { chipsHit } = evaluateAddressHardware(p);
      let isMirror = false;
      for (const ch of chipsHit) {
        const basePort = p & ~0x03;
        if (!firstSeenByChip.has(ch)) {
          firstSeenByChip.set(ch, basePort);
        } else if (firstSeenByChip.get(ch) !== basePort) {
          isMirror = true;
        }
      }
      const primaryChip = chipsHit[0];
      let primaryLabel = '—';
      if (chipsHit.length > 1) {
        primaryLabel = 'CONFLICT';
      } else if (primaryChip) {
        const reg = p & 0x03;
        if (primaryChip === 'ppi_8255') {
          primaryLabel = ['PA', 'PB', 'PC', 'CW'][reg];
        } else if (primaryChip === 'pit_8253') {
          primaryLabel = ['C0', 'C1', 'C2', 'CW'][reg];
        }
      }
      ioPortGrid.push({
        port: p,
        hex: formatHexAddr(p, 8),
        chips: chipsHit,
        isMirror,
        hasContention: chipsHit.length > 1,
        primaryLabel,
      });
    }
  }

  // Exact 64 x 1KB block scan for Memory-Mapped mode
  const memoryBlocks1K: MemoryBlock1KInfo[] = [];
  if (cfg.mode === 'memory_mapped') {
    const seenChipBlock = new Map<ChipId, number>();
    for (let blk = 0; blk < 64; blk++) {
      const base = blk << 10;
      const chipSet = new Set<ChipId>();
      let hasContention = false;

      // Sample step 1 (we can inspect 256-byte sub-offsets: offset 0, 4, and all 4-byte alignments inside 1K)
      // Specifically evaluate offset 0, 1, 2, 3 and midpoints to detect peripheral hits cleanly
      for (let off = 0; off < 1024; off += 4) {
        const { chipsHit } = evaluateAddressHardware(base + off);
        if (chipsHit.length > 1) hasContention = true;
        chipsHit.forEach((c) => chipSet.add(c));
      }

      const chipsInBlock = Array.from(chipSet);
      let hasMirror = false;
      for (const c of chipsInBlock) {
        if (c === 'ppi_8255' || c === 'pit_8253') {
          // If peripheral responds at multiple 4-byte windows inside 1K or multiple blocks
          const secondWindow = evaluateAddressHardware(base + 4).chipsHit.includes(c);
          if (!seenChipBlock.has(c)) {
            seenChipBlock.set(c, blk);
            if (secondWindow) hasMirror = true;
          } else {
            hasMirror = true;
          }
        } else if (c === 'eprom_2732') {
          // 4KB = 4 blocks
          if (!seenChipBlock.has(c)) seenChipBlock.set(c, blk);
          else if (blk - seenChipBlock.get(c)! >= 4) hasMirror = true;
        } else if (c === 'sram_6116') {
          // 2KB = 2 blocks
          if (!seenChipBlock.has(c)) seenChipBlock.set(c, blk);
          else if (blk - seenChipBlock.get(c)! >= 2) hasMirror = true;
        }
      }

      memoryBlocks1K.push({
        blockIndex: blk,
        startHex: formatHexAddr(base, 16),
        endHex: formatHexAddr(base + 1023, 16),
        chips: chipsInBlock,
        hasMirror,
        hasContention,
      });
    }
  }

  // Checklist for ECE 481 lab validation
  const expectedStrobe = cfg.mode === 'isolated_io' ? 'iorq' : 'mreq';
  const strobeOk = cfg.decoderStrobe === expectedStrobe;
  const noContention = !Array.from(outputToChips.values()).some((arr) => arr.length > 1);
  const bothPeripheralsActive = Boolean(chips.ppi_8255 && chips.pit_8253);
  const zeroPeripheralFoldback =
    (chips.ppi_8255 ? chips.ppi_8255.foldbackCount === 1 : true) &&
    (chips.pit_8253 ? chips.pit_8253.foldbackCount === 1 : true);

  const checklist = [
    {
      id: 'strobe',
      label: `Bus Strobe (${cfg.mode === 'isolated_io' ? 'IORQ̅' : 'MREQ̅'})`,
      passed: strobeOk,
      detail: strobeOk
        ? `E1̅ properly gated by ${expectedStrobe.toUpperCase()}̅.`
        : `Set E1̅ Strobe to ${expectedStrobe.toUpperCase()}̅ to isolate ${cfg.mode === 'isolated_io' ? 'I/O ports from memory' : 'memory-mapped chips from IN/OUT'}.`,
    },
    {
      id: 'contention',
      label: 'Zero Bus Contention',
      passed: noContention && bothPeripheralsActive,
      detail: !bothPeripheralsActive
        ? 'Assign distinct 74LS138 outputs to both 8255 PPI and 8253 PIT.'
        : noContention
        ? '8255 PPI and 8253 PIT drive separate O_k̅ lines.'
        : 'Two or more ICs share the same O_k̅ line.',
    },
    {
      id: 'foldback',
      label: 'Full Address Decoding (No Mirrors)',
      passed: zeroPeripheralFoldback,
      detail: zeroPeripheralFoldback
        ? 'All address bits above A1..A0 are uniquely decoded (1× block).'
        : `Un-decoded X bits create ${Math.max(
            chips.ppi_8255?.foldbackCount ?? 1,
            chips.pit_8253?.foldbackCount ?? 1
          )}× foldback aliases.`,
    },
    {
      id: 'pins',
      label: 'Valid Select & Enable Pins',
      passed:
        !hasEnableConflict &&
        new Set([cIdx, bIdx, aIdx]).size === 3 &&
        cIdx >= 2 &&
        bIdx >= 2 &&
        aIdx >= 2,
      detail:
        !hasEnableConflict && new Set([cIdx, bIdx, aIdx]).size === 3
          ? `C/B/A = ${cfg.cBit}/${cfg.bBit}/${cfg.aBit} with A1/A0 free for register select.`
          : 'Resolve pin overlap or enable conflict on 74LS138 inputs.',
    },
  ];

  const bitLabels = Array.from({ length: width }, (_, i) => `A${width - 1 - i}`);
  const baseBitRoles = [...rules].reverse().map((r) => {
    if (r.kind === 'fixed') return String(r.val) as '0' | '1';
    if (r.kind === 'select') return r.pin;
    if (r.kind === 'reg') return r.label;
    if (r.kind === 'conflict') return 'ERR';
    return 'X';
  });
  const bitSources = [...rules].reverse().map((r) => {
    if (r.kind === 'fixed') return r.source;
    if (r.kind === 'select') return `138 ${r.pin}`;
    if (r.kind === 'reg') return '8255/8253';
    if (r.kind === 'conflict') return r.source;
    return 'Unconnected';
  });

  return {
    width,
    bitLabels,
    bitSources,
    baseBitRoles,
    warnings,
    chips,
    decoderRows,
    ioPortGrid,
    memoryBlocks1K,
    checklist,
  };
}

export interface BusProbeResult {
  addressHex: string;
  binary: string;
  isMemoryCycle: boolean;
  isReadCycle: boolean;
  mreqBar: 0 | 1;
  iorqBar: 0 | 1;
  rdBar: 0 | 1;
  wrBar: 0 | 1;
  e1BarOk: boolean;
  e2BarOk: boolean;
  e3Ok: boolean;
  extraBitsOk: boolean;
  decoderEnabled: boolean;
  activeOutputIndex: number | null;
  activeOutputName: string;
  respondingChips: {
    chipId: ChipId;
    chipName: string;
    detail: string;
    isMirror: boolean;
    illegalRw: boolean;
  }[];
  verdict: 'hit' | 'mirror_hit' | 'unmapped' | 'contention' | 'illegal_rw' | 'strobe_inactive';
  headline: string;
  explanation: string;
}

export function probeIoMemoryBus(
  cfg: IoMemoryMapConfig,
  rawAddress: number,
  cycle: BusProbeCycle
): BusProbeResult {
  const width: 8 | 16 = cfg.mode === 'isolated_io' ? 8 : 16;
  const mask = (1 << width) - 1;
  const addr = rawAddress & mask;
  const addressHex = formatHexAddr(addr, width);
  const binary = addr.toString(2).padStart(width, '0');

  const isMemoryCycle = cycle === 'mem_read' || cycle === 'mem_write';
  const isReadCycle = cycle === 'io_read' || cycle === 'mem_read';
  const mreqBar: 0 | 1 = isMemoryCycle ? 0 : 1;
  const iorqBar: 0 | 1 = isMemoryCycle ? 1 : 0;
  const rdBar: 0 | 1 = isReadCycle ? 0 : 1;
  const wrBar: 0 | 1 = isReadCycle ? 1 : 0;

  const getBit = (bitName: string): 0 | 1 => {
    const idx = parseBitIndex(bitName);
    if (idx < 0 || idx >= width) return 0;
    return ((addr >> idx) & 1) as 0 | 1;
  };

  const e1BarOk =
    cfg.decoderStrobe === 'none'
      ? true
      : cfg.decoderStrobe === 'iorq'
      ? iorqBar === 0
      : mreqBar === 0;

  const e2BarVal = cfg.e2BarSource === 'gnd' ? 0 : getBit(cfg.e2BarSource);
  const e2BarOk = e2BarVal === 0;

  const e3Val = cfg.e3Source === 'vcc' ? 1 : getBit(cfg.e3Source);
  const e3Ok = e3Val === 1;

  // Check extraConstraints on non-select/non-enable upper bits
  const cIdx = parseBitIndex(cfg.cBit);
  const bIdx = parseBitIndex(cfg.bBit);
  const aIdx = parseBitIndex(cfg.aBit);
  const e2Idx = cfg.e2BarSource === 'gnd' ? -1 : parseBitIndex(cfg.e2BarSource);
  const e3Idx = cfg.e3Source === 'vcc' ? -1 : parseBitIndex(cfg.e3Source);

  const decoderEnabled = e1BarOk && e2BarOk && e3Ok;
  const cBitVal = getBit(cfg.cBit);
  const bBitVal = getBit(cfg.bBit);
  const aBitVal = getBit(cfg.aBit);
  const outIdx = decoderEnabled ? (cBitVal << 2) | (bBitVal << 1) | aBitVal : null;
  const activeOutputName = outIdx !== null ? `O${outIdx}̅ = 0` : 'None (74LS138 Disabled)';

  const solved = solveIoMemoryMap(cfg);
  const regIndex = addr & 0x03;
  const a1 = ((addr >> 1) & 1) as 0 | 1;
  const a0 = (addr & 1) as 0 | 1;

  let extraBitsOk = true;
  let blockedByExtraBit: string | null = null;

  const respondingChips: BusProbeResult['respondingChips'] = [];
  if (outIdx !== null) {
    const checkChip = (id: ChipId, output: number, chipName: string) => {
      if (output !== outIdx) return;
      const internalLowBits = id === 'eprom_2732' ? 12 : id === 'sram_6116' ? 11 : 2;
      for (let i = internalLowBits; i < width; i++) {
        if (i === cIdx || i === bIdx || i === aIdx || i === e2Idx || i === e3Idx) continue;
        const rule = cfg.extraConstraints[`A${i}`];
        if (rule === '0' && ((addr >> i) & 1) !== 0) {
          extraBitsOk = false;
          blockedByExtraBit = `A${i}=1 (requires 0)`;
          return;
        }
        if (rule === '1' && ((addr >> i) & 1) !== 1) {
          extraBitsOk = false;
          blockedByExtraBit = `A${i}=0 (requires 1)`;
          return;
        }
      }

      const summary = solved.chips[id];
      const primaryBaseNum = summary ? parseInt(summary.primaryBaseHex.slice(0, -1), 16) : 0;

      if (id === 'ppi_8255') {
        const names = ['Port A (PA)', 'Port B (PB)', 'Port C (PC)', 'Control Word Reg (CWR)'];
        const illegalRw = regIndex === 3 && isReadCycle;
        const isMirror = (addr & ~0x03) !== (primaryBaseNum & ~0x03);
        respondingChips.push({
          chipId: id,
          chipName,
          detail: `${names[regIndex]} (A1=${a1}, A0=${a0})${illegalRw ? ' — Write-Only CWR read invalid' : ''}`,
          isMirror,
          illegalRw,
        });
      } else if (id === 'pit_8253') {
        const names = ['Counter 0 (C0)', 'Counter 1 (C1)', 'Counter 2 (C2)', 'Control Word Reg (CWR)'];
        const illegalRw = regIndex === 3 && isReadCycle;
        const isMirror = (addr & ~0x03) !== (primaryBaseNum & ~0x03);
        respondingChips.push({
          chipId: id,
          chipName,
          detail: `${names[regIndex]} (A1=${a1}, A0=${a0})${illegalRw ? ' — Write-Only CWR read invalid' : ''}`,
          isMirror,
          illegalRw,
        });
      } else if (id === 'eprom_2732') {
        const offset = addr & 0x0fff;
        const illegalRw = !isReadCycle;
        const isMirror = (addr & ~0x0fff) !== (primaryBaseNum & ~0x0fff);
        respondingChips.push({
          chipId: id,
          chipName,
          detail: `EPROM offset ${offset.toString(16).toUpperCase().padStart(3, '0')}H${illegalRw ? ' — ROM cannot be written' : ''}`,
          isMirror,
          illegalRw,
        });
      } else if (id === 'sram_6116') {
        const offset = addr & 0x07ff;
        const isMirror = (addr & ~0x07ff) !== (primaryBaseNum & ~0x07ff);
        respondingChips.push({
          chipId: id,
          chipName,
          detail: `SRAM offset ${offset.toString(16).toUpperCase().padStart(3, '0')}H (${isReadCycle ? 'Read' : 'Write'})`,
          isMirror,
          illegalRw: false,
        });
      }
    };

    checkChip('ppi_8255', cfg.ppi8255Output, '8255A PPI');
    checkChip('pit_8253', cfg.pit8253Output, '8253 PIT');
    if (cfg.mode === 'memory_mapped') {
      checkChip('eprom_2732', cfg.eprom2732Output, '2732 EPROM');
      checkChip('sram_6116', cfg.sram6116Output, '6116 SRAM');
    }
  }

  let verdict: BusProbeResult['verdict'] = 'unmapped';
  let headline = 'No Chip Selected (Open Bus / High-Z)';
  let explanation = '';

  if (!e1BarOk) {
    verdict = 'strobe_inactive';
    headline = `Decoder Blocked by E1̅ (${cfg.decoderStrobe.toUpperCase()}̅ = 1)`;
    explanation = `Current bus cycle asserts ${isMemoryCycle ? 'MREQ̅=0' : 'IORQ̅=0'}, while E1̅ requires ${cfg.decoderStrobe.toUpperCase()}̅=0. All CS̅ lines stay HIGH.`;
  } else if (!decoderEnabled) {
    verdict = 'unmapped';
    const reasons: string[] = [];
    if (!e2BarOk) reasons.push(`E2̅ (${cfg.e2BarSource.toUpperCase()}) is 1 instead of 0`);
    if (!e3Ok) reasons.push(`E3 (${cfg.e3Source.toUpperCase()}) is 0 instead of 1`);
    headline = `74LS138 Disabled at ${addressHex}`;
    explanation = `Decoder inactive because ${reasons.join(' and ')}. All O0̅–O7̅ outputs remain HIGH.`;
  } else if (respondingChips.length === 0) {
    verdict = 'unmapped';
    if (blockedByExtraBit) {
      headline = `O${outIdx}̅ Active, Blocked by External Bit Gate`;
      explanation = `74LS138 selected O${outIdx}̅=0 at ${addressHex}, but external address gate ${blockedByExtraBit} kept CS̅ HIGH.`;
    } else {
      headline = `O${outIdx}̅ Active, No IC Wired`;
      explanation = `74LS138 asserted O${outIdx}̅=0 for ${addressHex}, but no peripheral or memory chip is assigned to O${outIdx}̅.`;
    }
  } else if (respondingChips.length > 1) {
    verdict = 'contention';
    headline = `BUS CONTENTION on O${outIdx}̅ at ${addressHex}`;
    explanation = `${respondingChips.map((c) => c.chipName).join(' and ')} both asserted CS̅=0 simultaneously! Assign them to separate decoder outputs.`;
  } else {
    const hit = respondingChips[0];
    if (hit.illegalRw) {
      verdict = 'illegal_rw';
      headline = `${hit.chipName} Selected (Invalid ${isReadCycle ? 'Read' : 'Write'})`;
      explanation = `${hit.chipName} CS̅=0 via O${outIdx}̅, but ${hit.detail}.`;
    } else if (hit.isMirror) {
      verdict = 'mirror_hit';
      headline = `${hit.chipName} Mirror Hit (Foldback Alias)`;
      explanation = `${addressHex} activates O${outIdx}̅ (${hit.detail}) via un-decoded don't-care bit(s).`;
    } else {
      verdict = 'hit';
      headline = `${hit.chipName} Selected — ${hit.detail}`;
      explanation = `74LS138 asserted O${outIdx}̅=0 (${cfg.cBit}${cfg.bBit}${cfg.aBit}=${cBitVal}${bBitVal}${aBitVal}) and gated ${isReadCycle ? 'RD̅=0' : 'WR̅=0'}.`;
    }
  }

  return {
    addressHex,
    binary,
    isMemoryCycle,
    isReadCycle,
    mreqBar,
    iorqBar,
    rdBar,
    wrBar,
    e1BarOk,
    e2BarOk,
    e3Ok,
    extraBitsOk,
    decoderEnabled,
    activeOutputIndex: outIdx,
    activeOutputName,
    respondingChips,
    verdict,
    headline,
    explanation,
  };
}

export type InstructionCycleKind =
  | 'm1_fetch'
  | 'mem_read'
  | 'mem_write'
  | 'io_read'
  | 'io_write'
  | 'internal';

export interface InstructionMachineCycle {
  id: string;
  label: string;
  shortLabel: string;
  kind: InstructionCycleKind;
  tCount: number;
  startT: number; // 0-based full T-state index
  note: string;
}

export interface InstructionSignalTrace {
  name: 'CLK' | 'M1̅' | 'RD̅' | 'WR̅' | 'IORQ̅';
  label: string;
  activeLow: boolean;
  values: (0 | 1)[]; // 2 samples per T-state (rising half, falling half)
}

export interface Z80InstructionTimingDiagram {
  raw: string;
  addressHex: string;
  totalTStates: number;
  cycles: InstructionMachineCycle[];
  tHeaders: string[]; // 1 per full T-state: T1..Tn
  perTStateNotes: string[];
  signals: InstructionSignalTrace[];
}

interface CycleSpec {
  shortLabel: string;
  label: string;
  kind: InstructionCycleKind;
  tCount: number;
  note: string;
}

function is16BitRegPair(tok: string): boolean {
  return ['BC', 'DE', 'HL', 'SP', 'IX', 'IY', 'AF'].includes(tok.toUpperCase());
}

function looksNumeric(tok: string): boolean {
  const t = tok.trim().toUpperCase();
  if (!t) return false;
  if (/^[0-9A-F]+H$/.test(t)) return true;
  if (/^0X[0-9A-F]+$/.test(t)) return true;
  if (/^[01]+B$/.test(t)) return true;
  if (/^-?\d+$/.test(t)) return true;
  return false;
}

function classifyInstructionCycles(inst: {
  mnemonic: string;
  args: string[];
  tStates: number;
}): CycleSpec[] {
  const m = inst.mnemonic.toUpperCase();
  const a0 = (inst.args[0] ?? '').toUpperCase();
  const a1 = (inst.args[1] ?? '').toUpperCase();

  switch (m) {
    case 'NOP':
    case 'HALT':
    case 'DI':
    case 'EI':
    case 'SCF':
    case 'CCF':
    case 'CPL':
    case 'EX':
      return [
        {
          shortLabel: 'M1 Fetch',
          label: 'M1: Opcode Fetch + Execute',
          kind: 'm1_fetch',
          tCount: 4,
          note: `${m} executes internally during M1 T3–T4 while R refreshes DRAM.`,
        },
      ];

    case 'INC':
    case 'DEC': {
      if (is16BitRegPair(a0)) {
        return [
          {
            shortLabel: 'M1 (6T)',
            label: `M1: Opcode Fetch + 16-bit ${m} ${a0}`,
            kind: 'm1_fetch',
            tCount: 6,
            note: `6T M1 cycle: 4T fetch/decode + 2T internal 16-bit ${m} on ${a0}.`,
          },
        ];
      }
      if (a0 === '(HL)') {
        return [
          {
            shortLabel: 'M1 Fetch',
            label: 'M1: Opcode Fetch',
            kind: 'm1_fetch',
            tCount: 4,
            note: 'Fetch INC/DEC (HL) opcode from PC.',
          },
          {
            shortLabel: 'M2 Mem Rd',
            label: 'M2: Read (HL) + ALU (4T)',
            kind: 'mem_read',
            tCount: 4,
            note: 'RD̅=0 reads byte at (HL); extra T-state computes ALU ±1.',
          },
          {
            shortLabel: 'M3 Mem Wr',
            label: 'M3: Write Back (HL)',
            kind: 'mem_write',
            tCount: 3,
            note: 'WR̅=0 writes updated byte back to address (HL).',
          },
        ];
      }
      return [
        {
          shortLabel: 'M1 Fetch',
          label: `M1: Fetch & ${m} ${a0}`,
          kind: 'm1_fetch',
          tCount: 4,
          note: `8-bit register ${m} completes inside M1 T3–T4.`,
        },
      ];
    }

    case 'LD': {
      // 16-bit loads
      if (is16BitRegPair(a0)) {
        if (a0 === 'SP' && (a1 === 'HL' || a1 === 'IX' || a1 === 'IY')) {
          return [
            {
              shortLabel: 'M1 (6T)',
              label: `M1: Fetch + Copy ${a1}→SP`,
              kind: 'm1_fetch',
              tCount: 6,
              note: `Internal 16-bit transfer ${a1}→SP takes 2 extra T-states in M1.`,
            },
          ];
        }
        if (a1.startsWith('(')) {
          return [
            { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch LD rp,(nn) opcode.' },
            { shortLabel: 'M2 Ptr Lo', label: 'M2: Addr Lo Read', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads low address byte.' },
            { shortLabel: 'M3 Ptr Hi', label: 'M3: Addr Hi Read', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads high address byte.' },
            { shortLabel: 'M4 Data Lo', label: 'M4: Read (nn)', kind: 'mem_read', tCount: 3, note: 'RD̅=0 loads low register byte.' },
            { shortLabel: 'M5 Data Hi', label: 'M5: Read (nn+1)', kind: 'mem_read', tCount: 3, note: 'RD̅=0 loads high register byte.' },
          ];
        }
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch LD ${a0}, nn opcode.` },
          { shortLabel: 'M2 Imm Lo', label: 'M2: Read Low Byte', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads immediate low byte into low register.' },
          { shortLabel: 'M3 Imm Hi', label: 'M3: Read High Byte', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads immediate high byte into high register.' },
        ];
      }

      // Indirect (HL), (BC), (DE)
      const dstIndirectPtr = a0 === '(HL)' || a0 === '(BC)' || a0 === '(DE)';
      const srcIndirectPtr = a1 === '(HL)' || a1 === '(BC)' || a1 === '(DE)';
      if (dstIndirectPtr) {
        if (looksNumeric(a1)) {
          return [
            { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch LD (HL), n opcode.' },
            { shortLabel: 'M2 Imm Rd', label: 'M2: Read Operand n', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches immediate byte n.' },
            { shortLabel: 'M3 Mem Wr', label: 'M3: Write to (HL)', kind: 'mem_write', tCount: 3, note: 'WR̅=0 stores byte at address HL.' },
          ];
        }
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch LD ${a0}, ${a1} opcode.` },
          { shortLabel: 'M2 Mem Wr', label: `M2: Write to ${a0}`, kind: 'mem_write', tCount: 3, note: `WR̅=0 writes ${a1} to memory ${a0}.` },
        ];
      }
      if (srcIndirectPtr) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch LD ${a0}, ${a1} opcode.` },
          { shortLabel: 'M2 Mem Rd', label: `M2: Read ${a1}`, kind: 'mem_read', tCount: 3, note: `RD̅=0 reads memory ${a1} into ${a0}.` },
        ];
      }

      // Direct extended address (nn)
      if (a0.startsWith('(')) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch LD (nn), A opcode.' },
          { shortLabel: 'M2 Addr Lo', label: 'M2: Read Addr Lo', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches low byte of nn.' },
          { shortLabel: 'M3 Addr Hi', label: 'M3: Read Addr Hi', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches high byte of nn.' },
          { shortLabel: 'M4 Mem Wr', label: 'M4: Write (nn)', kind: 'mem_write', tCount: 3, note: 'WR̅=0 writes A to memory (nn).' },
        ];
      }
      if (a1.startsWith('(')) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch LD A, (nn) opcode.' },
          { shortLabel: 'M2 Addr Lo', label: 'M2: Read Addr Lo', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches low byte of nn.' },
          { shortLabel: 'M3 Addr Hi', label: 'M3: Read Addr Hi', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches high byte of nn.' },
          { shortLabel: 'M4 Mem Rd', label: 'M4: Read (nn)', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads byte at (nn) into A.' },
        ];
      }

      if (looksNumeric(a1)) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch LD ${a0}, n opcode.` },
          { shortLabel: 'M2 Imm Rd', label: 'M2: Read Imm n', kind: 'mem_read', tCount: 3, note: `RD̅=0 reads immediate operand into ${a0}.` },
        ];
      }

      return [
        {
          shortLabel: 'M1 Fetch',
          label: `M1: Fetch & Copy ${a1}→${a0}`,
          kind: 'm1_fetch',
          tCount: 4,
          note: `Register-to-register transfer ${a1}→${a0} completes in M1.`,
        },
      ];
    }

    case 'PUSH':
      return [
        { shortLabel: 'M1 (5T)', label: 'M1: Fetch + SP−1', kind: 'm1_fetch', tCount: 5, note: '4T opcode fetch + 1T internal SP decrement.' },
        { shortLabel: 'M2 Stk Hi', label: `M2: Write ${a0} Hi`, kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes high register byte to (SP−1).' },
        { shortLabel: 'M3 Stk Lo', label: `M3: Write ${a0} Lo`, kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes low register byte to (SP−2).' },
      ];

    case 'POP':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch POP ${a0} opcode.` },
        { shortLabel: 'M2 Stk Lo', label: `M2: Read ${a0} Lo`, kind: 'mem_read', tCount: 3, note: 'RD̅=0 pops low byte from (SP), SP←SP+1.' },
        { shortLabel: 'M3 Stk Hi', label: `M3: Read ${a0} Hi`, kind: 'mem_read', tCount: 3, note: 'RD̅=0 pops high byte from (SP), SP←SP+1.' },
      ];

    case 'CALL':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch CALL nn opcode.' },
        { shortLabel: 'M2 Target Lo', label: 'M2: Read Target Lo', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads low byte of target address.' },
        { shortLabel: 'M3 Target Hi', label: 'M3: Read Hi + SP−1', kind: 'mem_read', tCount: 4, note: 'RD̅=0 reads target high byte + 1T SP setup.' },
        { shortLabel: 'M4 Ret Hi', label: 'M4: Push PC Hi', kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes return address high byte onto stack.' },
        { shortLabel: 'M5 Ret Lo', label: 'M5: Push PC Lo', kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes return address low byte; PC←nn.' },
      ];

    case 'RET':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch RET opcode.' },
        { shortLabel: 'M2 Ret Lo', label: 'M2: Pop PC Lo', kind: 'mem_read', tCount: 3, note: 'RD̅=0 pops return address low byte from (SP).' },
        { shortLabel: 'M3 Ret Hi', label: 'M3: Pop PC Hi', kind: 'mem_read', tCount: 3, note: 'RD̅=0 pops return address high byte from (SP+1).' },
      ];

    case 'RST':
      return [
        { shortLabel: 'M1 (5T)', label: 'M1: Fetch + SP−1', kind: 'm1_fetch', tCount: 5, note: 'Fetch RST opcode + 1T SP decrement.' },
        { shortLabel: 'M2 Ret Hi', label: 'M2: Push PC Hi', kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes return PC high byte to stack.' },
        { shortLabel: 'M3 Ret Lo', label: 'M3: Push PC Lo', kind: 'mem_write', tCount: 3, note: 'WR̅=0 pushes return PC low byte; PC←vector.' },
      ];

    case 'JP':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch JP opcode.' },
        { shortLabel: 'M2 Addr Lo', label: 'M2: Read Addr Lo', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches jump address low byte.' },
        { shortLabel: 'M3 Addr Hi', label: 'M3: Read Addr Hi', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches jump address high byte; PC←nn.' },
      ];

    case 'JR':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch JR opcode.' },
        { shortLabel: 'M2 Offset', label: 'M2: Read Offset e', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches signed 8-bit branch offset.' },
        { shortLabel: 'M3 PC+e', label: 'M3: Internal PC+e (5T)', kind: 'internal', tCount: 5, note: 'Internal ALU adds offset e to PC; all bus strobes idle HIGH.' },
      ];

    case 'DJNZ':
      return [
        { shortLabel: 'M1 (5T)', label: 'M1: Fetch + B−1', kind: 'm1_fetch', tCount: 5, note: '4T opcode fetch + 1T internal B←B−1.' },
        { shortLabel: 'M2 Offset', label: 'M2: Read Offset e', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches signed 8-bit loop offset.' },
        { shortLabel: 'M3 PC+e', label: 'M3: Branch PC+e (5T)', kind: 'internal', tCount: 5, note: 'Internal PC←PC+e calculation when B≠0; bus strobes idle HIGH.' },
      ];

    case 'IN':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch IN A, (n) opcode.' },
        { shortLabel: 'M2 Port n', label: 'M2: Read Port Addr n', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches 8-bit port address n from memory.' },
        { shortLabel: 'M3 I/O Rd', label: 'M3: I/O Port Read (4T)', kind: 'io_read', tCount: 4, note: 'IORQ̅=0 & RD̅=0 strobe simultaneously (includes 1 auto wait Tw).' },
      ];

    case 'OUT':
      return [
        { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: 'Fetch OUT (n), A opcode.' },
        { shortLabel: 'M2 Port n', label: 'M2: Read Port Addr n', kind: 'mem_read', tCount: 3, note: 'RD̅=0 fetches 8-bit port address n from memory.' },
        { shortLabel: 'M3 I/O Wr', label: 'M3: I/O Port Write (4T)', kind: 'io_write', tCount: 4, note: 'IORQ̅=0 & WR̅=0 strobe together to latch A onto port n (with 1 auto Tw).' },
      ];

    case 'ADD':
    case 'ADC':
    case 'SUB':
    case 'SBC':
    case 'AND':
    case 'OR':
    case 'XOR':
    case 'CP': {
      if (is16BitRegPair(a0)) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch 16-bit ${m} ${a0}, ${a1} opcode.` },
          { shortLabel: 'M2 ALU Lo', label: 'M2: Internal 16-bit Add Lo', kind: 'internal', tCount: 4, note: 'Internal ALU adds low bytes; control strobes remain HIGH.' },
          { shortLabel: 'M3 ALU Hi', label: 'M3: Internal 16-bit Add Hi', kind: 'internal', tCount: 3, note: 'Internal ALU adds high bytes + carry; flags updated.' },
        ];
      }
      if (a0 === '(HL)' || a1 === '(HL)') {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch ${m} (HL) opcode.` },
          { shortLabel: 'M2 Mem Rd', label: 'M2: Read (HL) + ALU', kind: 'mem_read', tCount: 3, note: `RD̅=0 fetches operand at (HL) and runs ALU ${m}.` },
        ];
      }
      if (looksNumeric(a1 || a0)) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch ${m} n opcode.` },
          { shortLabel: 'M2 Imm Rd', label: 'M2: Read Immediate n', kind: 'mem_read', tCount: 3, note: `RD̅=0 fetches immediate byte n and executes ALU ${m}.` },
        ];
      }
      return [
        {
          shortLabel: 'M1 Fetch',
          label: `M1: Fetch & ALU ${m}`,
          kind: 'm1_fetch',
          tCount: 4,
          note: `Register ALU ${m} completes internally during M1 T3–T4.`,
        },
      ];
    }

    default: {
      if (inst.tStates >= 10) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch ${m} opcode.` },
          { shortLabel: 'M2 Operand', label: 'M2: Operand Fetch', kind: 'mem_read', tCount: 3, note: 'RD̅=0 reads operand byte.' },
          {
            shortLabel: 'M3 Exec',
            label: 'M3: Internal Execute',
            kind: 'internal',
            tCount: Math.max(3, inst.tStates - 7),
            note: 'Internal execution states.',
          },
        ];
      }
      if (inst.tStates >= 7) {
        return [
          { shortLabel: 'M1 Fetch', label: 'M1: Opcode Fetch', kind: 'm1_fetch', tCount: 4, note: `Fetch ${m} opcode.` },
          {
            shortLabel: 'M2 Mem Rd',
            label: 'M2: Memory Read',
            kind: 'mem_read',
            tCount: Math.max(3, inst.tStates - 4),
            note: 'RD̅=0 reads operand from memory.',
          },
        ];
      }
      return [
        {
          shortLabel: 'M1 Fetch',
          label: 'M1: Opcode Fetch',
          kind: 'm1_fetch',
          tCount: Math.max(4, inst.tStates),
          note: `Fetch and execute ${m}.`,
        },
      ];
    }
  }
}

export function buildZ80InstructionTiming(inst: {
  raw: string;
  mnemonic: string;
  args: string[];
  tStates: number;
  address: number;
}): Z80InstructionTimingDiagram {
  const specs = classifyInstructionCycles(inst);

  const cycles: InstructionMachineCycle[] = [];
  const tHeaders: string[] = [];
  const perTStateNotes: string[] = [];
  const clkVals: (0 | 1)[] = [];
  const m1Vals: (0 | 1)[] = [];
  const rdVals: (0 | 1)[] = [];
  const wrVals: (0 | 1)[] = [];
  const iorqVals: (0 | 1)[] = [];

  let cursorT = 0;

  specs.forEach((spec, idx) => {
    const startT = cursorT;
    cycles.push({
      id: `M${idx + 1}`,
      label: spec.label,
      shortLabel: spec.shortLabel,
      kind: spec.kind,
      tCount: spec.tCount,
      startT,
      note: spec.note,
    });

    for (let t = 0; t < spec.tCount; t++) {
      const globalT = cursorT + 1;
      tHeaders.push(`T${globalT}`);

      // 2 half-cycles per T-state: h0 (rising CLK=1), h1 (falling CLK=0)
      clkVals.push(1, 0);

      let m1H0: 0 | 1 = 1;
      let m1H1: 0 | 1 = 1;
      let rdH0: 0 | 1 = 1;
      let rdH1: 0 | 1 = 1;
      let wrH0: 0 | 1 = 1;
      let wrH1: 0 | 1 = 1;
      let iorqH0: 0 | 1 = 1;
      let iorqH1: 0 | 1 = 1;
      let tNote = '';

      if (spec.kind === 'm1_fetch') {
        if (t === 0) {
          m1H0 = 0;
          m1H1 = 0;
          rdH0 = 1;
          rdH1 = 0;
          tNote = `M${idx + 1}·T1: PC placed on A0–A15; M1̅=0 at T1↑, RD̅=0 at T1↓ to start opcode fetch.`;
        } else if (t === 1) {
          m1H0 = 0;
          m1H1 = 0;
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·T2: M1̅=0 and RD̅=0 held LOW while opcode stabilizes on D0–D7.`;
        } else if (t === 2) {
          tNote = `M${idx + 1}·T3: CPU latches opcode at T3↑; M1̅ & RD̅ return HIGH (1) while DRAM refresh begins.`;
        } else {
          tNote = `M${idx + 1}·T${t + 1}: Internal instruction decode / register step; control strobes idle HIGH.`;
        }
      } else if (spec.kind === 'mem_read') {
        if (t === 0) {
          rdH0 = 1;
          rdH1 = 0;
          tNote = `M${idx + 1}·T1: Address driven on A0–A15; RD̅ asserts LOW (0) on falling edge T1↓.`;
        } else if (t === 1) {
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·T2: RD̅=0 enables memory output onto D0–D7.`;
        } else if (t === 2) {
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·T3: Data latched by Z80 on T3↑; RD̅ deasserts HIGH at end of T3↓.`;
        } else {
          tNote = `M${idx + 1}·T${t + 1}: Internal setup / ALU completion; RD̅=1.`;
        }
      } else if (spec.kind === 'mem_write') {
        if (t === 0) {
          tNote = `M${idx + 1}·T1: Target memory address placed on A0–A15; WR̅ remains HIGH (1).`;
        } else if (t === 1) {
          wrH0 = 1;
          wrH1 = 0;
          tNote = `M${idx + 1}·T2: CPU drives write byte on D0–D7; WR̅ pulses LOW (0) at T2↓.`;
        } else if (t === 2) {
          wrH0 = 0;
          wrH1 = 0;
          tNote = `M${idx + 1}·T3: WR̅=0 held LOW through T3 to latch byte into RAM/stack, then returns HIGH.`;
        } else {
          tNote = `M${idx + 1}·T${t + 1}: Internal post-write state; WR̅=1.`;
        }
      } else if (spec.kind === 'io_read') {
        if (t === 0) {
          tNote = `M${idx + 1}·T1: Port address placed on A0–A7; IORQ̅ and RD̅ still idle HIGH (1).`;
        } else if (t === 1) {
          iorqH0 = 0;
          iorqH1 = 0;
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·T2: IORQ̅=0 and RD̅=0 assert together on T2↑ to select I/O port.`;
        } else if (t === 2) {
          iorqH0 = 0;
          iorqH1 = 0;
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·Tw: Automatic Z80 I/O wait state keeps IORQ̅=0 and RD̅=0 LOW.`;
        } else {
          iorqH0 = 0;
          iorqH1 = 0;
          rdH0 = 0;
          rdH1 = 0;
          tNote = `M${idx + 1}·T3: Z80 samples peripheral byte on D0–D7 at T3↑; IORQ̅ & RD̅ release at T3↓.`;
        }
      } else if (spec.kind === 'io_write') {
        if (t === 0) {
          tNote = `M${idx + 1}·T1: Port address placed on A0–A7 and Accumulator byte placed on D0–D7.`;
        } else if (t === 1) {
          iorqH0 = 0;
          iorqH1 = 0;
          wrH0 = 1;
          wrH1 = 0;
          tNote = `M${idx + 1}·T2: IORQ̅=0 asserts at T2↑, followed by WR̅=0 at T2↓.`;
        } else if (t === 2) {
          iorqH0 = 0;
          iorqH1 = 0;
          wrH0 = 0;
          wrH1 = 0;
          tNote = `M${idx + 1}·Tw: Automatic I/O wait state holds IORQ̅=0 & WR̅=0 for external latch setup.`;
        } else {
          iorqH0 = 0;
          iorqH1 = 0;
          wrH0 = 0;
          wrH1 = 0;
          tNote = `M${idx + 1}·T3: Peripheral latches D0–D7 on rising end of IORQ̅/WR̅ at T3↓.`;
        }
      } else {
        tNote = `M${idx + 1}·T${t + 1}: Internal ALU / PC update cycle; M1̅, RD̅, WR̅, and IORQ̅ all idle HIGH (1).`;
      }

      m1Vals.push(m1H0, m1H1);
      rdVals.push(rdH0, rdH1);
      wrVals.push(wrH0, wrH1);
      iorqVals.push(iorqH0, iorqH1);
      perTStateNotes.push(tNote);

      cursorT += 1;
    }
  });

  return {
    raw: inst.raw,
    addressHex: `${(inst.address & 0xffff).toString(16).toUpperCase().padStart(4, '0')}H`,
    totalTStates: cursorT,
    cycles,
    tHeaders,
    perTStateNotes,
    signals: [
      { name: 'CLK', label: 'CLK', activeLow: false, values: clkVals },
      { name: 'M1̅', label: 'M1̅ (Opcode Fetch)', activeLow: true, values: m1Vals },
      { name: 'RD̅', label: 'RD̅ (Read Strobe)', activeLow: true, values: rdVals },
      { name: 'WR̅', label: 'WR̅ (Write Strobe)', activeLow: true, values: wrVals },
      { name: 'IORQ̅', label: 'IORQ̅ (I/O Request)', activeLow: true, values: iorqVals },
    ],
  };
}

export type InterruptLatencyMode = 'im0_rst30' | 'im1_0038' | 'im2_vector' | 'nmi_0066';
export type BackgroundInstrType =
  | 'nop_4t'
  | 'ld_imm_7t'
  | 'ld_mem_13t'
  | 'call_17t'
  | 'ldir_21t';

export interface InterruptLatencyParams {
  clockHz: number;
  intMode: InterruptLatencyMode;
  iff1Enabled: boolean;
  saveContextPush: boolean;
  backgroundInstr: BackgroundInstrType;
  arrivalPhasePct: number; // 0..100
  pollExtraWorkTStates: number; // 0..300
  eventRateHz: number; // peripheral strobe rate
}

export interface TimelineSegment {
  id: string;
  label: string;
  shortLabel: string;
  tCount: number;
  startT: number;
  kind: 'wait' | 'ack' | 'context' | 'poll_check' | 'port_read' | 'masked';
}

export interface InterruptVsPollingResult {
  clockHz: number;
  tPeriodUs: number;
  backgroundInstrLabel: string;
  backgroundInstrT: number;
  isMasked: boolean;
  interruptPath: {
    ackVectorT: number;
    ackLabel: string;
    finishInstrT: number;
    contextSaveT: number;
    portReadT: number;
    totalT: number;
    bestCaseT: number;
    avgCaseT: number;
    worstCaseT: number;
    totalUs: number;
    cpuOverheadPct: number;
    segments: TimelineSegment[];
  };
  pollingPath: {
    pollCheckBodyT: number; // IN A,(82H) 11T + AND 20H 7T + JR Z 12T = 30T
    pollDetectExitT: number; // IN A,(82H) 11T + AND 20H 7T + JR Z(not taken) 7T = 25T
    pollPeriodT: number; // 30T + pollExtraWorkTStates
    missWaitT: number;
    portReadT: number; // IN A,(80H) 11T
    totalT: number;
    bestCaseT: number;
    avgCaseT: number;
    worstCaseT: number;
    totalUs: number;
    cpuOverheadPct: number;
    segments: TimelineSegment[];
  };
  winner: 'interrupt' | 'polling' | 'masked';
  speedupDeltaT: number;
  speedupDeltaUs: number;
  maxTimelineT: number;
}

const BG_INSTR_META: Record<BackgroundInstrType, { label: string; tStates: number }> = {
  nop_4t: { label: 'NOP / LD A, B (4T)', tStates: 4 },
  ld_imm_7t: { label: 'LD A, n / ADD A, n (7T)', tStates: 7 },
  ld_mem_13t: { label: 'LD A, (nn) (13T)', tStates: 13 },
  call_17t: { label: 'CALL nn (17T)', tStates: 17 },
  ldir_21t: { label: 'LDIR Block Byte (21T)', tStates: 21 },
};

const INT_MODE_META: Record<
  InterruptLatencyMode,
  { label: string; ackT: number; isNmi: boolean }
> = {
  im0_rst30: { label: 'IM 0 (RST 30H · F7H)', ackT: 13, isNmi: false },
  im1_0038: { label: 'IM 1 (Fixed 0038H)', ackT: 13, isNmi: false },
  im2_vector: { label: 'IM 2 (Vectored [I:vec])', ackT: 19, isNmi: false },
  nmi_0066: { label: 'NMI̅ (Non-Maskable 0066H)', ackT: 11, isNmi: true },
};

export function solveInterruptVsPollingLatency(
  params: InterruptLatencyParams
): InterruptVsPollingResult {
  const clockHz = Math.max(100_000, params.clockHz);
  const tPeriodUs = 1e6 / clockHz;
  const bgMeta = BG_INSTR_META[params.backgroundInstr];
  const modeMeta = INT_MODE_META[params.intMode];
  const phase = Math.max(0, Math.min(100, params.arrivalPhasePct)) / 100;

  const isMasked = !modeMeta.isNmi && !params.iff1Enabled;

  // --- Hardware Interrupt Path ---
  // Worst-case wait to reach sample edge of current instruction is (bgT - 1) T-states; best case is 0T.
  const maxFinishWaitT = Math.max(0, bgMeta.tStates - 1);
  const finishInstrT = Math.round(phase * maxFinishWaitT);
  const ackVectorT = modeMeta.ackT;
  const contextSaveT = params.saveContextPush ? 11 : 0; // PUSH AF
  const intPortReadT = 11; // IN A, (80H) reading 8255 Port A

  const intBestCaseT = ackVectorT + contextSaveT + intPortReadT;
  const intWorstCaseT = maxFinishWaitT + ackVectorT + contextSaveT + intPortReadT;
  const intAvgCaseT = Math.round((intBestCaseT + intWorstCaseT) / 2);
  const intTotalT = finishInstrT + ackVectorT + contextSaveT + intPortReadT;

  // Total ISR execution cycle includes POP AF (10T) + EI/RETI (14T) for CPU utilization
  const isrServiceCostT =
    ackVectorT + intPortReadT + (params.saveContextPush ? 21 : 0) + 14;
  const intCpuOverheadPct = isMasked
    ? 0
    : Math.min(100, ((params.eventRateHz * isrServiceCostT) / clockHz) * 100);

  const intSegments: TimelineSegment[] = [];
  if (isMasked) {
    intSegments.push({
      id: 'int-masked',
      label: 'Blocked by DI (IFF1 = 0) until EI executes',
      shortLabel: 'MASKED (IFF1=0)',
      tCount: 60,
      startT: 0,
      kind: 'masked',
    });
  } else {
    let cursor = 0;
    if (finishInstrT > 0) {
      intSegments.push({
        id: 'int-finish',
        label: `Finish executing ${bgMeta.label}`,
        shortLabel: `Finish Instr (${finishInstrT}T)`,
        tCount: finishInstrT,
        startT: cursor,
        kind: 'wait',
      });
      cursor += finishInstrT;
    }
    intSegments.push({
      id: 'int-ack',
      label: `${modeMeta.label}: M1̅·IORQ̅ Ack + Push PC`,
      shortLabel: `Ack+PushPC (${ackVectorT}T)`,
      tCount: ackVectorT,
      startT: cursor,
      kind: 'ack',
    });
    cursor += ackVectorT;

    if (contextSaveT > 0) {
      intSegments.push({
        id: 'int-ctx',
        label: 'PUSH AF (Save Accumulator & Flags)',
        shortLabel: 'PUSH AF (11T)',
        tCount: contextSaveT,
        startT: cursor,
        kind: 'context',
      });
      cursor += contextSaveT;
    }

    intSegments.push({
      id: 'int-read',
      label: 'IN A, (80H) — Read 8255 Port A (Clears IBF & INTR)',
      shortLabel: 'IN Port A (11T)',
      tCount: intPortReadT,
      startT: cursor,
      kind: 'port_read',
    });
  }

  // --- 8255 PPI Port C Status Polling Path ---
  // Tight poll: IN A,(82H) [11T] + AND 20H [7T] + JR Z,POLL [12T loop / 7T exit]
  const pollCheckBodyT = 30;
  const pollDetectExitT = 11 + 7 + 7; // 25T when bit is already ready at next sample
  const extraWorkT = Math.max(0, Math.round(params.pollExtraWorkTStates));
  const pollPeriodT = pollCheckBodyT + extraWorkT;
  const maxPollMissT = Math.max(0, pollPeriodT - 1);
  const missWaitT = Math.round(phase * maxPollMissT);
  const pollPortReadT = 11; // IN A, (80H)

  const pollBestCaseT = pollDetectExitT + pollPortReadT;
  const pollWorstCaseT = maxPollMissT + pollDetectExitT + pollPortReadT;
  const pollAvgCaseT = Math.round((pollBestCaseT + pollWorstCaseT) / 2);
  const pollTotalT = missWaitT + pollDetectExitT + pollPortReadT;

  // CPU Utilization:
  // If extraWorkT === 0, CPU spins 100% in the polling loop; otherwise it spends (30T / pollPeriodT) + data-read bursts
  const pollCpuOverheadPct =
    extraWorkT === 0
      ? 100
      : Math.min(
          100,
          (pollCheckBodyT / pollPeriodT) * 100 +
            ((params.eventRateHz * pollPortReadT) / clockHz) * 100
        );

  const pollSegments: TimelineSegment[] = [];
  let pCursor = 0;
  if (missWaitT > 0) {
    pollSegments.push({
      id: 'poll-wait',
      label:
        extraWorkT > 0
          ? `Missed Port C sample; executing ${extraWorkT}T main work + remaining poll loop`
          : 'Missed IN A,(82H) sample edge; waiting for next poll iteration',
      shortLabel: `Poll Miss Wait (${missWaitT}T)`,
      tCount: missWaitT,
      startT: pCursor,
      kind: 'wait',
    });
    pCursor += missWaitT;
  }
  pollSegments.push({
    id: 'poll-check',
    label: 'IN A,(82H) [11T] + AND 20H [7T] + JR Z [7T] sees PC5 (IBF)=1',
    shortLabel: 'Poll Port C=1 (25T)',
    tCount: pollDetectExitT,
    startT: pCursor,
    kind: 'poll_check',
  });
  pCursor += pollDetectExitT;

  pollSegments.push({
    id: 'poll-read',
    label: 'IN A, (80H) — Read 8255 Port A (Clears IBF)',
    shortLabel: 'IN Port A (11T)',
    tCount: pollPortReadT,
    startT: pCursor,
    kind: 'port_read',
  });

  const winner: InterruptVsPollingResult['winner'] = isMasked
    ? 'masked'
    : intTotalT <= pollTotalT
    ? 'interrupt'
    : 'polling';

  const speedupDeltaT = isMasked ? pollTotalT : pollTotalT - intTotalT;
  const maxTimelineT = Math.max(
    isMasked ? 60 : intTotalT,
    pollTotalT,
    36
  );

  return {
    clockHz,
    tPeriodUs,
    backgroundInstrLabel: bgMeta.label,
    backgroundInstrT: bgMeta.tStates,
    isMasked,
    interruptPath: {
      ackVectorT,
      ackLabel: modeMeta.label,
      finishInstrT,
      contextSaveT,
      portReadT: intPortReadT,
      totalT: intTotalT,
      bestCaseT: intBestCaseT,
      avgCaseT: intAvgCaseT,
      worstCaseT: intWorstCaseT,
      totalUs: intTotalT * tPeriodUs,
      cpuOverheadPct: intCpuOverheadPct,
      segments: intSegments,
    },
    pollingPath: {
      pollCheckBodyT,
      pollDetectExitT,
      pollPeriodT,
      missWaitT,
      portReadT: pollPortReadT,
      totalT: pollTotalT,
      bestCaseT: pollBestCaseT,
      avgCaseT: pollAvgCaseT,
      worstCaseT: pollWorstCaseT,
      totalUs: pollTotalT * tPeriodUs,
      cpuOverheadPct: pollCpuOverheadPct,
      segments: pollSegments,
    },
    winner,
    speedupDeltaT,
    speedupDeltaUs: speedupDeltaT * tPeriodUs,
    maxTimelineT,
  };
}

export type InterruptControllerMode = 'im0' | 'im1' | 'im2';
export type DaisyChipKind = 'z80_pio_1' | 'z80_pio_2' | 'ppi_8255';

export interface DaisyModuleConfig {
  id: DaisyChipKind;
  name: string;
  chipType: 'Z80 PIO' | '8255A PPI (+IEI Gate)';
  portRange: string;
  enabled: boolean; // INTE / IE bit
  pending: boolean; // IP (IRQ requested)
  underService: boolean; // IUS (currently inside ISR, cleared by RETI / EOP)
  im2VectorHex: string; // 8-bit vector (even for Z80 PIO)
  isrAddressHex: string; // 16-bit target ISR address for IM 2 table
}

export interface EvaluatedDaisySlot extends DaisyModuleConfig {
  slotIndex: number;
  iei: 0 | 1;
  ieo: 0 | 1;
  canDriveInt: boolean;
  isWinner: boolean;
  statusLabel: 'SERVICING (IUS=1)' | 'READY TO ACK' | 'REQUESTING (BLOCKED)' | 'BLOCKED (IEI=0)' | 'DISABLED' | 'IDLE';
  reason: string;
}

export interface DaisyChainEvalResult {
  mode: InterruptControllerMode;
  iff1Enabled: boolean;
  intPinLow: boolean; // INT_BAR active LOW on CPU pin 16
  slots: EvaluatedDaisySlot[];
  winnerSlotIndex: number | null;
  activeAckVectorByteHex: string;
  activeTargetPcHex: string;
  im0DecodedMnemonic: string;
  im0ValidRst: boolean;
  im2TableAddrHex: string | null;
}

export const IM0_RST_OPCODES: { opcode: number; hex: string; mnemonic: string; targetHex: string }[] = [
  { opcode: 0xc7, hex: 'C7H', mnemonic: 'RST 00H', targetHex: '0000H' },
  { opcode: 0xcf, hex: 'CFH', mnemonic: 'RST 08H', targetHex: '0008H' },
  { opcode: 0xd7, hex: 'D7H', mnemonic: 'RST 10H', targetHex: '0010H' },
  { opcode: 0xdf, hex: 'DFH', mnemonic: 'RST 18H', targetHex: '0018H' },
  { opcode: 0xe7, hex: 'E7H', mnemonic: 'RST 20H', targetHex: '0020H' },
  { opcode: 0xef, hex: 'EFH', mnemonic: 'RST 28H', targetHex: '0028H' },
  { opcode: 0xf7, hex: 'F7H', mnemonic: 'RST 30H', targetHex: '0030H' },
  { opcode: 0xff, hex: 'FFH', mnemonic: 'RST 38H', targetHex: '0038H' },
];

export function decodeIm0Opcode(byteVal: number): {
  hex: string;
  validRst: boolean;
  mnemonic: string;
  targetHex: string;
} {
  const b = byteVal & 0xff;
  const hex = `${b.toString(16).toUpperCase().padStart(2, '0')}H`;
  const rstMatch = IM0_RST_OPCODES.find((r) => r.opcode === b);
  if (rstMatch) {
    return {
      hex,
      validRst: true,
      mnemonic: rstMatch.mnemonic,
      targetHex: rstMatch.targetHex,
    };
  }
  if (b === 0xcd) {
    return {
      hex,
      validRst: false,
      mnemonic: 'CALL nn (3-byte)',
      targetHex: 'Ext Bus',
    };
  }
  if (b === 0x00) {
    return {
      hex,
      validRst: false,
      mnemonic: 'NOP (No Jump)',
      targetHex: 'PC+1',
    };
  }
  return {
    hex,
    validRst: false,
    mnemonic: `Opcode ${hex}`,
    targetHex: 'Custom',
  };
}

function parseCleanHexByte(s: string, fallback = 0x40): number {
  const clean = s.replace(/[^0-9A-Fa-f]/g, '').slice(0, 2);
  if (!clean) return fallback;
  return parseInt(clean, 16) & 0xff;
}

function parseCleanHexWord(s: string, fallback = 0x1000): number {
  const clean = s.replace(/[^0-9A-Fa-f]/g, '').slice(0, 4);
  if (!clean) return fallback;
  return parseInt(clean, 16) & 0xffff;
}

export function evaluateZ80DaisyChain(params: {
  modules: DaisyModuleConfig[];
  mode: InterruptControllerMode;
  iff1Enabled: boolean;
  iRegHex: string;
  im0BufferByte: number;
}): DaisyChainEvalResult {
  const { modules, mode, iff1Enabled, iRegHex, im0BufferByte } = params;
  let runningIei: 0 | 1 = 1; // Slot 0 IEI tied to +5V
  let winnerSlotIndex: number | null = null;

  const slots: EvaluatedDaisySlot[] = modules.map((mod, idx) => {
    const iei: 0 | 1 = runningIei;
    const activeReq = mod.enabled && mod.pending;
    const blockingChain = mod.underService || (activeReq && iei === 1);
    const ieo: 0 | 1 = iei === 1 && !blockingChain ? 1 : 0;

    let isWinner = false;
    let statusLabel: EvaluatedDaisySlot['statusLabel'] = 'IDLE';
    let reason = 'No interrupt requested; IEI passes cleanly to IEO.';

    if (mod.underService) {
      statusLabel = 'SERVICING (IUS=1)';
      reason = 'IUS latch active: holds IEO=0 to block lower-priority modules until RETI.';
    } else if (!mod.enabled) {
      statusLabel = 'DISABLED';
      reason =
        mod.chipType === 'Z80 PIO'
          ? 'PIO Interrupt Enable disabled; ignores peripheral strobe and passes IEI→IEO.'
          : '8255 PC4 (INTE) = 0; INTR stays 0 even if IBF=1.';
    } else if (activeReq && iei === 1 && winnerSlotIndex === null) {
      isWinner = true;
      winnerSlotIndex = idx;
      statusLabel = 'READY TO ACK';
      reason =
        'Highest-priority unblocked requester (IEI=1, IP=1, IUS=0). Pulls IEO=0 and INT̅=0.';
    } else if (activeReq && iei === 0) {
      statusLabel = 'BLOCKED (IEI=0)';
      reason = 'Request pending (IP=1), but IEI=0 from higher-priority upstream module.';
    } else if (activeReq) {
      statusLabel = 'REQUESTING (BLOCKED)';
      reason = 'Waiting in daisy-chain.';
    } else if (iei === 0) {
      statusLabel = 'BLOCKED (IEI=0)';
      reason = 'Upstream module holds IEO=0; downstream IEI=0.';
    }

    runningIei = ieo;
    return {
      ...mod,
      slotIndex: idx,
      iei,
      ieo,
      canDriveInt: activeReq,
      isWinner,
      statusLabel,
      reason,
    };
  });

  const intPinLow = slots.some((s) => s.canDriveInt && s.iei === 1);
  const im0Decoded = decodeIm0Opcode(im0BufferByte);
  const iReg = parseCleanHexByte(iRegHex, 0x20);

  let activeAckVectorByteHex = '—';
  let activeTargetPcHex = 'Main PC';
  let im2TableAddrHex: string | null = null;

  if (winnerSlotIndex !== null) {
    const win = slots[winnerSlotIndex];
    if (mode === 'im0') {
      activeAckVectorByteHex = im0Decoded.hex;
      activeTargetPcHex = im0Decoded.targetHex;
    } else if (mode === 'im1') {
      activeAckVectorByteHex = 'Ignored';
      activeTargetPcHex = '0038H';
    } else {
      const vec = parseCleanHexByte(win.im2VectorHex, 0x40);
      const tbl = (iReg << 8) | vec;
      const isr = parseCleanHexWord(win.isrAddressHex, 0x1000);
      activeAckVectorByteHex = `${vec.toString(16).toUpperCase().padStart(2, '0')}H`;
      im2TableAddrHex = `${tbl.toString(16).toUpperCase().padStart(4, '0')}H`;
      activeTargetPcHex = `${isr.toString(16).toUpperCase().padStart(4, '0')}H`;
    }
  }

  return {
    mode,
    iff1Enabled,
    intPinLow,
    slots,
    winnerSlotIndex,
    activeAckVectorByteHex,
    activeTargetPcHex,
    im0DecodedMnemonic: im0Decoded.mnemonic,
    im0ValidRst: im0Decoded.validRst,
    im2TableAddrHex,
  };
}

