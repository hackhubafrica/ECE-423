import { MpuCourseCode, MpuLabType, MpuModule, MpuSyllabusTopic } from '../types/microprocessor';

export const MPU_MODULE_META: Record<
  MpuModule,
  { course: MpuCourseCode; title: string; shortTitle: string; examFocus: string }
> = {
  // ECE 382
  [MpuModule.MPU_ARCH]: {
    course: 'ece382',
    title: 'Microprocessor Architecture & Bus Organization',
    shortTitle: 'CPU & Buses',
    examFocus: 'ALU, Registers, Word Flow & State Transitions',
  },
  [MpuModule.MPU_ISA]: {
    course: 'ece382',
    title: 'Z80 Instruction Set, Addressing Modes & Stack',
    shortTitle: 'ISA & Assembly',
    examFocus: 'Opcodes, Flags, Stack & Subroutines',
  },
  [MpuModule.MPU_TIMING_MEM]: {
    course: 'ece382',
    title: 'Machine Cycles, Timing Diagrams & Memory Decoding',
    shortTitle: 'Timing & Memory',
    examFocus: 'M1 Fetch, Read/Write & 74LS138 Allocation',
  },
  [MpuModule.MPU_IO_DMA]: {
    course: 'ece382',
    title: 'Interfacing Basics, Interrupt I/O & DMA',
    shortTitle: 'I/O & DMA',
    examFocus: 'Polled vs Interrupt I/O, DMA & Selection',
  },
  // ECE 481
  [MpuModule.IFC_DECODING]: {
    course: 'ece481',
    title: 'I/O Mapping & 74LS138 Address Decoding',
    shortTitle: 'I/O & Decoding',
    examFocus: 'Exam Q3 (2732) & Q5 (Memory vs Peripheral I/O)',
  },
  [MpuModule.IFC_INTERRUPTS]: {
    course: 'ece481',
    title: 'Interrupt Structures, RST Vectors & Key Debouncing',
    shortTitle: 'Interrupts & Debounce',
    examFocus: 'CAT II Q4, Exam Q4 (IM 0/1/2, RST 30H) & Q5(c)',
  },
  [MpuModule.IFC_PIO_HANDSHAKE]: {
    course: 'ece481',
    title: 'Z80 PIO Modes, Handshaking & Polling Programs',
    shortTitle: 'Z80 PIO & Loops',
    examFocus: 'CAT II Q1–Q3 & Exam Q2, Q6, Q7',
  },
  [MpuModule.IFC_PERIPHERALS_APPS]: {
    course: 'ece481',
    title: '8255/8253/8279/8251, ADC/DAC & Microprocessor Buses',
    shortTitle: '8255/8253 & Apps',
    examFocus: 'PPI, PIT, USART, Stepper, RS-232/GPIB/USB',
  },
};

export const MPU_MODULES_BY_COURSE: Record<MpuCourseCode, MpuModule[]> = {
  ece382: [
    MpuModule.MPU_ARCH,
    MpuModule.MPU_ISA,
    MpuModule.MPU_TIMING_MEM,
    MpuModule.MPU_IO_DMA,
  ],
  ece481: [
    MpuModule.IFC_DECODING,
    MpuModule.IFC_INTERRUPTS,
    MpuModule.IFC_PIO_HANDSHAKE,
    MpuModule.IFC_PERIPHERALS_APPS,
  ],
};

export const MPU_SYLLABUS_TOPICS: MpuSyllabusTopic[] = [
  // =========================================================================
  // ECE 382: MICROPROCESSOR SYSTEMS & ASSEMBLY LANGUAGE PROGRAMMING (3 UNITS)
  // =========================================================================
  {
    id: 'mpu_buses_alu',
    course: 'ece382',
    module: MpuModule.MPU_ARCH,
    title: 'Ideal vs Practical Microprocessor, System Buses & ALU',
    keyFormula: 'Address Space = 2ⁿ locations (Z80: 2¹⁶ = 64 KB)',
    catPriority: 'Critical',
    summary:
      'Unidirectional 16-bit address bus (A0–A15), bidirectional 8-bit data bus (D0–D7), control bus (MREQ̅, IORQ̅, RD̅, WR̅, INT̅, BUSRQ̅), internal general/index registers, and ALU operations.',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'mpu_word_flow',
    course: 'ece382',
    module: MpuModule.MPU_ARCH,
    title: 'Instruction Word Flow, Data Word Flow & State Transitions',
    keyFormula: 'Fetch (PC → MAR → MDR → IR) → Decode → Execute',
    catPriority: 'High',
    summary:
      'Follow how opcodes stream from memory to the Instruction Register during M1 while operand data flows between RAM/I/O, temporary buffers, and the Accumulator/ALU across clock states.',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
    recommendedCalc: 'delay_loop',
  },
  {
    id: 'mpu_addressing_flags',
    course: 'ece382',
    module: MpuModule.MPU_ISA,
    title: 'Addressing Modes, Status Register (Flags) & Opcodes',
    keyFormula: 'F = [S Z X H X P/V N C]',
    catPriority: 'Critical',
    summary:
      'Immediate, Register, Direct/Extended, Register Indirect (HL/BC/DE), Indexed (IX+d / IY+d), Relative, and Implied addressing; Z80 Sign, Zero, Half-Carry, Parity/Overflow, Subtract, and Carry flags.',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'mpu_stack_subroutines',
    course: 'ece382',
    module: MpuModule.MPU_ISA,
    title: 'Stack Pointer (LIFO), Subroutines, Flowcharts & Assembly Aids',
    keyFormula: 'PUSH: SP ← SP − 2;  POP: SP ← SP + 2',
    catPriority: 'Exam Core',
    summary:
      'LIFO stack growth toward lower addresses, CALL/RET PC preservation, register-pair swapping, structured flowcharts, and roles of assembler, compiler, linker, loader, and system monitor.',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'mpu_machine_cycles',
    course: 'ece382',
    module: MpuModule.MPU_TIMING_MEM,
    title: 'Machine Cycle Timing Diagrams (Fetch, Read, Write, IntAck)',
    keyFormula: 'T_exec = (Σ T-states) / f_clk',
    catPriority: 'Critical',
    summary:
      'T1–T4 opcode fetch (M1) with dynamic RAM refresh on T3–T4, 3-T-state Memory Read/Write, I/O wait insertion (TW), and accurate software delay loop T-state budgeting.',
    recommendedLab: MpuLabType.MACHINE_TIMING,
    recommendedCalc: 'delay_loop',
  },
  {
    id: 'mpu_memory_decoding',
    course: 'ece382',
    module: MpuModule.MPU_TIMING_MEM,
    title: 'Memory Organization, Address Allocation & 74LS138 Decoding',
    keyFormula: 'Capacity = 2ᵐ × n bits (2732: 2¹² × 8 = 4096 B)',
    catPriority: 'Exam Core',
    summary:
      'Full vs partial address decoding, mapping ROM/EPROM and static RAM banks without bus contention using 74LS138 3-to-8 decoders and logic gates.',
    recommendedLab: MpuLabType.MEMORY_DECODER,
    recommendedCalc: 'memory_sizing',
  },
  {
    id: 'mpu_io_dma',
    course: 'ece382',
    module: MpuModule.MPU_IO_DMA,
    title: 'CPU-Initiated I/O, Device Interrupts, DMA & MPU Selection',
    keyFormula: 'BUSRQ̅ → CPU tri-states buses → BUSAK̅',
    catPriority: 'High',
    summary:
      'Unconditional vs conditional (polled) I/O, interrupt-driven transfers, Direct Memory Access bus arbitration, and engineering methodology for selecting a microprocessor.',
    recommendedLab: MpuLabType.MACHINE_TIMING,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'mpu_intel_x86_isa',
    course: 'ece382',
    module: MpuModule.MPU_ISA,
    title: 'Intel x86 ISA Evolution: 8086 Segmentation to 8th Gen x86-64',
    keyFormula: 'Phys₂₀ = (Seg << 4) + Off  |  EAX write zeroes RAX[63:32]',
    catPriority: 'High',
    summary:
      'Compare 8086 20-bit real-mode segmentation with IA-32 protected mode, 64-bit RAX/EAX/AX/AL sub-register aliasing, RFLAGS, and 4-level OS virtual paging (PML4 → PT).',
    recommendedLab: MpuLabType.INTEL_X86_ISA,
  },

  // =========================================================================
  // ECE 481: MICROPROCESSOR INTERFACING & APPLICATIONS (3 UNITS)
  // =========================================================================
  {
    id: 'ifc_io_mapping',
    course: 'ece481',
    module: MpuModule.IFC_DECODING,
    title: 'Memory-Mapped I/O vs Peripheral-Mapped (Isolated) I/O',
    keyFormula: 'MREQ̅ (16-bit mem addr) vs IORQ̅ (8-bit port IN/OUT)',
    catPriority: 'Exam Core',
    summary:
      'Distinguish Memory-Mapped I/O (uses MREQ̅, full 64 KB instructions like LD A,(nn)) from Peripheral-Mapped I/O (uses IORQ̅, IN/OUT, 256 ports) and decode latch circuits such as Exam Q5.',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'ifc_eprom_74ls138',
    course: 'ece481',
    module: MpuModule.IFC_DECODING,
    title: '2732 EPROM & 74LS138 3-to-8 Decoder Interfacing',
    keyFormula: '74LS138 Active ⇔ E1̅=0 · E2̅=0 · E3=1',
    catPriority: 'Exam Core',
    summary:
      'Interfacing 4096×8 2732 EPROM (CE̅, OE̅, A11–A0) to Z80 via 74LS138 decoder truth table, bus buffering, and read cycle control sequence (Exam Q3).',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'memory_sizing',
  },
  {
    id: 'ifc_interrupt_modes',
    course: 'ece481',
    module: MpuModule.IFC_INTERRUPTS,
    title: 'Maskable vs NMI & Z80 Interrupt Modes (IM 0, IM 1, IM 2)',
    keyFormula: 'IM 1 → 0038H;  IM 2 Vector = (I × 256) + DataBus',
    catPriority: 'Critical',
    summary:
      'Compare NMI̅ (edge-triggered, 0066H, un-maskable) with INT̅ (level-triggered, EI/DI) and master Z80 IM 0 (opcode on bus), IM 1 (fixed 0038H), and IM 2 (vectored pointer table)—CAT II Q4 & Exam Q4.',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'delay_loop',
  },
  {
    id: 'ifc_rst_debounce',
    course: 'ece481',
    module: MpuModule.IFC_INTERRUPTS,
    title: 'RST 30H (F7H) Hardware Vector Circuit & NAND Key Debouncing',
    keyFormula: 'RST 30H opcode = F7H (1111 0111₂)',
    catPriority: 'Exam Core',
    summary:
      'Design tri-state buffer circuit gated by INTA̅ (M1̅·IORQ̅) to jam F7H during Mode 0 acknowledge, plus cross-coupled NAND SR latch eliminating mechanical contact bounce (Exam Q4c & Q5c).',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'ifc_z80_pio',
    course: 'ece481',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    title: 'Z80 PIO Modes (0–3), Handshake Signals & Port Address Decoding',
    keyFormula: 'C/D̅ (A1), B/A̅ (A0) → Data A/B & Ctrl A/B',
    catPriority: 'Critical',
    summary:
      'Handshake signals (RDY/STB̅), Z80 PIO Mode 0 Output, Mode 1 Input, Mode 2 Bidirectional, Mode 3 Bit I/O, 74LS138 port address decoding (84H–87H), and polling/keypad interfaces (CAT II Q1–Q3, Exam Q2/Q6/Q7).',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'ifc_8255_8253',
    course: 'ece481',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: 'Programmable Peripherals: 8255 PPI, 8253 PIT, 8279, 8251 & DMA',
    keyFormula: '8253 Count N = f_clk / f_out',
    catPriority: 'High',
    summary:
      'Control word programming and timing for Intel 8255 PPI (Modes 0/1/2 + BSR), 8253 Programmable Interval Timer (Modes 0–5), 8279 Keyboard/Display, 8251 USART, and 8257/8237 DMA.',
    recommendedLab: MpuLabType.PERIPHERALS_8255_8253,
    recommendedCalc: 'timer_8253',
  },
  {
    id: 'ifc_adc_stepper_buses',
    course: 'ece481',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: 'ADC/DAC Converters, Stepper/Temp Control & Standard Buses',
    keyFormula: 'ΔV_LSB = V_ref / 2ⁿ',
    catPriority: 'High',
    summary:
      'SAR/Flash ADC & R-2R DAC interfacing, 4-phase stepper motor full/half-step drive, temperature/frequency loops, EPROM programmer, and RS-232, GPIB (IEEE-488), VME, USB, FireWire buses.',
    recommendedLab: MpuLabType.APPLICATIONS_ADC_STEPPER,
    recommendedCalc: 'adc_dac',
  },
  {
    id: 'ifc_intel_soc_bridge',
    course: 'ece481',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: 'Intel Core x86-64 vs. 8086/Z80/ESP32 Lab Boundaries',
    keyFormula: 'Bare-Metal I/O (8086/Z80/ESP32) vs. Ring 0–3 + PCH/PCIe (8th Gen)',
    catPriority: 'High',
    summary:
      'Understand why 8th Gen Intel Core processors target OS paging and x86-64 ISA labs via CR3/PCIe/ACPI while 8086, Z80, and ESP32 serve bare-metal peripheral interfacing.',
    recommendedLab: MpuLabType.INTEL_X86_ISA,
  },
];

export const Z80_PIO_MODE_ROWS = [
  {
    mode: 'Mode 0',
    name: 'Byte Output',
    controlWord: '0FH (00xx 1111)',
    handshake: 'ARDY/BRDY goes HIGH on write; ASTB̅/BSTB̅ active LOW ack from peripheral',
    ports: 'Port A or Port B',
  },
  {
    mode: 'Mode 1',
    name: 'Byte Input',
    controlWord: '4FH (01xx 1111)',
    handshake: 'Peripheral pulses STB̅ LOW to latch byte; RDY drops LOW until CPU reads',
    ports: 'Port A or Port B',
  },
  {
    mode: 'Mode 2',
    name: 'Bidirectional',
    controlWord: '8FH (10xx 1111)',
    handshake: 'Uses Port A 8-bit bus with BOTH Port A & Port B handshake lines',
    ports: 'Port A only (Port B must be Mode 3)',
  },
  {
    mode: 'Mode 3',
    name: 'Bit Control (Bit I/O)',
    controlWord: 'CFH (11xx 1111) + I/O mask',
    handshake: 'No handshaking; each pin independently programmed Input (1) or Output (0)',
    ports: 'Port A or Port B',
  },
];

export const IO_MAPPING_COMPARISON_ROWS = [
  {
    feature: 'Control Strobe',
    memMapped: 'MREQ̅ + RD̅ / WR̅',
    peripheralMapped: 'IORQ̅ + RD̅ / WR̅',
  },
  {
    feature: 'Address Width',
    memMapped: 'Full 16-bit address bus (A15–A0)',
    peripheralMapped: '8-bit port address (A7–A0; 256 ports)',
  },
  {
    feature: 'Z80 Instructions',
    memMapped: 'Any memory instruction (LD A,(nn), ADD, BIT, INC)',
    peripheralMapped: 'Dedicated IN A,(n), OUT (n),A, INI, OUTI',
  },
  {
    feature: 'Address Space Impact',
    memMapped: 'Consumes slots from 64 KB memory map',
    peripheralMapped: 'Leaves entire 64 KB RAM/ROM map untouched',
  },
  {
    feature: 'Decoding Hardware',
    memMapped: 'More gates required (16 lines)',
    peripheralMapped: 'Simpler 8-line address decoder',
  },
];

export const Z80_INT_MODE_ROWS = [
  {
    mode: 'NMI̅ (Pin 17)',
    maskable: 'Non-Maskable (always accepted)',
    trigger: 'Negative edge-triggered',
    vectorTarget: 'Fixed jump to 0066H (pushes PC)',
  },
  {
    mode: 'IM 0 (8080 compat.)',
    maskable: 'Maskable via DI / EI (IFF1)',
    trigger: 'Active-LOW level on INT̅',
    vectorTarget: 'External hardware jams 1-byte opcode (e.g. RST 30H = F7H) during M1̅·IORQ̅',
  },
  {
    mode: 'IM 1',
    maskable: 'Maskable via DI / EI (IFF1)',
    trigger: 'Active-LOW level on INT̅',
    vectorTarget: 'Fixed restart jump to 0038H with zero external vector hardware',
  },
  {
    mode: 'IM 2 (Vectored)',
    maskable: 'Maskable via DI / EI (IFF1)',
    trigger: 'Active-LOW level on INT̅',
    vectorTarget: '16-bit table pointer at [I register : Data Bus vector] → ISR address',
  },
];

export const PERIPHERAL_CHIP_ROWS = [
  {
    chip: 'Z80 PIO',
    role: '2× 8-bit Parallel Ports + Handshake',
    selectPins: 'C/D̅ (Ctrl/Data), B/A̅ (Port B/A)',
    highlight: 'Modes 0–3, built-in daisy-chain IEI/IEO IM 2 interrupt support',
  },
  {
    chip: 'Intel 8255 PPI',
    role: '3× 8-bit Ports (PA, PB, PC)',
    selectPins: 'A1, A0 (00=PA, 01=PB, 10=PC, 11=CW)',
    highlight: 'Mode 0/1/2 + Port C Bit Set/Reset (BSR) control word',
  },
  {
    chip: 'Intel 8253 PIT',
    role: '3× 16-bit Programmable Counters',
    selectPins: 'A1, A0 (00=C0, 01=C1, 10=C2, 11=CW)',
    highlight: 'Modes 0–5 (Square wave Mode 3, Rate gen Mode 2, One-shot)',
  },
  {
    chip: 'Intel 8279',
    role: 'Keyboard / Display Controller',
    selectPins: 'A0 (0=Data, 1=Command/Status)',
    highlight: 'Auto-scans up to 64 keys with hardware debounce + 16-digit LED refresh',
  },
  {
    chip: 'Intel 8251 USART',
    role: 'Sync/Async Serial (RS-232)',
    selectPins: 'C/D̅ (0=Data, 1=Control/Status)',
    highlight: 'Start/Stop bits, parity, baud clock division (1×, 16×, 64×)',
  },
];

export const INTEL_ISA_COMPARISON_ROWS = [
  {
    chip: 'Zilog Z80 / Intel 8085',
    wordAndAddr: '8-bit ALU · 16-bit Addr (64 KB)',
    modeAndMmu: 'Flat bare-metal, no MMU',
    ioAccess: 'Direct IN/OUT (256 ports) + physical buses',
    labRole: 'T-state timing, 74LS138 decoding, 8255/8253 breadboarding',
  },
  {
    chip: 'Intel 8086',
    wordAndAddr: '16-bit ALU · 20-bit Addr (1 MB)',
    modeAndMmu: 'Real Mode: (Segment << 4) + Offset',
    ioAccess: 'Direct 64 KB I/O ports & INT vectors',
    labRole: '16-bit segmented assembly & 8255/8253 bus interfacing',
  },
  {
    chip: 'Intel 80386 (IA-32)',
    wordAndAddr: '32-bit ALU · 32-bit Addr (4 GB)',
    modeAndMmu: 'Protected Mode GDT + 2-level 4 KB paging',
    ioAccess: 'Ring 0–3 privilege check (IOPL / TSS)',
    labRole: 'Kernel/user separation, GDT descriptors & virtual memory',
  },
  {
    chip: '8th Gen Core (x86-64)',
    wordAndAddr: '64-bit ALU · 48-bit Canonical Virt',
    modeAndMmu: 'Long Mode + 4-level paging (PML4 → PT)',
    ioAccess: 'OS-abstracted PCH / PCIe / ACPI (no raw pins)',
    labRole: 'x86-64 ISA, RAX/EAX aliasing, SIMD/caches (not raw pin wiring)',
  },
  {
    chip: 'ESP32 (Xtensa LX6)',
    wordAndAddr: '32-bit Dual-Core · MMIO Peripherals',
    modeAndMmu: 'Flat RTOS / bare-metal SoC',
    ioAccess: 'GPIO Matrix, LEDC PWM (80 MHz), 12-bit SAR ADC',
    labRole: 'Modern bare-metal embedded GPIO, PWM & sensor interfacing',
  },
];

export interface Z80FlagEffects {
  s: '•' | '0' | '1' | 'P' | '–';
  z: '•' | '0' | '1' | '¬b' | '–';
  h: '•' | '0' | '1' | '¬C' | '–';
  pv: '•' | '0' | '1' | 'IFF2' | 'BC≠0' | '–';
  n: '•' | '0' | '1' | '0/1' | '–';
  c: '•' | '0' | '1' | '¬C' | '–';
}

export interface Z80AddressingModeDetail {
  mode: string;
  operandPattern: string;
  description: string;
}

export interface Z80CycleSegment {
  cycle: string;
  tStates: number;
  busActivity: string;
  controlSignals: string;
}

export interface Z80IsaEntry {
  mnemonic: string;
  category: 'Load & Exchange' | 'Arithmetic & Logic' | 'Bit & Shift' | 'Branch & Stack' | 'I/O & Control';
  opcode: string;
  bytes: string;
  mCycles: string;
  tStates: string;
  baseTStates: number;
  flags: string;
  flagEffects: Z80FlagEffects;
  stepperSupported: boolean;
  example: string;
  summary: string;
  addressingModes: Z80AddressingModeDetail[];
  cycleBreakdown: Z80CycleSegment[];
  alternateTimingNote?: string;
}

const F_NONE: Z80FlagEffects = { s: '–', z: '–', h: '–', pv: '–', n: '–', c: '–' };

export const Z80_ISA_REFERENCE: Z80IsaEntry[] = [
  // Load & Exchange
  {
    mnemonic: 'LD r, r′',
    category: 'Load & Exchange',
    opcode: '40H–7FH',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD H, A',
    summary: 'Copy 8-bit register r′ (A,B,C,D,E,H,L) into register r.',
    addressingModes: [
      {
        mode: 'Register Direct',
        operandPattern: 'r, r′ ∈ {A, B, C, D, E, H, L}',
        description: 'Both source and destination reside inside the CPU register file; no external data memory cycle is needed.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 1-byte opcode from (PC); decode and transfer r′ → r during T3–T4',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 (T1–T2) · RFSH̅=0 (T3–T4)',
      },
    ],
  },
  {
    mnemonic: 'LD r, n',
    category: 'Load & Exchange',
    opcode: '06H–3EH',
    bytes: '2',
    mCycles: '2 (M1, MR)',
    tStates: '7T',
    baseTStates: 7,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD B, 05H',
    summary: 'Load 8-bit immediate value n into register r.',
    addressingModes: [
      {
        mode: 'Register Direct (Dest)',
        operandPattern: 'r ∈ {A, B, C, D, E, H, L}',
        description: 'Target register encoded in bits 5–3 of the opcode.',
      },
      {
        mode: 'Immediate (Source)',
        operandPattern: 'n (8-bit constant)',
        description: 'Literal byte stored immediately after the opcode at PC+1.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch opcode from (PC); PC ← PC + 1',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 · RFSH̅=0 (T3–T4)',
      },
      {
        cycle: 'MR (Memory Read)',
        tStates: 3,
        busActivity: 'Read immediate byte n from (PC) into register r; PC ← PC + 1',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
    ],
  },
  {
    mnemonic: 'LD rp, nn',
    category: 'Load & Exchange',
    opcode: '01/11/21/31H',
    bytes: '3',
    mCycles: '3 (M1, MR, MR)',
    tStates: '10T',
    baseTStates: 10,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD SP, 219AH',
    summary: 'Load 16-bit immediate nn into BC, DE, HL, or SP (IX/IY = 4B, 14T).',
    addressingModes: [
      {
        mode: 'Register Pair Direct (Dest)',
        operandPattern: 'rp ∈ {BC, DE, HL, SP}',
        description: '16-bit register pair encoded in bits 5–4 of the opcode.',
      },
      {
        mode: 'Immediate Extended (Source)',
        operandPattern: 'nn (16-bit little-endian)',
        description: 'Low byte fetched first at PC+1, high byte fetched second at PC+2.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch opcode (01/11/21/31H) from (PC); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Low Byte)',
        tStates: 3,
        busActivity: 'Read low byte of nn into C, E, L, or SPL; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read High Byte)',
        tStates: 3,
        busActivity: 'Read high byte of nn into B, D, H, or SPH; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'LD IX, nn and LD IY, nn add a DD/FD prefix M1 cycle: 4 bytes, 14T total.',
  },
  {
    mnemonic: 'LD A, (nn) / LD (nn), A',
    category: 'Load & Exchange',
    opcode: '3AH / 32H',
    bytes: '3',
    mCycles: '4 (M1, MR, MR, MR/MW)',
    tStates: '13T',
    baseTStates: 13,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD (22A2H), A',
    summary: 'Direct extended-mode byte transfer between Accumulator A and memory address nn.',
    addressingModes: [
      {
        mode: 'Extended Direct Memory',
        operandPattern: '(nn) — 16-bit absolute address',
        description: 'Instruction embeds the full 16-bit target address (low byte then high byte) to access any location in 64 KB space.',
      },
      {
        mode: 'Implied Register',
        operandPattern: 'Accumulator A',
        description: 'Data is transferred directly to or from Accumulator A.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 3AH (load) or 32H (store); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Addr Low)',
        tStates: 3,
        busActivity: 'Read low address byte into internal temp Z; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Addr High)',
        tStates: 3,
        busActivity: 'Read high address byte into internal temp W; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR/MW (Data at nn)',
        tStates: 3,
        busActivity: 'Drive WZ onto A0–A15; read (nn) → A or write A → (nn)',
        controlSignals: 'MREQ̅=0, RD̅=0 (or WR̅=0)',
      },
    ],
  },
  {
    mnemonic: 'LD r, (HL) / LD (HL), r',
    category: 'Load & Exchange',
    opcode: '46H–77H',
    bytes: '1',
    mCycles: '2 (M1, MR/MW)',
    tStates: '7T',
    baseTStates: 7,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD B, (HL)',
    summary: 'Register-indirect byte transfer using 16-bit pointer HL.',
    addressingModes: [
      {
        mode: 'Register Indirect',
        operandPattern: '(HL) — 16-bit pointer',
        description: 'HL holds the effective 16-bit memory address placed on A0–A15 during M2.',
      },
      {
        mode: 'Register Direct',
        operandPattern: 'r ∈ {A, B, C, D, E, H, L}',
        description: 'CPU register receiving or supplying the byte.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 1-byte opcode from (PC); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR/MW (via HL)',
        tStates: 3,
        busActivity: 'Place HL on A0–A15; transfer byte between (HL) and r',
        controlSignals: 'MREQ̅=0, RD̅=0 (load) or WR̅=0 (store)',
      },
    ],
  },
  {
    mnemonic: 'LD (HL), n',
    category: 'Load & Exchange',
    opcode: '36H',
    bytes: '2',
    mCycles: '3 (M1, MR, MW)',
    tStates: '10T',
    baseTStates: 10,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'LD (HL), 55H',
    summary: 'Write 8-bit immediate n directly into memory location pointed to by HL.',
    addressingModes: [
      {
        mode: 'Register Indirect (Dest)',
        operandPattern: '(HL)',
        description: 'Effective memory destination is pointed to by HL.',
      },
      {
        mode: 'Immediate (Source)',
        operandPattern: 'n (8-bit constant)',
        description: 'Literal byte fetched from PC+1 without overwriting Accumulator A.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 36H from (PC); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Immediate)',
        tStates: 3,
        busActivity: 'Read immediate byte n from (PC) into temp buffer; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MW (Memory Write)',
        tStates: 3,
        busActivity: 'Place HL on A0–A15 and write n onto D0–D7',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
    ],
  },
  {
    mnemonic: 'LD r, (IX+d) / LD (IX+d), r',
    category: 'Load & Exchange',
    opcode: 'DD 46 d / DD 70 d',
    bytes: '3',
    mCycles: '5 (M1, M1, MR, IO, MR/MW)',
    tStates: '19T',
    baseTStates: 19,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: false,
    example: 'LD A, (IX+04H)',
    summary: 'Indexed addressing using 16-bit base register IX (or IY with FD prefix) plus signed offset d.',
    addressingModes: [
      {
        mode: 'Indexed Addressing',
        operandPattern: '(IX+d) / (IY+d), d ∈ [−128, +127]',
        description: 'Effective address equals 16-bit index register plus sign-extended 8-bit displacement d (ideal for arrays/structs).',
      },
      {
        mode: 'Register Direct',
        operandPattern: 'r ∈ {A, B, C, D, E, H, L}',
        description: '8-bit source or destination register.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (DD/FD Prefix)',
        tStates: 4,
        busActivity: 'Fetch DD/FD index prefix; select IX/IY',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch transfer opcode; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Offset d)',
        tStates: 3,
        busActivity: 'Read signed 8-bit displacement d; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'IO (Internal Address Add)',
        tStates: 5,
        busActivity: 'Compute effective 16-bit address IX + d inside ALU',
        controlSignals: 'Internal (buses idle)',
      },
      {
        cycle: 'MR/MW (Data Access)',
        tStates: 3,
        busActivity: 'Transfer byte between (IX+d) and register r',
        controlSignals: 'MREQ̅=0, RD̅=0 (or WR̅=0)',
      },
    ],
  },
  {
    mnemonic: 'EX DE, HL',
    category: 'Load & Exchange',
    opcode: 'EBH',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'EX DE, HL',
    summary: 'Exchange 16-bit contents of register pairs DE and HL.',
    addressingModes: [
      {
        mode: 'Implied Register Pair',
        operandPattern: 'DE ↔ HL',
        description: 'Swaps internal multiplexer pointers/latches for DE and HL in a single fetch cycle.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch EBH; swap DE and HL during T3–T4',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 · RFSH̅=0',
      },
    ],
  },
  {
    mnemonic: 'LDIR',
    category: 'Load & Exchange',
    opcode: 'ED B0H',
    bytes: '2',
    mCycles: '5/4 per byte',
    tStates: '21T (BC≠0) / 16T (done)',
    baseTStates: 21,
    flags: 'H=0, P/V=0, N=0',
    flagEffects: { s: '–', z: '–', h: '0', pv: '0', n: '0', c: '–' },
    stepperSupported: false,
    example: 'LDIR',
    summary: 'Block memory copy: (DE)←(HL), HL++, DE++, BC-- repeating automatically until BC=0.',
    addressingModes: [
      {
        mode: 'Register Indirect Auto-Increment',
        operandPattern: '(DE) ← (HL), HL++, DE++',
        description: 'HL points to source block, DE points to destination block, and BC tracks remaining byte count.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (ED Prefix)',
        tStates: 4,
        busActivity: 'Fetch ED prefix; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'M1 (Opcode B0H)',
        tStates: 4,
        busActivity: 'Fetch B0H; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Source Read)',
        tStates: 3,
        busActivity: 'Read byte from (HL)',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MW + Ptr Update',
        tStates: 5,
        busActivity: 'Write byte to (DE); HL++, DE++, BC−−',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
      {
        cycle: 'IO (PC−2 Repeat)',
        tStates: 5,
        busActivity: 'If BC≠0, decrement PC by 2 to re-execute LDIR (allows interrupts between bytes)',
        controlSignals: 'Internal (skipped on final byte)',
      },
    ],
    alternateTimingNote: '16T (4+4+3+5) on the final iteration when BC reaches 0.',
  },

  // Arithmetic & Logic
  {
    mnemonic: 'ADD A, r / ADD A, n',
    category: 'Arithmetic & Logic',
    opcode: '80H–87H / C6H',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 4,
    flags: 'S Z H P/V N=0 C',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '0', c: '•' },
    stepperSupported: true,
    example: 'ADD A, 0FH',
    summary: '8-bit binary addition into Accumulator A; P/V indicates signed 2’s-complement overflow.',
    addressingModes: [
      {
        mode: 'Implied Accumulator (Dest)',
        operandPattern: 'A ← A + operand',
        description: 'Accumulator A always serves as both left operand and destination.',
      },
      {
        mode: 'Register Direct / Immediate / Indirect',
        operandPattern: 'r, n, (HL), or (IX+d)',
        description: 'Supports register, 8-bit immediate, (HL) pointer, or indexed operand.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 80H–87H; execute ALU addition A + r during T3–T4',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'ADD A, n (C6H) and ADD A, (HL) (86H) add a 3T MR cycle for 7T total.',
  },
  {
    mnemonic: 'ADC A, r / ADC A, (HL)',
    category: 'Arithmetic & Logic',
    opcode: '88H–8FH / 8EH',
    bytes: '1',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 4,
    flags: 'S Z H P/V N=0 C',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '0', c: '•' },
    stepperSupported: true,
    example: 'ADC A, B',
    summary: 'Add operand plus Carry flag (A ← A + s + C) for multi-byte precision math.',
    addressingModes: [
      {
        mode: 'Implied Accumulator + Carry',
        operandPattern: 'A ← A + s + C',
        description: 'Uses Accumulator A and current Carry bit C as implicit inputs.',
      },
      {
        mode: 'Register Direct / Register Indirect',
        operandPattern: 'r or (HL)',
        description: '8-bit register or memory byte addressed by HL.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 88H–8FH; compute A + r + C in ALU',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'ADC A, (HL) (8EH) and ADC A, n (CEH) take 7T (M1 4T + MR 3T).',
  },
  {
    mnemonic: 'ADD HL, rp',
    category: 'Arithmetic & Logic',
    opcode: '09/19/29/39H',
    bytes: '1',
    mCycles: '3 (M1, IO, IO)',
    tStates: '11T',
    baseTStates: 11,
    flags: 'H N=0 C (S,Z,P/V unchg)',
    flagEffects: { s: '–', z: '–', h: '•', pv: '–', n: '0', c: '•' },
    stepperSupported: true,
    example: 'ADD HL, DE',
    summary: '16-bit addition into HL; updates Carry (C) and Half-Carry (bit 11) while leaving S and Z unchanged.',
    addressingModes: [
      {
        mode: 'Register Pair Direct (16-bit)',
        operandPattern: 'HL ← HL + rp (BC, DE, HL, SP)',
        description: 'Uses Z80 4-bit/8-bit internal ALU twice sequentially to add two 16-bit register pairs.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 09/19/29/39H; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'IO (Low-Byte ALU Pass)',
        tStates: 4,
        busActivity: 'Compute L + rp_low → L, saving carry out',
        controlSignals: 'Internal (buses idle)',
      },
      {
        cycle: 'IO (High-Byte ALU Pass)',
        tStates: 3,
        busActivity: 'Compute H + rp_high + carry → H; set H, N=0, C',
        controlSignals: 'Internal (buses idle)',
      },
    ],
  },
  {
    mnemonic: 'SUB s',
    category: 'Arithmetic & Logic',
    opcode: '90H–97H / D6H',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 4,
    flags: 'S Z H P/V N=1 C',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '1', c: '•' },
    stepperSupported: true,
    example: 'SUB B',
    summary: 'Subtract operand from A (A ← A − s); sets N=1 and C=1 on borrow.',
    addressingModes: [
      {
        mode: 'Implied Accumulator (Dest)',
        operandPattern: 'A ← A − s',
        description: 'Always subtracts from Accumulator A and sets N=1 to mark subtraction for DAA.',
      },
      {
        mode: 'Register / Immediate / Indirect',
        operandPattern: 'r, n, (HL), or (IX+d)',
        description: 'Supports register, immediate constant, or memory pointer.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 90H–97H; compute A − r in ALU and update all 6 flags',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'SUB n (D6H) and SUB (HL) (96H) require 7T (M1 4T + MR 3T).',
  },
  {
    mnemonic: 'CP s (e.g. CP (HL))',
    category: 'Arithmetic & Logic',
    opcode: 'B8H–BFH / FEH',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 7,
    flags: 'S Z H P/V N=1 C',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '1', c: '•' },
    stepperSupported: true,
    example: 'CP (HL)',
    summary: 'Compute A − s without modifying A; sets Z=1 if A == s and C=1 if A < s (used in Exam Q2).',
    addressingModes: [
      {
        mode: 'Implied Accumulator (Read-Only)',
        operandPattern: 'Flags ← A − s (A preserved)',
        description: 'Performs internal subtraction purely to update Status Register F.',
      },
      {
        mode: 'Register Indirect / Immediate / Register',
        operandPattern: '(HL), n, r, or (IX+d)',
        description: 'Commonly used with (HL) or immediate n before conditional JP/JR.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch BEH (CP (HL)) or FEH (CP n); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Operand)',
        tStates: 3,
        busActivity: 'Read byte s from (HL) or (PC); compute A − s without storing result',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'CP r (register direct) executes in 4T (M1 only).',
  },
  {
    mnemonic: 'AND s',
    category: 'Arithmetic & Logic',
    opcode: 'A0H–A7H / E6H',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 4,
    flags: 'S Z H=1 P N=0 C=0',
    flagEffects: { s: '•', z: '•', h: '1', pv: '•', n: '0', c: '0' },
    stepperSupported: true,
    example: 'AND 0FH',
    summary: 'Bitwise AND with A; clears Carry (C=0), sets H=1, and updates Parity (P) & Zero (Z).',
    addressingModes: [
      {
        mode: 'Implied Accumulator',
        operandPattern: 'A ← A & s',
        description: 'Masks bits in Accumulator A.',
      },
      {
        mode: 'Register / Immediate / Indirect',
        operandPattern: 'r, n, (HL), (IX+d)',
        description: 'Mask operand supplied by register, immediate byte, or memory.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch A0H–A7H; compute A & r, set H=1, N=0, C=0',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'AND n (E6H) and AND (HL) (A6H) take 7T (M1 4T + MR 3T).',
  },
  {
    mnemonic: 'OR s / XOR s',
    category: 'Arithmetic & Logic',
    opcode: 'B0H / A8H',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 7T',
    baseTStates: 4,
    flags: 'S Z H=0 P N=0 C=0',
    flagEffects: { s: '•', z: '•', h: '0', pv: '•', n: '0', c: '0' },
    stepperSupported: true,
    example: 'XOR A',
    summary: 'Bitwise OR/XOR with A; `XOR A` is the classic 4T, 1-byte idiom to clear A=00H and C=0.',
    addressingModes: [
      {
        mode: 'Implied Accumulator',
        operandPattern: 'A ← A | s  or  A ^ s',
        description: 'Combines operand bitwise with Accumulator A; XOR A is faster than LD A, 00H.',
      },
      {
        mode: 'Register / Immediate / Indirect',
        operandPattern: 'r, n, (HL), (IX+d)',
        description: 'Supports register, immediate constant, or (HL) pointer.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch opcode; compute bitwise OR/XOR and clear H, N, C',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'Immediate F6H/EEH or indirect (HL) variants add 3T MR for 7T total.',
  },
  {
    mnemonic: 'INC r / DEC r',
    category: 'Arithmetic & Logic',
    opcode: '04H–3DH',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T (11T for (HL))',
    baseTStates: 4,
    flags: 'S Z H P/V N (C unchg)',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '0/1', c: '–' },
    stepperSupported: true,
    example: 'DEC B',
    summary: 'Increment/decrement 8-bit register; updates Z, S, H, P/V, N while preserving Carry (C).',
    addressingModes: [
      {
        mode: 'Register Direct',
        operandPattern: 'r ∈ {A, B, C, D, E, H, L}',
        description: 'Modifies the 8-bit register in place while keeping Carry C intact for multi-byte loops.',
      },
      {
        mode: 'Register Indirect (Memory)',
        operandPattern: '(HL) or (IX+d)',
        description: 'Read-modify-write cycle directly on memory byte.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch opcode; increment/decrement r in ALU and update S, Z, H, P/V, N',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'INC (HL) / DEC (HL) takes 11T (M1 4T + MR 4T + MW 3T).',
  },
  {
    mnemonic: 'INC rp / DEC rp',
    category: 'Arithmetic & Logic',
    opcode: '03H–3BH',
    bytes: '1',
    mCycles: '1 (M1, 6T)',
    tStates: '6T',
    baseTStates: 6,
    flags: 'None! (Exam Trap)',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'DEC BC',
    summary: '16-bit pair inc/dec (BC, DE, HL, SP) affects NO flags—follow with LD A,B / OR C to test BC=0.',
    addressingModes: [
      {
        mode: 'Register Pair Direct (16-bit)',
        operandPattern: 'rp ∈ {BC, DE, HL, SP}',
        description: 'Uses the 16-bit address incrementer/decrementer rather than the 8-bit ALU, leaving all flags untouched.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Extended 6T Fetch)',
        tStates: 6,
        busActivity: 'Fetch opcode (T1–T2), refresh (T3–T4), 16-bit register inc/dec (T5–T6)',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 · RFSH̅=0',
      },
    ],
  },
  {
    mnemonic: 'CPL / SCF / CCF',
    category: 'Arithmetic & Logic',
    opcode: '2FH / 37H / 3FH',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'C (SCF=1, CCF=¬C)',
    flagEffects: { s: '–', z: '–', h: '¬C', pv: '–', n: '0', c: '¬C' },
    stepperSupported: true,
    example: 'CPL',
    summary: 'CPL inverts all 8 bits of A (1’s complement); SCF sets Carry=1; CCF complements Carry.',
    addressingModes: [
      {
        mode: 'Implied (Accumulator / Carry)',
        operandPattern: 'A ← ~A (CPL) · C ← 1 (SCF) · C ← ~C (CCF)',
        description: 'Zero-operand control/logic instructions targeting Accumulator A or Flag bit C.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 2FH/37H/3FH; invert A or modify C/H/N flags in T3–T4',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'CPL sets H=1 and N=1 (C unchanged); SCF sets H=0, N=0, C=1; CCF sets H=old C, N=0, C=¬C.',
  },
  {
    mnemonic: 'DAA',
    category: 'Arithmetic & Logic',
    opcode: '27H',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'S Z H P N_unchg C',
    flagEffects: { s: '•', z: '•', h: '•', pv: '•', n: '–', c: '•' },
    stepperSupported: false,
    example: 'DAA',
    summary: 'Decimal Adjust Accumulator: corrects A to packed BCD after binary ADD/ADC/SUB/SBC.',
    addressingModes: [
      {
        mode: 'Implied Accumulator + Flags',
        operandPattern: 'A ← BCD_Adjust(A, N, H, C)',
        description: 'Inspects N, H, C and nibble values of A to add or subtract 06H/60H/66H.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 27H; apply BCD correction to A and update S, Z, H, P, C',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
  },

  // Bit & Shift
  {
    mnemonic: 'RLCA / RRCA / RLA / RRA',
    category: 'Bit & Shift',
    opcode: '07/0F/17/1FH',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'H=0 N=0 C=bit_out',
    flagEffects: { s: '–', z: '–', h: '0', pv: '–', n: '0', c: '•' },
    stepperSupported: false,
    example: 'RLCA',
    summary: 'Fast 1-byte Accumulator rotates (8-bit circular or 9-bit through Carry); leaves S, Z, P/V unchanged.',
    addressingModes: [
      {
        mode: 'Implied Accumulator',
        operandPattern: 'A (8-bit or 9-bit with C)',
        description: 'Fast 1-byte rotate of Accumulator A; distinct from 2-byte CB-prefixed RLC A (which alters S, Z, P).',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 07/0F/17/1FH; shift Accumulator bit into Carry and clear H, N',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
  },
  {
    mnemonic: 'BIT b, r',
    category: 'Bit & Shift',
    opcode: 'CB 40H–7FH',
    bytes: '2',
    mCycles: '2 (M1, M1)',
    tStates: '8T (12T for (HL))',
    baseTStates: 8,
    flags: 'Z=¬bit H=1 N=0',
    flagEffects: { s: '•', z: '¬b', h: '1', pv: '•', n: '0', c: '–' },
    stepperSupported: false,
    example: 'BIT 7, A',
    summary: 'Test bit b (0–7) of register r or (HL); copies complement of bit b into Zero flag Z.',
    addressingModes: [
      {
        mode: 'Bit Direct + Register Direct',
        operandPattern: 'b ∈ {0..7}, r ∈ {A,B,C,D,E,H,L}',
        description: 'Bit index b is encoded in bits 5–3 of the second opcode byte; tested bit is inverted into Z.',
      },
      {
        mode: 'Bit Direct + Indirect',
        operandPattern: 'b, (HL) or (IX+d)',
        description: 'Tests bit b directly in memory without altering the byte or Accumulator.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (CB Prefix)',
        tStates: 4,
        busActivity: 'Fetch CBH bit-instruction prefix; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 40H–7FH; copy ¬(bit b) into Z, set H=1, N=0',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'BIT b, (HL) adds a 4T MR cycle for 12T total; BIT b, (IX+d) takes 20T.',
  },
  {
    mnemonic: 'SET b, r / RES b, r',
    category: 'Bit & Shift',
    opcode: 'CB C0H / CB 80H',
    bytes: '2',
    mCycles: '2 (M1, M1)',
    tStates: '8T (15T for (HL))',
    baseTStates: 8,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: false,
    example: 'SET 0, B',
    summary: 'Force bit b (0–7) of register r or (HL) to logic 1 (SET) or logic 0 (RES) without altering flags.',
    addressingModes: [
      {
        mode: 'Bit Direct + Register Direct',
        operandPattern: 'b ∈ {0..7}, r ∈ {A..L}',
        description: 'Directly forces bit b of register r to 1 (SET) or 0 (RES) with zero flag side-effects.',
      },
      {
        mode: 'Bit Direct + Register Indirect',
        operandPattern: 'b, (HL) or (IX+d)',
        description: 'Read-modify-write bit manipulation in RAM.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (CB Prefix)',
        tStates: 4,
        busActivity: 'Fetch CBH prefix; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch opcode; set or reset bit b of register r',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'SET/RES b, (HL) takes 15T (4T + 4T + MR 4T + MW 3T).',
  },

  // Branch & Stack
  {
    mnemonic: 'JP nn / JP cc, nn',
    category: 'Branch & Stack',
    opcode: 'C3H / C2–FAH',
    bytes: '3',
    mCycles: '3 (M1, MR, MR)',
    tStates: '10T',
    baseTStates: 10,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'JP NZ, LOOP',
    summary: 'Unconditional or conditional 16-bit jump (NZ, Z, NC, C, PO, PE, P, M) always taking 10T.',
    addressingModes: [
      {
        mode: 'Immediate Extended (Absolute Jump)',
        operandPattern: 'nn (16-bit target address)',
        description: 'Fetches full 16-bit address nn regardless of condition; loads PC ← nn if condition cc holds.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch C3H (or conditional opcode) from (PC); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Target Low)',
        tStates: 3,
        busActivity: 'Read low byte of nn into Z; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Target High)',
        tStates: 3,
        busActivity: 'Read high byte of nn into W; if cc true, PC ← WZ',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
    ],
  },
  {
    mnemonic: 'JR d / JR cc, d',
    category: 'Branch & Stack',
    opcode: '18H / 20–38H',
    bytes: '2',
    mCycles: '3 (taken) / 2 (skip)',
    tStates: '12T (taken) / 7T (skip)',
    baseTStates: 12,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'JR Z, MATCH',
    summary: 'PC-relative signed 8-bit branch (−126 to +129 bytes) supporting NZ, Z, NC, C.',
    addressingModes: [
      {
        mode: 'PC-Relative',
        operandPattern: 'd (signed 8-bit offset from PC+2)',
        description: 'Enables position-independent code within −126 to +129 bytes of the instruction start.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 18H or 20–38H; PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Offset d)',
        tStates: 3,
        busActivity: 'Read signed 8-bit displacement d; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'IO (PC+d Compute)',
        tStates: 5,
        busActivity: 'If branch taken, compute PC ← PC + sign_extend(d)',
        controlSignals: 'Internal (skipped if condition false)',
      },
    ],
    alternateTimingNote: '7T (M1 4T + MR 3T) when conditional JR cc, d is false.',
  },
  {
    mnemonic: 'DJNZ d',
    category: 'Branch & Stack',
    opcode: '10H d',
    bytes: '2',
    mCycles: '3 (B≠0) / 2 (B=0)',
    tStates: '13T (loop) / 8T (exit)',
    baseTStates: 13,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'DJNZ INNER',
    summary: 'Decrement B and jump relative if B≠0 (does NOT alter Z flag); ideal for precision delay loops.',
    addressingModes: [
      {
        mode: 'Implied Register B + PC-Relative',
        operandPattern: 'B ← B − 1; if B≠0, PC ← PC + d',
        description: 'Combines loop counter decrement and relative branch in 2 bytes without touching Status Register F.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode + B−1)',
        tStates: 5,
        busActivity: 'Fetch 10H (4T) and decrement loop counter B (1T); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Offset d)',
        tStates: 3,
        busActivity: 'Read signed 8-bit displacement d; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'IO (PC+d Branch)',
        tStates: 5,
        busActivity: 'If B≠0, add sign-extended d to PC to repeat loop',
        controlSignals: 'Internal (skipped when B=0)',
      },
    ],
    alternateTimingNote: '8T (5T + 3T) on the final pass when B decrements to 0.',
  },
  {
    mnemonic: 'CALL nn / RET',
    category: 'Branch & Stack',
    opcode: 'CDH / C9H',
    bytes: '3 / 1',
    mCycles: '5 / 3',
    tStates: '17T / 10T',
    baseTStates: 17,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'CALL DELAY',
    summary: 'CALL pushes return PC onto stack (SP−2) and jumps to nn; RET pops PC back from (SP).',
    addressingModes: [
      {
        mode: 'Immediate Extended (Subroutine Target)',
        operandPattern: 'nn (16-bit subroutine address)',
        description: 'CALL reads 16-bit target address nn in little-endian order.',
      },
      {
        mode: 'Stack Indirect (Return Link)',
        operandPattern: '(SP) — LIFO return address',
        description: 'CALL pushes return PC to (SP−1)/(SP−2); RET pops low then high byte back into PC.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch CDH from (PC); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Target Low)',
        tStates: 3,
        busActivity: 'Read low byte of nn into Z; PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Target High + SP−1)',
        tStates: 4,
        busActivity: 'Read high byte into W, PC ← PC+1 (return addr), SP−−',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MW (Push PCH)',
        tStates: 3,
        busActivity: 'Write return PC high byte to (SP); SP−−',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
      {
        cycle: 'MW (Push PCL)',
        tStates: 3,
        busActivity: 'Write return PC low byte to (SP); load PC ← WZ',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
    ],
    alternateTimingNote: 'RET (C9H) takes 10T (M1 4T + MR PCL 3T + MR PCH 3T); conditional RET cc takes 11T (taken) / 5T (skip).',
  },
  {
    mnemonic: 'PUSH rp / POP rp',
    category: 'Branch & Stack',
    opcode: 'C5–F5H / C1–F1H',
    bytes: '1',
    mCycles: '3 (M1, MW/MR×2)',
    tStates: '11T / 10T',
    baseTStates: 11,
    flags: 'None (POP AF sets F)',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'PUSH HL',
    summary: 'PUSH decrements SP by 2 and writes high/low bytes; POP reads low/high bytes and increments SP+2.',
    addressingModes: [
      {
        mode: 'Register Pair Direct',
        operandPattern: 'rp ∈ {BC, DE, HL, AF}',
        description: '16-bit register pair saved onto or restored from the stack.',
      },
      {
        mode: 'Stack Indirect (LIFO)',
        operandPattern: '(SP) — grows toward lower addresses',
        description: 'PUSH stores high byte at SP−1 and low byte at SP−2; POP reads low from SP, high from SP+1.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode + SP−1)',
        tStates: 5,
        busActivity: 'Fetch C5–F5H (4T) and pre-decrement SP (1T); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MW (Push High Byte)',
        tStates: 3,
        busActivity: 'Write high register (B/D/H/A) to (SP); SP−−',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
      {
        cycle: 'MW (Push Low Byte)',
        tStates: 3,
        busActivity: 'Write low register (C/E/L/F) to (SP)',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
    ],
    alternateTimingNote: 'POP rp (C1–F1H) takes 10T (M1 4T + MR Low 3T + MR High 3T); POP AF restores all bits of Flag Register F.',
  },
  {
    mnemonic: 'RST p (RST 30H = F7H)',
    category: 'Branch & Stack',
    opcode: 'C7/CF/D7/DF/E7/EF/F7/FF',
    bytes: '1',
    mCycles: '3 (M1, MW, MW)',
    tStates: '11T',
    baseTStates: 11,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'RST 30H',
    summary: '1-byte restart call pushing PC and jumping to page-zero vector (00,08,10,18,20,28,30,38H).',
    addressingModes: [
      {
        mode: 'Modified Page-Zero Vector',
        operandPattern: 'p ∈ {00H, 08H, 10H, 18H, 20H, 28H, 30H, 38H}',
        description: '3-bit vector code in bits 5–3 multiplies by 8 to form 16-bit target 00pH; also jammed onto bus during IM 0 INTA.',
      },
      {
        mode: 'Stack Indirect',
        operandPattern: '(SP) ← PC',
        description: 'Pushes 16-bit return address onto stack just like CALL.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode + SP−1)',
        tStates: 5,
        busActivity: 'Fetch 1-byte RST opcode (e.g. F7H) and pre-decrement SP',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 (or M1̅·IORQ̅ in IM 0)',
      },
      {
        cycle: 'MW (Push PCH)',
        tStates: 3,
        busActivity: 'Write return PC high byte to (SP); SP−−',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
      {
        cycle: 'MW (Push PCL)',
        tStates: 3,
        busActivity: 'Write return PC low byte to (SP); load PC ← 00pH',
        controlSignals: 'MREQ̅=0, WR̅=0',
      },
    ],
  },

  // I/O & Control
  {
    mnemonic: 'IN A, (n) / OUT (n), A',
    category: 'I/O & Control',
    opcode: 'DBH n / D3H n',
    bytes: '2',
    mCycles: '3 (M1, MR, IO)',
    tStates: '11T',
    baseTStates: 11,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'IN A, (01H)',
    summary: 'Read/write 8-bit peripheral port n onto/from Accumulator A (asserts IORQ̅ + RD̅/WR̅).',
    addressingModes: [
      {
        mode: 'Direct Peripheral I/O Port',
        operandPattern: '(n) — 8-bit port on A0–A7 (A on A8–A15)',
        description: 'Selects one of 256 isolated I/O ports using IORQ̅ instead of MREQ̅.',
      },
      {
        mode: 'Implied Accumulator',
        operandPattern: 'Accumulator A',
        description: 'Supplies output byte or receives input byte over D0–D7.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch DBH (IN) or D3H (OUT); PC++',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'MR (Read Port Addr n)',
        tStates: 3,
        busActivity: 'Read 8-bit port number n from (PC); PC++',
        controlSignals: 'MREQ̅=0, RD̅=0',
      },
      {
        cycle: 'IO (Port Cycle + 1 Wait TW)',
        tStates: 4,
        busActivity: 'Place A:n on A15–A0; transfer byte between D0–D7 and A (auto 1 TW wait)',
        controlSignals: 'IORQ̅=0, RD̅=0 (IN) or WR̅=0 (OUT)',
      },
    ],
  },
  {
    mnemonic: 'EI / DI / IM 0, 1, 2',
    category: 'I/O & Control',
    opcode: 'FBH / F3H / ED 46,56,5E',
    bytes: '1 / 2',
    mCycles: '1 / 2',
    tStates: '4T / 8T',
    baseTStates: 4,
    flags: 'None (sets IFF1/IM)',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'EI',
    summary: 'Enable/disable maskable INT̅ flip-flops (IFF1/IFF2) or select Z80 Interrupt Mode 0, 1, or 2.',
    addressingModes: [
      {
        mode: 'Implied CPU Control',
        operandPattern: 'IFF1/IFF2 flip-flops or IM latch',
        description: 'Configures internal CPU interrupt recognition; EI enables interrupts after the next instruction completes.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch FBH (EI) or F3H (DI); latch IFF1/IFF2 control',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0',
      },
    ],
    alternateTimingNote: 'IM 0 (ED 46), IM 1 (ED 56), and IM 2 (ED 5E) require 2 M1 cycles = 8T total.',
  },
  {
    mnemonic: 'NOP / HALT',
    category: 'I/O & Control',
    opcode: '00H / 76H',
    bytes: '1',
    mCycles: '1 (M1)',
    tStates: '4T',
    baseTStates: 4,
    flags: 'None',
    flagEffects: F_NONE,
    stepperSupported: true,
    example: 'HALT',
    summary: 'NOP burns exactly 4 T-states (1 µs at 4 MHz / 4 µs at 1 MHz); HALT suspends CPU until interrupt/reset.',
    addressingModes: [
      {
        mode: 'Implied',
        operandPattern: 'No operands',
        description: 'NOP advances PC without modifying state; HALT freezes PC and asserts HALT̅ while keeping DRAM refresh active.',
      },
    ],
    cycleBreakdown: [
      {
        cycle: 'M1 (Opcode Fetch)',
        tStates: 4,
        busActivity: 'Fetch 00H/76H; keep DRAM refresh active during T3–T4',
        controlSignals: 'M1̅=0, MREQ̅=0, RD̅=0 · HALT̅=0 (for HALT)',
      },
    ],
    alternateTimingNote: 'During HALT, the CPU loops internal 4T cycles (keeping RFSH̅ active) until INT̅, NMI̅, or RESET̅ arrives.',
  },
];


export const MPU_TONIGHT_TIMELINE: Record<MpuCourseCode, { step: string; minutes: string; focus: string }[]> = {
  ece382: [
    { step: '1. CPU Buses & Word Flow', minutes: '20 min', focus: 'Data/Address/Control buses, PC→IR fetch path & state transitions.' },
    { step: '2. Addressing Modes & Stack', minutes: '25 min', focus: 'Immediate vs Indirect vs Indexed, Flags, PUSH/POP & CALL/RET.' },
    { step: '3. Machine Cycles & Delay Loops', minutes: '20 min', focus: 'M1 fetch vs Read/Write T-states and 1 MHz/4 MHz loop counts.' },
    { step: '4. 74LS138 Memory & I/O Decoding', minutes: '20 min', focus: 'Map 2732 EPROM / 6116 SRAM ranges, DMA BUSRQ̅/BUSAK̅.' },
    { step: '5. Intel x86 ISA Evolution Lab', minutes: '15 min', focus: '8086 Real-Mode segmentation vs. 8th Gen x86-64 RAX/EAX aliasing & 4-level paging.' },
  ],
  ece481: [
    { step: '1. Stack & Delay Assembly', minutes: '20 min', focus: 'Exam Q1(c–d) stack trace & CAT II Q1 / Exam Q2 Port 1 polling + 1 s loop.' },
    { step: '2. 74LS138 Decoding (2732 & PIO)', minutes: '25 min', focus: 'Exam Q3 (2732), Exam Q5 (MREQ̅ vs IORQ̅), and CAT II Q3 / Exam Q6 (84H–87H).' },
    { step: '3. Interrupts & Debouncing', minutes: '20 min', focus: 'CAT II Q4 & Exam Q4 (IM 0/1/2, RST 30H = F7H circuit) + Q5(c) NAND latch.' },
    { step: '4. PIO Modes, 8255/8253 & Keypad', minutes: '20 min', focus: 'Exam Q6/Q7 Z80 PIO 7-seg interface, 8255 CW, 8253 counts & ADC/Stepper.' },
    { step: '5. Modern Intel x86 & ESP32 Bridge', minutes: '15 min', focus: 'Compare Z80/8086 bare-metal buses vs. 8th Gen Ring-3 paging & ESP32 GPIO/PWM/ADC.' },
  ],
};
