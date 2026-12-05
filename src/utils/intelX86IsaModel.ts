export type IntelCpuMode = 'real_8086' | 'protected_ia32' | 'long_x86_64';

export type X86SubRegSlice = 'RAX' | 'EAX' | 'AX' | 'AH' | 'AL';

export interface X86FlagsState {
  cf: boolean; // Carry
  pf: boolean; // Parity
  af: boolean; // Auxiliary Carry
  zf: boolean; // Zero
  sf: boolean; // Sign
  iflag: boolean; // Interrupt Enable
  df: boolean; // Direction
  of: boolean; // Overflow
}

export interface IntelX86StepState {
  mode: IntelCpuMode;
  stepIndex: number;
  rip: bigint;
  rsp: bigint;
  rbp: bigint;
  rax: bigint;
  rbx: bigint;
  rcx: bigint;
  rdx: bigint;
  rsi: bigint;
  rdi: bigint;
  cs: number;
  ds: number;
  ss: number;
  es: number;
  cpl: 0 | 1 | 2 | 3;
  cr0Pg: boolean;
  flags: X86FlagsState;
  stackSlots: { addrHex: string; valueHex: string; label: string }[];
  lastEffect: string;
}

export interface IntelX86ProgramPreset {
  id: string;
  title: string;
  mode: IntelCpuMode;
  summary: string;
  instructions: string[];
  initialState: Omit<IntelX86StepState, 'stepIndex' | 'lastEffect'>;
}

export const INTEL_ISA_EVOLUTION_ROWS = [
  {
    generation: 'Intel 8085 (1976)',
    width: '8-bit ALU / 16-bit Addr',
    maxRam: '64 KB',
    addressing: 'Direct flat 16-bit + Isolated 256 I/O ports',
    privilege: 'None (Single bare-metal ring)',
    labSuitability: 'Ideal for T-state buses, 74LS138 decoding & breadboard wiring',
  },
  {
    generation: 'Intel 8086 (1978)',
    width: '16-bit ALU / 20-bit Addr',
    maxRam: '1 MB',
    addressing: 'Real-Mode Segment:Offset → (Seg << 4) + Off',
    privilege: 'None (Direct IN/OUT & memory access)',
    labSuitability: 'Great for 16-bit assembly, segmentation & 8255/8253 hardware labs',
  },
  {
    generation: 'Intel 80386 / IA-32 (1985)',
    width: '32-bit ALU / 32-bit Addr',
    maxRam: '4 GB',
    addressing: 'Protected Mode GDT descriptors + 2-level 4 KB paging',
    privilege: 'Ring 0 (Kernel) – Ring 3 (User)',
    labSuitability: 'Systems programming: OS bootloaders, GDT, page tables & syscalls',
  },
  {
    generation: '8th Gen Core / x86-64 (2017)',
    width: '64-bit ALU / 48-bit Virt',
    maxRam: '64 GB+ (DDR4)',
    addressing: 'Long Mode flat 64-bit + 4-level paging (PML4 → PT)',
    privilege: 'Ring 0–3 + Hypervisor VMX + PCIe/ACPI',
    labSuitability: 'Too complex for bare-metal pin labs; best for x86-64 ISA & cache study',
  },
];

export const INTEL_X86_PRESETS: IntelX86ProgramPreset[] = [
  {
    id: 'real_8086_seg',
    title: '8086 Real-Mode Segmented Array & Stack',
    mode: 'real_8086',
    summary: 'Computes 20-bit physical address DS:BX = (2000H << 4) + 0140H = 20140H and saves AX on stack.',
    instructions: [
      'MOV AX, 2000H',
      'MOV DS, AX',
      'MOV BX, 0140H',
      'MOV AX, 1234H',
      'ADD AL, 50H',
      'PUSH AX',
      'SUB AX, 0200H',
      'POP BX',
    ],
    initialState: {
      mode: 'real_8086',
      rip: 0x0100n,
      rsp: 0xfffen,
      rbp: 0x0000n,
      rax: 0x0000n,
      rbx: 0x0000n,
      rcx: 0x0004n,
      rdx: 0x0080n,
      rsi: 0x0000n,
      rdi: 0x0000n,
      cs: 0x1000,
      ds: 0x1000,
      ss: 0x3000,
      es: 0x1000,
      cpl: 0,
      cr0Pg: false,
      flags: { cf: false, pf: true, af: false, zf: false, sf: false, iflag: true, df: false, of: false },
      stackSlots: [
        { addrHex: '3000:FFFE', valueHex: '0000', label: 'Initial SS:SP Top' },
      ],
    },
  },
  {
    id: 'ia32_protected_call',
    title: 'IA-32 Protected Mode Stack & Register Zeroing',
    mode: 'protected_ia32',
    summary: 'Demonstrates 32-bit EAX/EBX arithmetic, paging enabled (CR0.PG=1), and Ring-3 user-space stack frames.',
    instructions: [
      'MOV EAX, 00401000H',
      'MOV EBX, 00000028H',
      'ADD EAX, EBX',
      'PUSH EAX',
      'MOV AX, FFFFH',
      'SUB EAX, 00400000H',
      'POP ECX',
    ],
    initialState: {
      mode: 'protected_ia32',
      rip: 0x08048400n,
      rsp: 0xbfff0400n,
      rbp: 0xbfff0420n,
      rax: 0x11223344n,
      rbx: 0x00000000n,
      rcx: 0x00000000n,
      rdx: 0x00000001n,
      rsi: 0x00000000n,
      rdi: 0x00000000n,
      cs: 0x001b,
      ds: 0x0023,
      ss: 0x0023,
      es: 0x0023,
      cpl: 3,
      cr0Pg: true,
      flags: { cf: false, pf: false, af: false, zf: false, sf: false, iflag: true, df: false, of: false },
      stackSlots: [
        { addrHex: 'BFFF0404', valueHex: '08048390', label: 'Saved Return EIP' },
        { addrHex: 'BFFF0400', valueHex: 'BFFF0420', label: 'Saved Caller EBP' },
      ],
    },
  },
  {
    id: 'x86_64_aliasing',
    title: 'x86-64 (8th Gen) 64/32/16/8-Bit Register Aliasing',
    mode: 'long_x86_64',
    summary: 'Shows how writing EAX zeroes the upper 32 bits of RAX, whereas writing AX or AL preserves upper bits.',
    instructions: [
      'MOV RAX, DEADBEEF12345678H',
      'MOV AL, AAH',
      'MOV AX, 00FFH',
      'MOV EAX, 0000CAFEH',
      'ADD RAX, 00000002H',
      'PUSH RAX',
      'XOR EAX, EAX',
      'POP RBX',
    ],
    initialState: {
      mode: 'long_x86_64',
      rip: 0x0000000000401120n,
      rsp: 0x00007fffffffe100n,
      rbp: 0x00007fffffffe120n,
      rax: 0x0123456789abcdefn,
      rbx: 0x0000000000000000n,
      rcx: 0x0000000000000010n,
      rdx: 0x0000000000000000n,
      rsi: 0x00007fffffffe200n,
      rdi: 0x0000000000000001n,
      cs: 0x0033,
      ds: 0x002b,
      ss: 0x002b,
      es: 0x002b,
      cpl: 3,
      cr0Pg: true,
      flags: { cf: false, pf: true, af: false, zf: false, sf: false, iflag: true, df: false, of: false },
      stackSlots: [
        { addrHex: '00007FFFFFFFE108', valueHex: '0000000000401000', label: 'Call Return RIP' },
        { addrHex: '00007FFFFFFFE100', valueHex: '00007FFFFFFFE120', label: 'Caller RBP' },
      ],
    },
  },
];

export function formatBigHex(val: bigint, digits = 16): string {
  const mask = (1n << BigInt(digits * 4)) - 1n;
  return (val & mask).toString(16).toUpperCase().padStart(digits, '0');
}

export function extractRaxSubSlices(rax: bigint) {
  const u64 = rax & 0xffffffffffffffffn;
  const u32 = u64 & 0xffffffffn;
  const u16 = u64 & 0xffffn;
  const ah = (u16 >> 8n) & 0xffn;
  const al = u16 & 0xffn;
  return {
    raxHex: formatBigHex(u64, 16),
    upper32Hex: formatBigHex(u64 >> 32n, 8),
    eaxHex: formatBigHex(u32, 8),
    axHex: formatBigHex(u16, 4),
    ahHex: formatBigHex(ah, 2),
    alHex: formatBigHex(al, 2),
  };
}

export function applySubSliceWrite(currentRax: bigint, slice: X86SubRegSlice, newValHex: string): bigint {
  const cleaned = newValHex.replace(/[^0-9a-fA-F]/g, '');
  const parsed = cleaned ? BigInt('0x' + cleaned) : 0n;
  if (slice === 'RAX') return parsed & 0xffffffffffffffffn;
  // Architectural x86-64 rule: writing a 32-bit sub-register zero-extends bits 63..32!
  if (slice === 'EAX') return parsed & 0xffffffffn;
  // Writing 16-bit AX or 8-bit AH/AL preserves upper bits!
  if (slice === 'AX') return (currentRax & ~0xffffn) | (parsed & 0xffffn);
  if (slice === 'AH') return (currentRax & ~0xff00n) | ((parsed & 0xffn) << 8n);
  return (currentRax & ~0xffn) | (parsed & 0xffn);
}

export function computeRealModePhysicalAddr(seg: number, offset: number) {
  const s = seg & 0xffff;
  const o = offset & 0xffff;
  const phys = ((s << 4) + o) & 0xfffff;
  return {
    segHex: s.toString(16).toUpperCase().padStart(4, '0'),
    offHex: o.toString(16).toUpperCase().padStart(4, '0'),
    shiftedHex: (s << 4).toString(16).toUpperCase().padStart(5, '0'),
    physHex: phys.toString(16).toUpperCase().padStart(5, '0'),
  };
}

export function decode4LevelPagingAddress(virtualAddrHex: string) {
  const cleaned = virtualAddrHex.replace(/[^0-9a-fA-F]/g, '').slice(-12);
  const v = BigInt('0x' + (cleaned || '0'));
  const pml4 = Number((v >> 39n) & 0x1ffn);
  const pdpt = Number((v >> 30n) & 0x1ffn);
  const pd = Number((v >> 21n) & 0x1ffn);
  const pt = Number((v >> 12n) & 0x1ffn);
  const offset = Number(v & 0xfffn);
  const canonicalHigh = (v & (1n << 47n)) !== 0n ? 'FFFF' : '0000';
  return {
    canonicalPrefix: canonicalHigh,
    pml4,
    pdpt,
    pd,
    pt,
    offset,
    offsetHex: offset.toString(16).toUpperCase().padStart(3, '0'),
  };
}

function parseHexImm(token: string): bigint {
  const clean = token.trim().replace(/H$/i, '').replace(/^0X/i, '');
  return BigInt('0x' + (clean || '0'));
}

export function stepIntelX86Preset(
  preset: IntelX86ProgramPreset,
  state: IntelX86StepState
): IntelX86StepState {
  if (state.stepIndex >= preset.instructions.length) {
    return state;
  }
  const instr = preset.instructions[state.stepIndex].trim();
  const next: IntelX86StepState = {
    ...state,
    flags: { ...state.flags },
    stackSlots: [...state.stackSlots],
    stepIndex: state.stepIndex + 1,
    rip: state.rip + (state.mode === 'real_8086' ? 3n : 4n),
    lastEffect: `Executed ${instr}`,
  };

  const upper = instr.toUpperCase();
  const [op, restRaw] = upper.split(/\s+(.+)/);
  const parts = (restRaw ?? '').split(',').map((s) => s.trim());

  const updateBasicFlags = (val: bigint, bits: 8 | 16 | 32 | 64) => {
    const mask = (1n << BigInt(bits)) - 1n;
    const masked = val & mask;
    next.flags.zf = masked === 0n;
    next.flags.sf = (masked & (1n << BigInt(bits - 1))) !== 0n;
    let ones = 0;
    const lowByte = Number(masked & 0xffn);
    for (let b = 0; b < 8; b++) if ((lowByte >> b) & 1) ones++;
    next.flags.pf = ones % 2 === 0;
  };

  if (op === 'MOV' && parts.length === 2) {
    const [dst, src] = parts;
    const imm = src === 'AX' ? next.rax & 0xffffn : src === 'EBX' ? next.rbx & 0xffffffffn : parseHexImm(src);
    if (dst === 'RAX') {
      next.rax = imm & 0xffffffffffffffffn;
      next.lastEffect = `Loaded 64-bit RAX ← 0x${formatBigHex(next.rax, 16)}`;
    } else if (dst === 'EAX') {
      next.rax = imm & 0xffffffffn; // Zero-extends upper 32 bits!
      next.lastEffect = `Wrote EAX ← 0x${formatBigHex(next.rax, 8)} (CPU auto-zeroed bits 63..32 of RAX)`;
    } else if (dst === 'AX') {
      next.rax = (next.rax & ~0xffffn) | (imm & 0xffffn);
      next.lastEffect = `Wrote AX ← 0x${formatBigHex(imm & 0xffffn, 4)} (upper 48 bits of RAX preserved)`;
    } else if (dst === 'AL') {
      next.rax = (next.rax & ~0xffn) | (imm & 0xffn);
      next.lastEffect = `Wrote AL ← 0x${formatBigHex(imm & 0xffn, 2)} (bits 63..8 preserved)`;
    } else if (dst === 'EBX') {
      next.rbx = imm & 0xffffffffn;
      next.lastEffect = `Wrote EBX ← 0x${formatBigHex(next.rbx, 8)}`;
    } else if (dst === 'BX') {
      next.rbx = (next.rbx & ~0xffffn) | (imm & 0xffffn);
      next.lastEffect = `Wrote BX ← 0x${formatBigHex(imm & 0xffffn, 4)}`;
    } else if (dst === 'DS') {
      next.ds = Number(imm & 0xffffn);
      next.lastEffect = `Updated DS segment ← ${next.ds.toString(16).toUpperCase().padStart(4, '0')}H`;
    }
  } else if (op === 'ADD' && parts.length === 2) {
    const [dst, src] = parts;
    const addVal = src === 'EBX' ? next.rbx & 0xffffffffn : parseHexImm(src);
    if (dst === 'AL') {
      const sum = (next.rax & 0xffn) + (addVal & 0xffn);
      next.flags.cf = sum > 0xffn;
      next.rax = (next.rax & ~0xffn) | (sum & 0xffn);
      updateBasicFlags(sum, 8);
      next.lastEffect = `AL ← AL + 0x${formatBigHex(addVal, 2)} = 0x${formatBigHex(sum & 0xffn, 2)}`;
    } else if (dst === 'EAX') {
      const sum = (next.rax & 0xffffffffn) + (addVal & 0xffffffffn);
      next.flags.cf = sum > 0xffffffffn;
      next.rax = sum & 0xffffffffn;
      updateBasicFlags(sum, 32);
      next.lastEffect = `EAX ← 0x${formatBigHex(next.rax, 8)} (upper RAX zeroed)`;
    } else if (dst === 'RAX') {
      const sum = next.rax + addVal;
      next.flags.cf = sum > 0xffffffffffffffffn;
      next.rax = sum & 0xffffffffffffffffn;
      updateBasicFlags(sum, 64);
      next.lastEffect = `RAX ← 0x${formatBigHex(next.rax, 16)}`;
    }
  } else if (op === 'SUB' && parts.length === 2) {
    const [dst, src] = parts;
    const subVal = parseHexImm(src);
    if (dst === 'AX') {
      const cur = next.rax & 0xffffn;
      next.flags.cf = cur < (subVal & 0xffffn);
      const diff = (cur - (subVal & 0xffffn)) & 0xffffn;
      next.rax = (next.rax & ~0xffffn) | diff;
      updateBasicFlags(diff, 16);
      next.lastEffect = `AX ← 0x${formatBigHex(diff, 4)} (CF=${next.flags.cf ? 1 : 0})`;
    } else if (dst === 'EAX') {
      const cur = next.rax & 0xffffffffn;
      next.flags.cf = cur < (subVal & 0xffffffffn);
      const diff = (cur - (subVal & 0xffffffffn)) & 0xffffffffn;
      next.rax = diff;
      updateBasicFlags(diff, 32);
      next.lastEffect = `EAX ← 0x${formatBigHex(diff, 8)}`;
    }
  } else if (op === 'XOR' && parts.length === 2 && parts[0] === 'EAX' && parts[1] === 'EAX') {
    next.rax = 0n;
    next.flags.zf = true;
    next.flags.cf = false;
    next.flags.of = false;
    next.flags.sf = false;
    next.flags.pf = true;
    next.lastEffect = 'XOR EAX, EAX: architectural idiom clearing full 64-bit RAX=0, ZF=1';
  } else if (op === 'PUSH' && parts.length === 1) {
    const reg = parts[0];
    const stepBytes = reg === 'RAX' ? 8n : reg === 'EAX' ? 4n : 2n;
    const digits = reg === 'RAX' ? 16 : reg === 'EAX' ? 8 : 4;
    const val = reg === 'RAX' ? next.rax : reg === 'EAX' ? next.rax & 0xffffffffn : next.rax & 0xffffn;
    next.rsp = (next.rsp - stepBytes) & 0xffffffffffffffffn;
    const addrLabel =
      next.mode === 'real_8086'
        ? `${next.ss.toString(16).toUpperCase().padStart(4, '0')}:${formatBigHex(next.rsp, 4)}`
        : formatBigHex(next.rsp, next.mode === 'protected_ia32' ? 8 : 16);
    next.stackSlots.push({
      addrHex: addrLabel,
      valueHex: formatBigHex(val, digits),
      label: `PUSH ${reg}`,
    });
    next.lastEffect = `Decremented ${next.mode === 'real_8086' ? 'SP' : next.mode === 'protected_ia32' ? 'ESP' : 'RSP'} by ${stepBytes} bytes and pushed ${reg}`;
  } else if (op === 'POP' && parts.length === 1) {
    const reg = parts[0];
    const stepBytes = reg === 'RBX' ? 8n : reg === 'ECX' ? 4n : 2n;
    const popped = next.stackSlots.pop();
    const val = popped ? BigInt('0x' + popped.valueHex) : 0n;
    next.rsp = (next.rsp + stepBytes) & 0xffffffffffffffffn;
    if (reg === 'BX') next.rbx = (next.rbx & ~0xffffn) | (val & 0xffffn);
    else if (reg === 'ECX') next.rcx = val & 0xffffffffn;
    else if (reg === 'RBX') next.rbx = val & 0xffffffffffffffffn;
    next.lastEffect = `Popped stack word into ${reg} and incremented stack pointer by ${stepBytes} bytes`;
  }

  return next;
}
