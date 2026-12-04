import {
  MpuCourseCode,
  MpuFailedAttempt,
  MpuLabType,
  MpuModule,
  MpuProgressState,
} from '../types/microprocessor';

export interface MpuWeakQuizItem {
  topic: string;
  module: MpuModule;
  missCount: number;
  questionIds: string[];
  syllabusTopicId?: string;
  recommendedLab?: MpuLabType;
  recommendedCalc?: string;
}

const TOPIC_TO_ROUTE: Record<
  string,
  {
    syllabusTopicId: string;
    recommendedLab?: MpuLabType;
    recommendedCalc?: string;
  }
> = {
  // ECE 382
  'CPU Buses, ALU & Registers': {
    syllabusTopicId: 'mpu_buses_alu',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
    recommendedCalc: 'stack_trace',
  },
  'Instruction & Data Word Flow': {
    syllabusTopicId: 'mpu_word_flow',
    recommendedLab: MpuLabType.CPU_BUS_FLOW,
    recommendedCalc: 'stack_trace',
  },
  'Z80 Addressing Modes & Flags': {
    syllabusTopicId: 'mpu_addressing_flags',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'stack_trace',
  },
  'Stack, Subroutines & Assembly': {
    syllabusTopicId: 'mpu_stack_subroutines',
    recommendedLab: MpuLabType.Z80_STEPPER,
    recommendedCalc: 'delay_loop',
  },
  'Machine Cycle Timing Diagrams': {
    syllabusTopicId: 'mpu_machine_cycles',
    recommendedLab: MpuLabType.MACHINE_TIMING,
    recommendedCalc: 'delay_loop',
  },
  'Memory Organization & Decoding': {
    syllabusTopicId: 'mpu_memory_decoding',
    recommendedLab: MpuLabType.MEMORY_DECODER,
    recommendedCalc: 'memory_sizing',
  },
  'Programmed I/O, Interrupts & DMA': {
    syllabusTopicId: 'mpu_io_dma',
    recommendedLab: MpuLabType.MACHINE_TIMING,
    recommendedCalc: 'io_decoder',
  },
  // ECE 481
  'Memory-Mapped vs Peripheral I/O': {
    syllabusTopicId: 'ifc_io_mapping',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  '2732 EPROM & 74LS138 Decoding': {
    syllabusTopicId: 'ifc_eprom_74ls138',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'memory_sizing',
  },
  'Maskable & Non-Maskable Interrupts': {
    syllabusTopicId: 'ifc_interrupt_modes',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'delay_loop',
  },
  'RST 30H Hardware Vector & Key Debounce': {
    syllabusTopicId: 'ifc_rst_debounce',
    recommendedLab: MpuLabType.INTERRUPTS_DEBOUNCE,
    recommendedCalc: 'io_decoder',
  },
  'Z80 PIO Modes & Port Decoding': {
    syllabusTopicId: 'ifc_z80_pio',
    recommendedLab: MpuLabType.PIO_DECODER,
    recommendedCalc: 'io_decoder',
  },
  '8255 PPI & 8253 PIT Programmable Chips': {
    syllabusTopicId: 'ifc_8255_8253',
    recommendedLab: MpuLabType.PERIPHERALS_8255_8253,
    recommendedCalc: 'timer_8253',
  },
  '8279, 8251 USART, ADC/DAC & Stepper': {
    syllabusTopicId: 'ifc_adc_stepper_buses',
    recommendedLab: MpuLabType.APPLICATIONS_ADC_STEPPER,
    recommendedCalc: 'adc_dac',
  },
};

export const MPU_SOLVER_TO_SYLLABUS: Record<MpuCourseCode, Record<string, string>> = {
  ece382: {
    stack_trace: 'mpu_stack_subroutines',
    delay_loop: 'mpu_machine_cycles',
    memory_sizing: 'mpu_memory_decoding',
    io_decoder: 'mpu_io_dma',
  },
  ece481: {
    stack_trace: 'ifc_io_mapping',
    delay_loop: 'ifc_z80_pio',
    memory_sizing: 'ifc_eprom_74ls138',
    io_decoder: 'ifc_z80_pio',
    timer_8253: 'ifc_8255_8253',
    adc_dac: 'ifc_adc_stepper_buses',
  },
};

export function computeMpuWeakTopics(course: MpuCourseCode, progress: MpuProgressState) {
  const resolvedSet = new Set(progress.resolvedWeakQuizIds);
  const map = new Map<string, MpuWeakQuizItem>();

  progress.quizAttempts.forEach((att) => {
    att.missedTopics?.forEach((miss) => {
      if (resolvedSet.has(miss.questionId)) return;
      const route = TOPIC_TO_ROUTE[miss.topic];
      const existing = map.get(miss.topic);
      if (existing) {
        existing.missCount += 1;
        if (!existing.questionIds.includes(miss.questionId)) {
          existing.questionIds.push(miss.questionId);
        }
      } else {
        map.set(miss.topic, {
          topic: miss.topic,
          module: miss.module,
          missCount: 1,
          questionIds: [miss.questionId],
          syllabusTopicId: route?.syllabusTopicId,
          recommendedLab: route?.recommendedLab,
          recommendedCalc: route?.recommendedCalc,
        });
      }
    });
  });

  const weakQuizTopics = Array.from(map.values()).sort((a, b) => b.missCount - a.missCount);
  const weakSolverItems: MpuFailedAttempt[] = [...progress.failedSolverAttempts].sort(
    (a, b) => b.failCount - a.failCount || b.lastFailedAt - a.lastFailedAt
  );

  const weakSyllabusIds = new Set<string>();
  const weakReasonsBySyllabusId: Record<string, string[]> = {};

  const pushReason = (sid: string | undefined, reason: string) => {
    if (!sid) return;
    weakSyllabusIds.add(sid);
    if (!weakReasonsBySyllabusId[sid]) weakReasonsBySyllabusId[sid] = [];
    if (!weakReasonsBySyllabusId[sid].includes(reason)) {
      weakReasonsBySyllabusId[sid].push(reason);
    }
  };

  weakQuizTopics.forEach((item) =>
    pushReason(item.syllabusTopicId, `Missed ${item.missCount}× in quiz (${item.topic})`)
  );
  weakSolverItems.forEach((item) => {
    const sid = item.recommendedCalc
      ? MPU_SOLVER_TO_SYLLABUS[course][item.recommendedCalc]
      : undefined;
    pushReason(sid, `Flagged in solver/essay (${item.title})`);
  });

  return {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  };
}
