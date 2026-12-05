import {
  EmFailedAttempt,
  EmLabType,
  EmModule,
  EmProgressState,
} from '../types/ece341';
import { EM_SYLLABUS_TOPICS } from '../data/ece341SyllabusData';

export interface EmWeakQuizSummary {
  questionId: string;
  topic: string;
  module: EmModule;
  syllabusId?: string;
  missCount: number;
  lastMissedAt: number;
}

export interface EmWeakTopicsResult {
  weakQuizTopics: EmWeakQuizSummary[];
  weakSolverItems: EmFailedAttempt[];
  weakSyllabusIds: Set<string>;
  weakReasonsBySyllabusId: Record<string, string[]>;
  totalWeakSignals: number;
}

export const EM_SOLVER_TO_SYLLABUS: Record<string, string> = {
  skin_depth_calc: 'em-good-conductors-skin',
  plasma_ferrite_calc: 'em-plasma-frequency',
  fresnel_brewster_calc: 'em-brewster-angle',
};

export const EM_LAB_TO_SYLLABUS: Record<EmLabType, string> = {
  [EmLabType.MAXWELL_POTENTIALS]: 'em-potentials-lorenz',
  [EmLabType.CONDUCTOR_SKIN_DEPTH]: 'em-good-conductors-skin',
  [EmLabType.PLASMA_FERRITE]: 'em-ferrite-tensor',
  [EmLabType.FRESNEL_POLARIZATION]: 'em-fresnel-equations',
};

function matchTopicToSyllabusId(topicLabel: string, mod: EmModule): string | undefined {
  const lower = topicLabel.toLowerCase();
  if (lower.includes('charge') || lower.includes('displacement')) return 'em-charge-conservation';
  if (lower.includes('lorenz') || lower.includes('retarded') || lower.includes('potential')) return 'em-potentials-lorenz';
  if (lower.includes('wave equation') || lower.includes('non-homog')) return 'em-nonhomog-wave';
  if (lower.includes('free space')) return 'em-free-space-waves';
  if (lower.includes('non-conductor') || lower.includes('dielectric')) return 'em-hilm-nonconductors';
  if (lower.includes('skin') || lower.includes('good conductor')) return 'em-good-conductors-skin';
  if (lower.includes('conduct')) return 'em-conducting-media';
  if (lower.includes('plasma') || lower.includes('ion')) return 'em-plasma-frequency';
  if (lower.includes('ferrite') || lower.includes('tensor') || lower.includes('faraday')) return 'em-ferrite-tensor';
  if (lower.includes('snell') || lower.includes('critical')) return 'em-snell-refraction';
  if (lower.includes('brewster')) return 'em-brewster-angle';
  if (lower.includes('fresnel') || lower.includes('reflect')) return 'em-fresnel-equations';
  if (lower.includes('polariz')) return 'em-wave-polarization';
  return EM_SYLLABUS_TOPICS.find((t) => t.module === mod)?.id;
}

export function computeEmWeakTopics(progress: EmProgressState): EmWeakTopicsResult {
  const resolvedQuizIds = new Set(progress.resolvedWeakQuizIds || []);
  const quizMap = new Map<string, EmWeakQuizSummary>();

  const attempts = [...(progress.quizAttempts || [])].sort(
    (a, b) => a.timestamp - b.timestamp
  );

  for (const att of attempts) {
    for (const m of att.missedTopics || []) {
      if (resolvedQuizIds.has(m.questionId)) continue;
      const existing = quizMap.get(m.questionId);
      if (existing) {
        existing.missCount += 1;
        existing.lastMissedAt = Math.max(existing.lastMissedAt, att.timestamp);
      } else {
        quizMap.set(m.questionId, {
          questionId: m.questionId,
          topic: m.topic,
          module: m.module,
          syllabusId: matchTopicToSyllabusId(m.topic, m.module),
          missCount: 1,
          lastMissedAt: att.timestamp,
        });
      }
    }
    for (const qid of att.correctQuestionIds || []) {
      quizMap.delete(qid);
    }
  }

  const weakQuizTopics = Array.from(quizMap.values()).sort(
    (a, b) => b.missCount - a.missCount || b.lastMissedAt - a.lastMissedAt
  );

  const weakSolverItems = [...(progress.failedSolverAttempts || [])].sort(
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

  for (const wq of weakQuizTopics) {
    pushReason(wq.syllabusId, `Missed ${wq.missCount}x in quiz: ${wq.topic}`);
  }

  for (const ws of weakSolverItems) {
    const sid = ws.recommendedCalc
      ? EM_SOLVER_TO_SYLLABUS[ws.recommendedCalc]
      : ws.recommendedLab
        ? EM_LAB_TO_SYLLABUS[ws.recommendedLab]
        : EM_SYLLABUS_TOPICS.find((t) => t.module === ws.module)?.id;
    pushReason(sid, `${ws.source} flagged (${ws.failCount}x): ${ws.title}`);
  }

  return {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
    totalWeakSignals: weakQuizTopics.length + weakSolverItems.length,
  };
}
