import {
  MpuEssayPrompt,
  MpuFlashcard,
  MpuLabType,
  MpuMilestone,
  MpuModule,
  MpuPrinciple,
} from '../types/microprocessor';

export const MPU_PRINCIPLES: MpuPrinciple[] = [
  {
    id: 'prin_word_flow',
    course: 'ece382',
    module: MpuModule.MPU_ARCH,
    title: 'Instruction Word Flow vs Data Word Flow',
    plainEnglishIntuition:
      'Every program byte in RAM looks identical as 8 binary bits; the CPU tells opcodes apart from operand data strictly by timing—whether it is currently in an M1 Fetch cycle or an Execute Read/Write cycle.',
    physicalMechanism:
      'During M1, the Program Counter drives the address bus while M1̅ and MREQ̅+RD̅ pull the opcode byte into the Instruction Register (IR). Subsequent operand reads route bytes to temporary registers, the ALU, or register pairs.',
    whyItMatters:
      'Explains why jumping into a data table crashes the CPU: the decoder interprets arbitrary data values as Z80 opcodes.',
    commonMisconception:
      'Thinking the data bus has separate physical wires for instructions vs numbers—in a Von Neumann CPU like the Z80, both share D0–D7.',
    pioneerHighlight: 'John von Neumann (1945) & Federico Faggin (Zilog Z80, 1976)',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'prin_stack_lifo',
    course: 'ece382',
    module: MpuModule.MPU_ISA,
    title: 'Downward-Growing LIFO Stack & Subroutine Preservation',
    plainEnglishIntuition:
      'The Stack Pointer (SP) always points to the most recently pushed byte. Pushing a 16-bit pair puts the high byte at SP−1 and the low byte at SP−2, growing downward toward lower memory addresses.',
    physicalMechanism:
      'CALL nn automatically pushes the next instruction’s PC before jumping; RET pops those two bytes back into PC. Placing SP inside read/write RAM (e.g. 2000H–23FFH) is mandatory before any CALL or PUSH.',
    whyItMatters:
      'Forgetting LD SP, nn or overwriting the stack corrupts return addresses and crashes nested loops.',
    commonMisconception:
      'Assuming PUSH stores at SP and increments upward—on the Z80/8085/x86, PUSH decrements SP first and writes little-endian (low byte at lower address).',
    pioneerHighlight: 'Alan Turing (ACE subroutine stack idea, 1945)',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'prin_machine_cycles',
    course: 'ece382',
    module: MpuModule.MPU_TIMING_MEM,
    title: 'Machine Cycles (M-Cycles), T-States & Dynamic RAM Refresh',
    plainEnglishIntuition:
      'One instruction takes 1 to 6 Machine Cycles, and each Machine Cycle breaks into 3 to 6 clock periods called T-states. Z80 cleverly hides DRAM refresh during T3–T4 of every opcode fetch while decoding internally.',
    physicalMechanism:
      'In M1, T1 places PC on A0–A15 and drops M1̅+MREQ̅+RD̅; T2 samples WAIT̅ and latches the opcode; T3–T4 decode the instruction while putting the R refresh register onto A0–A6 with RFSH̅ low.',
    whyItMatters:
      'Exact T-state summation is how you engineer precision 1-second hardware delays without a timer chip.',
    commonMisconception:
      'Assuming 16-bit DEC BC sets the Zero flag—only 8-bit DEC sets Z, so 16-bit delay loops need LD A,B / OR C.',
    pioneerHighlight: 'Masatoshi Shima (Z80 Timing & Control Logic, 1976)',
    recommendedLab: MpuLabType.MACHINE_TIMING,
    recommendedCalc: 'delay_loop',
  },
  {
    id: 'prin_dma_arb',
    course: 'ece382',
    module: MpuModule.MPU_IO_DMA,
    title: 'Programmed I/O vs Interrupts vs Direct Memory Access (DMA)',
    plainEnglishIntuition:
      'Polling wastes CPU cycles asking "are you ready?"; interrupts let peripherals tap the CPU on the shoulder; DMA lets a fast disk or ADC take over the buses and stream directly into RAM.',
    physicalMechanism:
      'On BUSRQ̅ low, the Z80 completes its current machine cycle, floats A0–A15, D0–D7, MREQ̅, IORQ̅, RD̅, WR̅ into high-impedance (Hi-Z), and asserts BUSAK̅ so the DMA controller drives memory directly.',
    whyItMatters:
      'Critical for high-throughput ADC bursts and disk controllers where software IN/OUT loops are too slow.',
    commonMisconception:
      'Assuming DMA only happens between full instructions—Z80 grants the bus at the end of any single machine cycle.',
    pioneerHighlight: 'IBM Channel I/O & Intel 8257/Z80 DMA',
    recommendedLab: MpuLabType.MEMORY_DECODER,
    recommendedCalc: 'io_decoder',
  },
  // ECE 481 Principles
  {
    id: 'prin_mem_vs_io',
    course: 'ece481',
    module: MpuModule.IFC_DECODING,
    title: 'Memory-Mapped I/O vs Peripheral-Mapped (Isolated) I/O',
    plainEnglishIntuition:
      'Look at a single control pin on the decoder: if it gates MREQ̅, the Z80 treats the peripheral as a memory cell; if it gates IORQ̅, it lives in the separate 256-port I/O space.',
    physicalMechanism:
      'Memory-mapped latches respond to 16-bit addresses during MREQ̅=0 (using LD (nn), A or ADD A,(HL)), whereas peripheral-mapped devices respond to A7–A0 during IORQ̅=0 (using IN A,(n) / OUT (n),A).',
    whyItMatters:
      'Directly tested in Exam Q5(a–b), where recognizing MREQ̅ identifies memory-mapped I/O immediately.',
    commonMisconception:
      'Using I/O port numbers like 02H when the hardware latch actually requires MREQ̅ at 8000H or 0000H.',
    pioneerHighlight: 'DEC PDP-11 Unibus vs Intel 8080/Z80 Split I/O',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'prin_z80_interrupts',
    course: 'ece481',
    module: MpuModule.IFC_INTERRUPTS,
    title: 'Z80 Interrupt Modes (IM 0, IM 1, IM 2) & Hardware RST 30H',
    plainEnglishIntuition:
      'When INT̅ drops and IFF1=1, Z80 signals Interrupt Acknowledge by pulling BOTH M1̅ and IORQ̅ LOW together—giving external logic a dedicated window to place an opcode or vector byte onto D0–D7.',
    physicalMechanism:
      'In IM 0, a tri-state buffer (e.g. 74LS244) enabled by M1̅ + IORQ̅ places F7H (RST 30H) onto the data bus, forcing a call to 0030H. In IM 1, Z80 ignores the bus and jumps to 0038H. In IM 2, the bus byte supplies the low byte of a 16-bit vector table entry whose high byte is register I.',
    whyItMatters:
      'Core of CAT II Q4 and Exam Q4(a–c). Knowing how to gate M1̅ and IORQ̅ to jam F7H earns full design marks.',
    commonMisconception:
      'Thinking RD̅ goes low during Interrupt Acknowledge—in Z80 INTA, M1̅ and IORQ̅ go LOW while RD̅ stays HIGH!',
    pioneerHighlight: 'Zilog Z80 Vectored Daisy-Chain Architecture',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'prin_debounce_pio',
    course: 'ece481',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    title: 'NAND Latch Key Debouncing & Z80 PIO Handshake Control',
    plainEnglishIntuition:
      'A mechanical push-button chatters between open and closed for 5–20 ms, which looks like dozens of fast presses to a MHz CPU. An SPDT switch driving two cross-coupled NAND gates snaps cleanly on the very first contact.',
    physicalMechanism:
      'In a cross-coupled NAND SR latch, pull-up resistors keep S̅=R̅=1 while the wiper floats in mid-bounce; feedback holds the first switched state steadily without oscillation. Coupled to a Z80 PIO with C/D̅ and B/A̅ decoded via 74LS138, the CPU polls or captures clean keycodes.',
    whyItMatters:
      'Directly builds Exam Q5(c), Q6, and Q7 keypad-to-7-segment designs.',
    commonMisconception:
      'Trying to debounce an SPST switch with a NAND latch alone—a true SR hardware latch requires a double-throw (SPDT) switch or RC + Schmitt trigger.',
    pioneerHighlight: 'TTL 74LS00 Debounce & Zilog Z8420 PIO',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'prin_8255_8253_adc',
    course: 'ece481',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: 'Programmable 8255/8253 Chips, ADC/DAC & Closed-Loop Stepper Control',
    plainEnglishIntuition:
      'Programmable LSI chips offload timing (8253), multi-port direction control (8255), key scanning (8279), and serial framing (8251) from the CPU, while ADCs/DACs and stepper drivers bridge digital bytes to analog plants.',
    physicalMechanism:
      'Writing one control word byte configures port directions or timer division (N = f_clk / f_out). SAR ADCs resolve N bits in N clock ticks using an internal DAC comparator against ΔV = V_ref / 2ⁿ.',
    whyItMatters:
      'Powers industrial temperature control, frequency counters, stepper positioning, and RS-232/USB communication buses.',
    commonMisconception:
      'Forgetting that 8253 Mode 3 outputs a 50% duty square wave while Mode 2 outputs a narrow rate-generator pulse.',
    pioneerHighlight: 'Intel MCS-80/85 Peripheral Family (1976)',
    recommendedLab: MpuLabType.PERIPHERALS_8255_8253,
    recommendedCalc: 'timer_8253',
  },
];

export const MPU_MILESTONES: MpuMilestone[] = [
  {
    id: 'ms_4004',
    course: 'ece382',
    year: '1971',
    yearNumeric: 1971,
    era: '1970s Birth',
    module: MpuModule.MPU_ARCH,
    pioneer: 'Federico Faggin, Ted Hoff & Stanley Mazor',
    affiliation: 'Intel',
    breakthrough: 'Intel 4004 — First Commercial Single-Chip Microprocessor',
    storyAndContext:
      'Integrated 2,300 silicon-gate PMOS transistors onto one die for Busicom calculators, proving a general-purpose stored-program CPU could live on a single IC.',
    courseConnection: 'Established the Fetch-Decode-Execute bus cycle at the heart of ECE 382.',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
  },
  {
    id: 'ms_8080',
    course: 'ece382',
    year: '1974',
    yearNumeric: 1974,
    era: '1970s Birth',
    module: MpuModule.MPU_ISA,
    pioneer: 'Federico Faggin & Masatoshi Shima',
    affiliation: 'Intel',
    breakthrough: 'Intel 8080 — 8-Bit CPU, 16-Bit Address Bus & Split I/O',
    storyAndContext:
      'Introduced 64 KB addressing, 256 I/O ports, stack pointer in external RAM, and the register pairs (BC, DE, HL) that spawned the CP/M microcomputer revolution.',
    courseConnection: 'Direct ancestor of Z80 binary machine code and IM 0 RST vectors.',
    recommendedLab: MpuLabType.Z80_STEPPER,
  },
  {
    id: 'ms_z80',
    course: 'ece382',
    year: '1976',
    yearNumeric: 1976,
    era: '1976–1985 Z80 & LSI',
    module: MpuModule.MPU_TIMING_MEM,
    pioneer: 'Federico Faggin, Ralph Ungermann & Masatoshi Shima',
    affiliation: 'Zilog',
    breakthrough: 'Zilog Z80 — Single +5V Supply, Index Registers & Built-in DRAM Refresh',
    storyAndContext:
      'Replaced three power rails with one +5V supply, added IX/IY indexed addressing, block copy/search instructions (LDIR/CPIR), IM 2 vectored interrupts, and automatic T3–T4 refresh.',
    courseConnection: 'Primary microprocessor in ECE 382 assembly and ECE 481 exams.',
    recommendedLab: MpuLabType.MACHINE_TIMING,
  },
  {
    id: 'ms_periph_family',
    course: 'ece481',
    year: '1976–1978',
    yearNumeric: 1977,
    era: '1976–1985 Z80 & LSI',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    pioneer: 'Zilog & Intel LSI Design Teams',
    affiliation: 'Zilog Z80 PIO/CTC & Intel 8255/8253/8251',
    breakthrough: 'Programmable LSI Interfacing Controllers',
    storyAndContext:
      'Before programmable PIO/8255/8253 ICs, every I/O port required custom boards of 74LS latches and counters. Programmable peripheral chips allowed software control words to reconfigure hardware.',
    courseConnection: 'Covers Z80 PIO (Exam Q6–Q7) and Intel 8255/8253/8279/8251 syllabus modules.',
    recommendedLab: MpuLabType.PERIPHERALS_8255_8253,
  },
  {
    id: 'ms_buses',
    course: 'ece481',
    year: '1978–1996',
    yearNumeric: 1990,
    era: '1990s–Modern SoC',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    pioneer: 'IEEE / USB-IF / IEEE-1394 Working Groups',
    affiliation: 'HP (GPIB), Motorola (VME), USB-IF',
    breakthrough: 'Standardized Instrumentation & High-Speed Buses (GPIB, VME, USB, FireWire)',
    storyAndContext:
      'Replaced ad-hoc ribbon cables and RS-232 point-to-point ports with multi-device bus standards supporting handshaked parallel instrumentation (IEEE-488 GPIB), industrial backplanes (VME), and hot-plug serial (USB/FireWire).',
    courseConnection: 'Directly covers ECE 481 Applications bus standards.',
    recommendedLab: MpuLabType.APPLICATIONS_ADC_STEPPER,
  },
];

export const MPU_ESSAY_PROMPTS: MpuEssayPrompt[] = [
  // ECE 382 Essays
  {
    id: 'essay_382_ideal_practical',
    course: 'ece382',
    module: MpuModule.MPU_ARCH,
    catRelevance: 'Exam Core',
    title: 'Ideal vs Practical Microprocessor & Three-Bus Architecture',
    question:
      'Contrast an ideal microprocessor with practical limitations in real hardware, and explain the roles of the Address, Data, and Control buses.',
    marksGuide: '6 marks: 2 marks practical limits · 4 marks bus roles & directionality',
    keyPoints: [
      'Ideal MPU: infinite clock speed, zero propagation delay, unlimited direct memory, zero bus contention or wait states.',
      'Practical limits: finite clock period, setup/hold/access times of slow ROM/RAM requiring WAIT̅ states, finite fan-out/capacitive loading needing buffers, and finite pin count.',
      'Address Bus (A0–A15): unidirectional from CPU (unless DMA active) selecting memory/port location.',
      'Data Bus (D0–D7): bidirectional tri-state bus carrying opcodes during M1 and operands during R/W.',
      'Control Bus: timing & direction strobes (MREQ̅, IORQ̅, RD̅, WR̅, M1̅, INT̅, NMI̅, BUSRQ̅, BUSAK̅).',
    ],
    modelAnswer:
      'An ideal microprocessor assumes zero gate propagation delay, instantaneous memory access, infinite fan-out, and unlimited word/address width. Practical devices face finite clock frequencies, memory access delays requiring WAIT̅ insertion, capacitive bus loading requiring 74LS244/245 buffers, and pin limits. To coordinate data movement, the CPU uses three buses: the unidirectional 16-bit Address Bus selects up to 64 KB; the bidirectional 8-bit Data Bus carries opcodes and data; and the Control Bus synchronizes direction and cycle type using MREQ̅, IORQ̅, RD̅, WR̅, and interrupt/DMA lines.',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
  },
  {
    id: 'essay_382_sw_aids',
    course: 'ece382',
    module: MpuModule.MPU_ISA,
    catRelevance: 'Exam Core',
    title: 'Assembler, Compiler, Linker, Loader & Monitor Software Aids',
    question:
      'Differentiate between an assembler, compiler, loader, and monitor in microprocessor software development, and outline microprocessor selection criteria.',
    marksGuide: '6 marks: 4 marks software tools · 2 marks selection criteria',
    keyPoints: [
      'Assembler: translates human-readable mnemonics (LD A, 0FH) 1-to-1 into binary/hex machine opcodes and resolves labels.',
      'Compiler: translates high-level structured code (C/Pascal) into assembly or machine code with optimizations.',
      'Loader: places relocatable object/hex machine code into target RAM/ROM addresses and initializes PC.',
      'Monitor: resident ROM firmware providing interactive keypad/serial debug (inspect memory, single-step, breakpoints).',
      'Selection criteria: word size, clock/throughput, addressing capacity, on-chip interrupts/DMA, power consumption, cost, toolchain support.',
    ],
    modelAnswer:
      'An assembler performs a direct symbolic translation of mnemonics and labels into binary opcodes, whereas a compiler translates high-level expressions into machine instructions across multiple steps. A loader copies the assembled binary image into physical memory locations for execution, while a monitor is a small resident ROM program allowing students to examine registers, modify RAM, and single-step code. Selecting an MPU involves matching word width, interrupt latency, memory/I/O bandwidth, power budget, and ecosystem cost to the application.',
    recommendedLab: MpuLabType.Z80_STEPPER,
  },

  // ECE 481 Past Exam & CAT II Essays
  {
    id: 'essay_481_q1ab_stack_sub',
    course: 'ece481',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    catRelevance: 'Final Exam Exact',
    title: 'Exam Q1(a–b): Stack, Subroutine & Execution Sequence',
    question:
      '(a) Define Stack and Subroutine. (b) Explain the sequence of program execution when a subroutine is called and executed.',
    marksGuide: '6 marks: 1+1 marks definitions · 4 marks CALL/RET execution sequence',
    keyPoints: [
      'Stack: a reserved region of R/W memory accessed in Last-In First-Out (LIFO) order pointed to by the 16-bit Stack Pointer (SP).',
      'Subroutine: a self-contained reusable block of instructions performing a specific task, invoked from a main program via CALL and terminated by RET.',
      'CALL execution: CPU fetches CALL nn, increments PC to the instruction immediately following CALL, decrements SP by 2, pushes PC_high to (SP+1) and PC_low to (SP), then loads nn into PC.',
      'Subroutine runs; optional PUSH/POP preserves registers.',
      'RET execution: pops low byte from (SP) and high byte from (SP+1) into PC, increments SP by 2, and resumes the main program at the saved return address.',
    ],
    modelAnswer:
      '(a) Stack: A LIFO (Last-In, First-Out) read/write memory structure tracked by the Stack Pointer (SP) for temporary storage of return addresses and registers. Subroutine: A standalone reusable code module invoked via CALL that returns control via RET.\n(b) When CALL nn executes: (1) PC advances to the next sequential instruction (return address); (2) SP decrements by 1 and PC_high is stored at (SP); (3) SP decrements by 1 again and PC_low is stored at (SP); (4) PC is loaded with subroutine address nn; (5) The subroutine executes until RET, which pops PC_low and PC_high back into PC and increments SP by 2 to resume the main program.',
    recommendedLab: MpuLabType.Z80_STEPPER,
  },
  {
    id: 'essay_481_q3_eprom_read',
    course: 'ece481',
    module: MpuModule.IFC_DECODING,
    catRelevance: 'Final Exam Exact',
    title: 'Exam Q3(a–c): 2732 EPROM Read Sequence, 74LS138 Truth Table & Interfacing Steps',
    question:
      'Enumerate the sequence in which the Z80 reads from a 2732 EPROM, give the 74LS138 function table, and state the steps to interface 2732 + 74LS138 to Z80.',
    marksGuide: '9 marks: 3 marks read sequence · 3 marks truth table · 3 marks interfacing steps',
    keyPoints: [
      'Read Sequence: (1) Place 16-bit address on A15–A0; (2) Assert MREQ̅=0 and RD̅=0; (3) Decoder drives 2732 CE̅=0 and RD̅ drives OE̅=0; (4) EPROM places 8-bit word on D7–D0; (5) CPU latches D7–D0 on rising T3 and releases RD̅/MREQ̅.',
      '74LS138 Truth Table: Enabled ONLY when E1̅=0, E2̅=0, E3=1; otherwise all outputs O0̅–O7̅ = 1 (inactive). When enabled, binary CBA selects exactly one output O_k̅ = 0.',
      'Interfacing Steps: (1) Connect A11–A0 of Z80 to 2732 A11–A0 (since 4096 = 2¹²); (2) Connect D7–D0 data buses directly (or buffered); (3) Wire upper lines (A14–A12) to 74LS138 C,B,A and MREQ̅/A15 to E1̅,E2̅,E3; (4) Connect chosen decoder output O_k̅ to 2732 CE̅ and Z80 RD̅ to 2732 OE̅.',
    ],
    modelAnswer:
      'Read Sequence: Z80 outputs address A15–A0 in T1, then pulls MREQ̅ and RD̅ low. The 74LS138 decodes upper address lines to assert CE̅=0 while RD̅ asserts OE̅=0. After t_ACC, the 2732 drives D7–D0, which the Z80 samples at T3 before de-asserting RD̅ and MREQ̅.\nInterfacing Steps: (1) Wire 12 lower address lines A11–A0 to 2732 pins A11–A0; (2) Connect D7–D0; (3) Wire A14–A12 to 74LS138 C,B,A, MREQ̅ to E1̅, GND/A15 to E2̅/E3; (4) Tie selected 74LS138 output to CE̅ and Z80 RD̅ to OE̅.',
    recommendedLab: MpuLabType.PIO_DECODER,
  },
  {
    id: 'essay_481_q4_cat2_q4_int',
    course: 'ece481',
    module: MpuModule.IFC_INTERRUPTS,
    catRelevance: 'CAT 2 Exact',
    title: 'CAT II Q4 & Exam Q4(a–c): Maskable vs NMI, Z80 IM 0/1/2 & RST 30H Circuit',
    question:
      'Distinguish maskable vs non-maskable interrupts, explain Z80 IM 0, IM 1, IM 2, and design a circuit inserting RST 30H (F7H) on push-button interrupt.',
    marksGuide: '14 marks: 2 marks NMI vs INT · 6 marks IM 0/1/2 · 6 marks RST 30H circuit',
    keyPoints: [
      'Maskable INT̅ (Pin 16): level-sensitive, can be enabled/disabled by EI/DI instructions (IFF1 flag). Non-Maskable NMI̅ (Pin 17): negative edge-triggered, cannot be disabled, highest priority, auto-jumps to 0066H.',
      'IM 0: External hardware places a 1-byte (or multi-byte) instruction—typically RST p—onto D0–D7 during INTA (M1̅=0 & IORQ̅=0).',
      'IM 1: No external vector required; CPU automatically pushes PC and jumps to fixed ISR address 0038H.',
      'IM 2: Interrupting peripheral puts an 8-bit low vector on D0–D7; Z80 combines Register I (high byte) + Vector (low byte) to fetch a 16-bit ISR pointer from a vector table.',
      'RST 30H Hardware: Debounced push-button sets a D/SR latch pulling INT̅ low; when Z80 acknowledges (M1̅=0 AND IORQ̅=0 via OR/NOR gate), it clears the latch and enables an 8-bit tri-state buffer (74LS244) wired to F7H (1111 0111₂) onto D7–D0.',
    ],
    modelAnswer:
      'Maskable INT̅ is level-triggered and gated by EI/DI (IFF1), whereas NMI̅ is edge-triggered, cannot be masked, and always vectors to 0066H.\nIM 0 executes an opcode (e.g. RST 30H) placed on D0–D7 by external hardware during INTA (M1̅·IORQ̅ low). IM 1 always restarts to 0038H. IM 2 forms a 16-bit table lookup pointer [I : D7–D0] to jump anywhere in 64 KB.\nTo insert RST 30H (F7H = 1111 0111₂), wire a debounced switch to clock/set a flip-flop driving INT̅=0. Gate M1̅ and IORQ̅ with a 2-input OR gate (active LOW when both are 0) to clear the request latch and enable a 74LS244 tri-state buffer whose inputs are tied to D7..D0 = 11110111₂ (bit 3 = GND, all others +5V).',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
  },
  {
    id: 'essay_481_q5c_debounce',
    course: 'ece481',
    module: MpuModule.IFC_INTERRUPTS,
    catRelevance: 'Final Exam Exact',
    title: 'Exam Q5(a & c): Memory vs Peripheral I/O & Cross-Coupled NAND Key Debouncing',
    question:
      'Distinguish peripheral-mapped and memory-mapped I/O, and explain using a pair of NAND gates how key bounce is eliminated.',
    marksGuide: '9 marks: 3 marks I/O mapping · 6 marks NAND latch key debouncing',
    keyPoints: [
      'Peripheral-mapped I/O uses IORQ̅ and 8-bit IN/OUT instructions (256 ports), preserving all 64 KB memory; Memory-mapped I/O uses MREQ̅ and 16-bit memory instructions.',
      'Key Bounce: mechanical contacts rebound 5–20 ms upon closure/opening, creating spurious logic pulses.',
      'NAND Debouncer: An SPDT switch connects its common wiper to GND, while Normally-Open (NO) and Normally-Closed (NC) terminals pull up to +5V via resistors and feed S̅ and R̅ inputs of two cross-coupled NAND gates.',
      'On the very first microsecond the wiper touches NO (S̅=0, R̅=1), Q latches HIGH (1); during mid-air bounce both S̅=R̅=1, which is the HOLD state of an active-low NAND latch—completely suppressing bounce glitches.',
    ],
    modelAnswer:
      'Mechanical switches bounce physically for several milliseconds, generating false multiple clock/interrupt edges. By connecting an SPDT push-button (grounded wiper, pull-up resistors on both throws) to the inputs S̅ and R̅ of two cross-coupled 74LS00 NAND gates, the very first contact forces Q=1 (or Q=0). While the contact bounces open in mid-air, both inputs return to +5V (1,1), which is the memory HOLD condition of a NAND SR latch—keeping Q rock-steady with zero glitches.',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
  },
  {
    id: 'essay_481_q6abc_cat2_q2_pio',
    course: 'ece481',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    catRelevance: 'CAT 2 Exact',
    title: 'CAT II Q2 & Exam Q6(a–c): Handshake Signals, Programmable Requirements & Z80 PIO Modes',
    question:
      '(a) Explain handshake signals. (b) State four requirements for a typical programmable interfacing device. (c) List the operating modes of a Z80 PIO and their features.',
    marksGuide: '10 marks: 2 marks handshake · 4 marks requirements · 4 marks Z80 PIO modes 0–3',
    keyPoints: [
      'Handshake Signals: asynchronous coordination pair (Ready/RDY & Strobe/STB̅) verifying peripheral availability and latching valid data without speed assumptions.',
      'Programmable Device Requirements: (1) Addressable Data & Control registers; (2) Bidirectional data bus buffers; (3) Chip Select & R/W control logic; (4) Programmable mode configuration & interrupt/handshake support.',
      'Mode 0 (Output): CPU writes byte → RDY goes HIGH → peripheral reads & pulses STB̅ LOW.',
      'Mode 1 (Input): Peripheral puts data & pulses STB̅ LOW → RDY drops LOW & INT̅ fires → CPU reads byte.',
      'Mode 2 (Bidirectional): Port A handles 8-bit two-way handshaked transfers using Port A & B strobe/ready lines (Port B forced to Mode 3).',
      'Mode 3 (Bit Control): Individual bit-by-bit I/O mask without hardware handshaking.',
    ],
    modelAnswer:
      '(a) Handshake signals (e.g., RDY and STB̅) synchronize fast CPUs with slower peripherals by signaling when data is valid on the bus and acknowledging receipt.\n(b) Requirements: (1) Software-programmable control/direction registers; (2) Tri-state bidirectional D0–D7 interface; (3) Chip-enable (CE̅) and register-select pins (C/D̅, B/A̅); (4) Handshake & interrupt generation capability.\n(c) Z80 PIO Modes: Mode 0 (Byte Output with RDY/STB̅), Mode 1 (Byte Input with STB̅/RDY), Mode 2 (Bidirectional Port A using all 4 handshake lines while Port B uses Mode 3), and Mode 3 (Bit Control where each pin is configured independently as input or output without handshaking).',
    recommendedLab: MpuLabType.PIO_DECODER,
  },
  {
    id: 'essay_481_q7_keypad_7seg',
    course: 'ece481',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    catRelevance: 'Final Exam Exact',
    title: 'Exam Q7: Push-Button Keypad & 7-Segment LED Interface via Z80 PIO',
    question:
      'Interface a push-button keypad and a 7-segment LED display to a Z80 PIO configured as simple I/O (no handshaking), and explain how a pressed key displays its binary value.',
    marksGuide: '14 marks: 6 marks schematic design · 8 marks operational flow & assumptions',
    keyPoints: [
      'Hardware: Configure Port A as Mode 3/Simple Input connected to debounced push-buttons (with pull-up resistors to +5V); configure Port B as Mode 0/Simple Output driving 7-segment LED anodes/cathodes (segments a–g + dp) through 220Ω–330Ω current-limiting resistors.',
      'Control Bus: Connect D0–D7, M1̅, IORQ̅, RD̅, CLK, +5V, GND, and decode CE̅ via 74LS138; wire A1→C/D̅ and A0→B/A̅.',
      'Operation: (1) Init PIO Port A = Input (FFH mask if Mode 3, or 4FH), Port B = Output (0FH); (2) Poll Port A via IN A,(PA); (3) Mask/debounce/detect active-low button press; (4) Index a 7-segment look-up table (or binary-to-7-seg decoder) in ROM using HL+A; (5) Output segment pattern to Port B via OUT (PB),A.',
      'Assumptions: Common-cathode (active HIGH segments) vs common-anode (active LOW), 220Ω resistors limit LED current (~10–15 mA), software/hardware key debouncing.',
    ],
    modelAnswer:
      'Hardware Design: Port A (A0–A7) reads the push-button switches pulled up to +5V (pressing pulls pin LOW). Port B (B0–B6) drives segments a–g of a common-cathode 7-segment LED via 220 Ω current-limiting resistors. Z80 D0–D7, IORQ̅, RD̅, M1̅, CLK wire to the PIO with A1→C/D̅, A0→B/A̅, and CE̅ from an address decoder.\nOperation: At startup, write control words setting Port A to input and Port B to Mode 0 output. The CPU loops reading Port A (`IN A, (PA)`), checks for a pressed key (low bit) with software debounce delay, maps the key index through a 7-segment ROM lookup table, and writes the 7-bit segment code to Port B (`OUT (PB), A`) so the display illuminates the pressed digit.',
    recommendedLab: MpuLabType.APPLICATIONS_ADC_STEPPER,
  },
];

export const MPU_FLASHCARDS: MpuFlashcard[] = [
  {
    id: 'fc_382_stack',
    course: 'ece382',
    syllabusTopicId: 'mpu_stack_subroutines',
    module: MpuModule.MPU_ISA,
    title: 'Z80 PUSH / POP Stack Byte Order',
    catPriority: 'Exam Core',
    formulaDisplay: 'PUSH HL: (SP−1) ← H, (SP−2) ← L, SP ← SP−2',
    variableLegend: ['SP: 16-bit Stack Pointer', 'H: High byte at SP−1', 'L: Low byte at SP−2'],
    promptQuestion: 'After LD SP, 219AH and 5× PUSH HL (with HL=0000H), what is SP and what bytes are written?',
    practicalApplication: 'Saves return addresses during CALL and preserves working registers inside ISRs.',
    systemConsequence: 'Each PUSH lowers SP by 2; 5 pushes consume 10 bytes (2199H down to 2190H) leaving SP = 2190H.',
    catTrap: 'Watch Exam Q1(d): SP starts at 219AH, so 5 pushes fill 2190H–2199H (2090H in the prompt is a 1-digit typo for 2190H).',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'stack_trace',
  },
  {
    id: 'fc_382_inc_dec_16',
    course: 'ece382',
    syllabusTopicId: 'mpu_addressing_flags',
    module: MpuModule.MPU_ISA,
    title: '16-Bit DEC rp Flag Behavior Trap',
    catPriority: 'Critical',
    formulaDisplay: 'DEC BC (6T) → Z flag UNCHANGED!  Use LD A,B / OR C',
    variableLegend: ['DEC r: affects Z, S, H, P/V, N', 'DEC rp: affects NO flags'],
    promptQuestion: 'Why does a 16-bit delay loop fail if you write DEC BC followed directly by JP NZ, LOOP?',
    practicalApplication: 'Outer/inner 16-bit delay loops for 1-second hardware timing at 1 MHz or 4 MHz.',
    systemConsequence: 'DEC BC leaves the Zero flag untouched; you must follow with LD A, B and OR C to test BC == 0.',
    catTrap: 'Classic exam mistake in Q2(b) delay subroutines: forgetting LD A,B / OR C causes an infinite or 1-pass loop.',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'delay_loop',
  },
  {
    id: 'fc_382_2732_lines',
    course: 'ece382',
    syllabusTopicId: 'mpu_memory_decoding',
    module: MpuModule.MPU_TIMING_MEM,
    title: 'Memory Chip Size to Address Lines',
    catPriority: 'Exam Core',
    formulaDisplay: '4096 × 8 (2732) = 2¹² × 8 → 12 lines (A11–A0)',
    variableLegend: ['2716 = 2K×8 (A10–A0)', '2732 = 4K×8 (A11–A0)', '2764 = 8K×8 (A12–A0)'],
    promptQuestion: 'How many address lines connect directly to a 2732 EPROM and how many go to the decoder?',
    practicalApplication: 'Allocates non-overlapping ROM and SRAM banks across the 64 KB Z80 address map.',
    systemConsequence: 'A11–A0 go to the chip; A15–A12 drive the 74LS138 decoder and enable gates.',
    catTrap: 'Counting A0..A12 (13 lines = 8 KB) instead of A0..A11 (12 lines = 4 KB).',
    recommendedLab: MpuLabType.MEMORY_DECODER,
    recommendedCalc: 'memory_sizing',
  },
  {
    id: 'fc_481_io_map',
    course: 'ece481',
    syllabusTopicId: 'ifc_io_mapping',
    module: MpuModule.IFC_DECODING,
    title: 'Memory-Mapped vs Peripheral-Mapped Detection',
    catPriority: 'Exam Core',
    formulaDisplay: 'MREQ̅ gated → Memory-Mapped;  IORQ̅ gated → Peripheral I/O',
    variableLegend: ['MREQ̅: Pin 19 (active low)', 'IORQ̅: Pin 20 (active low)', 'WR̅: Pin 22 (active low)'],
    promptQuestion: 'In Exam Fig. Qn. 5, an octal latch is gated by A15, WR̅, and MREQ̅. Which I/O mapping is it?',
    practicalApplication: 'Determines whether firmware uses LD (addr), A or OUT (port), A to drive the LEDs.',
    systemConsequence: 'Because MREQ̅ (not IORQ̅) enables the latch, it is Memory-Mapped I/O.',
    catTrap: 'Assuming LEDs/latches are always peripheral-mapped—always inspect MREQ̅ vs IORQ̅ on the schematic!',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'fc_481_74ls138_enables',
    course: 'ece481',
    syllabusTopicId: 'ifc_eprom_74ls138',
    module: MpuModule.IFC_DECODING,
    title: '74LS138 Enable Condition & Z80 PIO Ports',
    catPriority: 'Exam Core',
    formulaDisplay: 'Active ⇔ E1̅=0, E2̅=0, E3=1  |  O1̅ ⇒ C,B,A = 0,0,1',
    variableLegend: ['E3=A7 → A7=1!', 'A4,A3,A2 = 0,0,1 for O1̅', 'A1=C/D̅, A0=B/A̅'],
    promptQuestion: 'In CAT II Q3 / Exam Q6, E1̅=E2̅=GND, E3=A7, CBA=A4A3A2, O1̅→CE̅. What are the 4 PIO addresses?',
    practicalApplication: 'Software IN/OUT instructions must target these exact hex port addresses to initialize the PIO.',
    systemConsequence: 'A7=1, A6=A5=0, A4..A2=001 → Port A Data=84H, Port B Data=85H, Port A Ctrl=86H, Port B Ctrl=87H.',
    catTrap: 'Setting A7=0! Pin E3 has NO inversion bubble, so it requires A7 = 1 (bit 7 = 80H).',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'fc_481_int_modes',
    course: 'ece481',
    syllabusTopicId: 'ifc_interrupt_modes',
    module: MpuModule.IFC_INTERRUPTS,
    title: 'Z80 Interrupt Acknowledge & RST 30H (F7H)',
    catPriority: 'Critical',
    formulaDisplay: 'INTA̅ = M1̅ + IORQ̅  |  RST 30H = F7H  |  IM1 = 0038H',
    variableLegend: ['M1̅=0 & IORQ̅=0 during INTA', 'F7H = 1111 0111₂', 'NMI̅ = 0066H'],
    promptQuestion: 'How do you inject RST 30H (F7H) onto D7–D0 when an external push-button interrupts the Z80?',
    practicalApplication: 'Allows Mode 0 vectored interrupts to jump directly to 0030H without polling.',
    systemConsequence: 'OR-gate (M1̅, IORQ̅) enables a 74LS244 tri-state buffer wired to 11110111₂ onto D7–D0.',
    catTrap: 'Wiring D3 to +5V or forgetting tri-state isolation (shorting the data bus during normal reads).',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'fc_481_pio_modes',
    course: 'ece481',
    syllabusTopicId: 'ifc_z80_pio',
    module: MpuModule.IFC_PIO_HANDSHAKE,
    title: 'Z80 PIO Modes 0, 1, 2, 3',
    catPriority: 'Critical',
    formulaDisplay: '0: Out (0FH) · 1: In (4FH) · 2: Bidir PA (8FH) · 3: Bit I/O (CFH)',
    variableLegend: ['Mode 0–2 use RDY & STB̅', 'Mode 2 forces Port B to Mode 3', 'Mode 3 adds 8-bit direction mask'],
    promptQuestion: 'Which Z80 PIO mode lets Port A mix individual input and output pins without handshaking?',
    practicalApplication: 'Ideal for scanning keypads and driving LEDs/relays on the same 8-bit port.',
    systemConsequence: 'Mode 3 requires a second control byte specifying 1=Input and 0=Output for each pin.',
    catTrap: 'Writing Mode 2 on Port B—bidirectional Mode 2 is hardware-restricted to Port A only.',
    recommendedLab: MpuLabType.APPLICATIONS_ADC_STEPPER,
    recommendedCalc: 'io_decoder',
  },
  {
    id: 'fc_481_8253_adc',
    course: 'ece481',
    syllabusTopicId: 'ifc_8255_8253',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: '8253 PIT Count & ADC Quantization Step',
    catPriority: 'High',
    formulaDisplay: 'N_8253 = f_clk / f_out  |  ΔV_LSB = V_ref / 2ⁿ',
    variableLegend: ['f_clk: 8253 input clock', 'V_ref: ADC reference voltage', 'n: resolution bits'],
    promptQuestion: 'Find the 8253 count for 1 kHz output from a 2 MHz clock, and LSB step for 8-bit 5V ADC.',
    practicalApplication: 'Generates baud/tick clocks (8253) and scales sensor voltages for temperature control.',
    systemConsequence: 'N = 2,000,000 / 1,000 = 2000 (07D0H); ΔV_LSB = 5 V / 256 = 19.53 mV/bit.',
    catTrap: 'Dividing by 2ⁿ − 1 instead of 2ⁿ for the LSB step size (max voltage is V_ref·(2ⁿ−1)/2ⁿ, step is V_ref/2ⁿ).',
    recommendedLab: MpuLabType.PERIPHERALS_8255_8253,
    recommendedCalc: 'timer_8253',
  },
  {
    id: 'fc_382_x86_seg_paging',
    course: 'ece382',
    syllabusTopicId: 'mpu_intel_x86_isa',
    module: MpuModule.MPU_ISA,
    title: '8086 Real-Mode Segmentation vs. x86-64 Paging',
    catPriority: 'High',
    formulaDisplay: '8086: Phys = (Seg × 16) + Off  |  x86-64: CR3 → PML4 → PDPT → PD → PT',
    variableLegend: ['Seg/Off: 16-bit each → 20-bit 1 MB', 'CR3: Page table base on 8th Gen'],
    promptQuestion: 'With DS = 2000H and BX = 0140H on an 8086, what 20-bit physical address is driven, and how does 8th Gen x86-64 differ?',
    practicalApplication: 'Explains how 16-bit Intel CPUs accessed 1 MB RAM while modern Core CPUs isolate processes via virtual memory.',
    systemConsequence: '8086 reaches 20140H directly in hardware; 8th Gen translates 48-bit virtual addresses across 4 page-table levels.',
    catTrap: 'Adding Segment + Offset without shifting Segment left 4 bits (× 10H / × 16)!',
    recommendedLab: MpuLabType.INTEL_X86_ISA,
  },
  {
    id: 'fc_382_x86_aliasing',
    course: 'ece382',
    syllabusTopicId: 'mpu_intel_x86_isa',
    module: MpuModule.MPU_ISA,
    title: 'x86-64 Sub-Register Aliasing (RAX / EAX / AX / AL)',
    catPriority: 'High',
    formulaDisplay: 'MOV EAX, val → zeroes RAX[63:32]  |  MOV AX/AL → preserves upper bits',
    variableLegend: ['RAX: 64-bit', 'EAX: 32-bit (zero-extends!)', 'AX: 16-bit', 'AH/AL: 8-bit'],
    promptQuestion: 'If RAX = 0xDEADBEEF12345678 and the CPU executes MOV EAX, 0000CAFEH, what is RAX afterward?',
    practicalApplication: 'Prevents false register dependencies in out-of-order superscalar pipelines like Intel 8th Gen Core.',
    systemConsequence: 'RAX becomes 0x000000000000CAFE (upper 32 bits cleared), whereas MOV AX, CAFEH would leave DEADBEEF intact.',
    catTrap: 'Assuming EAX behaves like AX/AL and keeps the upper 32 bits unchanged.',
    recommendedLab: MpuLabType.INTEL_X86_ISA,
  },
  {
    id: 'fc_481_intel_vs_mcu',
    course: 'ece481',
    syllabusTopicId: 'ifc_intel_soc_bridge',
    module: MpuModule.IFC_PERIPHERALS_APPS,
    title: '8th Gen Intel Core vs. 8086/Z80/ESP32 in Interfacing Labs',
    catPriority: 'High',
    formulaDisplay: '8th Gen Core: Ring 0–3 + PCH/PCIe/ACPI  vs.  ESP32/Z80: Direct Pins',
    variableLegend: ['Ring 3: User apps blocked from raw I/O', 'ESP32/Z80: Direct GPIO, PWM, or IORQ̅'],
    promptQuestion: 'Why is an 8th Gen Intel Core suited for x86-64 ISA & OS labs rather than breadboard 74LS138/GPIO interfacing?',
    practicalApplication: 'Guides platform selection between application CPUs (Intel Core) and embedded/microprocessor labs (Z80/8086/ESP32).',
    systemConsequence: 'High-speed PCIe/DDR4 links and Ring-0 OS privilege prevent direct wire-level I/O; use ESP32 or 8086/Z80 for direct peripherals.',
    catTrap: 'Attempting bare-metal IN/OUT port reads from Ring 3 user space on modern x86-64—it triggers a General Protection Fault (#GP).',
    recommendedLab: MpuLabType.INTEL_X86_ISA,
  },
];

export const MPU_INLINE_THEORY: Record<string, { intuition: string; keyLaw: string; examTip: string }> = {
  mpu_buses_alu: {
    intuition: 'Address is one-way out of the CPU; Data is two-way; Control pins define who talks and when.',
    keyLaw: '2¹⁶ = 65,536 bytes (0000H–FFFFH) on Z80.',
    examTip: 'Always state directionality (unidirectional vs bidirectional) for full bus-diagram marks.',
  },
  mpu_stack_subroutines: {
    intuition: 'Stack grows downward in RAM; PUSH stores high byte first at SP−1, low byte at SP−2.',
    keyLaw: 'SP_after_k_pushes = SP_init − 2k.',
    examTip: 'Initialize SP inside R/W RAM (e.g. 2000H–23FFH) before any PUSH or CALL.',
  },
  mpu_machine_cycles: {
    intuition: 'Delay duration equals total executed T-states multiplied by 1 / f_clk.',
    keyLaw: 'At 1 MHz, 1 T-state = 1 µs, so 1 second = 1,000,000 T-states.',
    examTip: 'Show inner loop T-states clearly, then outer loop count, then total delay formula.',
  },
  ifc_io_mapping: {
    intuition: 'MREQ̅ on the chip-select gate always proves Memory-Mapped I/O; IORQ̅ proves Peripheral-Mapped I/O.',
    keyLaw: 'Set all don’t-care address bits to 0 when finding the single canonical port address.',
    examTip: 'Check inverter bubbles carefully on schematic inputs (bubble = active when input is 0).',
  },
  ifc_z80_pio: {
    intuition: 'Decoder selects CE̅ (upper bits), while A1→C/D̅ and A0→B/A̅ select the 4 internal PIO registers.',
    keyLaw: '00=Port A Data, 01=Port B Data, 10=Port A Ctrl, 11=Port B Ctrl.',
    examTip: 'Verify E3 polarity on 74LS138—no bubble means A7 must be logic 1 (84H–87H).',
  },
  mpu_intel_x86_isa: {
    intuition: '8086 adds shifted segment + offset for 1 MB RAM; 8th Gen x86-64 walks 4 page tables and zero-extends 32-bit EAX writes into 64-bit RAX.',
    keyLaw: 'Phys₂₀ = (Seg << 4) + Off  |  EAX write clears RAX[63:32].',
    examTip: 'Use the Intel x86 ISA Lab to test 8086 segment overlap and RAX/EAX/AX/AL bit preservation live.',
  },
  ifc_intel_soc_bridge: {
    intuition: 'An 8th Gen Core runs behind UEFI/ACPI, Ring-0 OS protections, and PCH/PCIe buses—unlike exposed Z80 buses or ESP32 GPIO pins.',
    keyLaw: 'Application CPU (8th Gen x86-64) → OS/ISA labs; MCU/MPU (ESP32/Z80/8086) → Pin/Bus interfacing.',
    examTip: 'Contrast out-of-order + MMU paging (Core) with deterministic T-states (Z80/8086) or 80 MHz LEDC/GPIO Matrix (ESP32).',
  },
};
