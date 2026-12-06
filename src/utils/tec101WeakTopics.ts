import { MATH_SYLLABUS_TOPICS } from '../data/tec101SyllabusData';
import {
  MathFailedAttempt,
  MathLabType,
  MathModule,
  MathProgressState,
} from '../types/tec101';

export interface MathWeakQuizSummary {
  questionId: string;
  topic: string;
  module: MathModule;
  syllabusId?: string;
  missCount: number;
  lastMissedAt: number;
}

export interface MathWeakTopicsResult {
  weakQuizTopics: MathWeakQuizSummary[];
  weakSolverItems: MathFailedAttempt[];
  weakSyllabusIds: Set<string>;
  weakReasonsBySyllabusId: Record<string, string[]>;
  totalWeakSignals: number;
}

export const MATH_SOLVER_TO_SYLLABUS: Record<string, string> = {
  partial_fractions: 'math101-partial-fractions',
  poly_remainder: 'math101-remainder-factor',
  trig_hyperbolic_calc: 'math101-hyperbolic-exp-log',
  vector_products_calc: 'math101-dot-cross-mechanics',
  matrix_3x3_calc: 'math101-cramer-gauss',
  eigen_2x2_calc: 'math101-eigenvalues-vectors',
};

export const MATH_LAB_TO_SYLLABUS: Record<MathLabType, string> = {
  [MathLabType.SET_POLYNOMIAL]: 'math101-sets-ops',
  [MathLabType.TRIG_HYPERBOLIC]: 'math101-hyperbolic-exp-log',
  [MathLabType.VECTOR_MECHANICS]: 'math101-dot-cross-mechanics',
  [MathLabType.MATRIX_EIGEN_LU]: 'math101-lu-homogeneous',
};

function matchTopicToSyllabusId(topicLabel: string, mod: MathModule): string | undefined {
  const lower = topicLabel.toLowerCase();
  if (lower.includes('set') || lower.includes('morgan')) return 'math101-sets-ops';
  if (lower.includes('indices')) return 'math101-rational-indices';
  if (lower.includes('partial')) return 'math101-partial-fractions';
  if (lower.includes('remainder') || lower.includes('factor')) return 'math101-remainder-factor';
  if (lower.includes('composite') || lower.includes('parity') || lower.includes('step') || lower.includes('even')) {
    return 'math101-functions-mappings';
  }
  if (lower.includes('hyperbolic') || lower.includes('log')) return 'math101-hyperbolic-exp-log';
  if (lower.includes('trig')) return 'math101-trig-identities';
  if (lower.includes('ratio')) return 'math101-vector-spaces-ratio';
  if (lower.includes('dot') || lower.includes('cross') || lower.includes('unit') || lower.includes('mechanics')) {
    return 'math101-dot-cross-mechanics';
  }
  if (lower.includes('eigen')) return 'math101-eigenvalues-vectors';
  if (lower.includes('lu') || lower.includes('homogeneous')) return 'math101-lu-homogeneous';
  if (lower.includes('cramer') || lower.includes('gauss')) return 'math101-cramer-gauss';
  if (lower.includes('rank') || lower.includes('det') || lower.includes('inverse')) {
    return 'math101-matrix-det-rank-inv';
  }
  return MATH_SYLLABUS_TOPICS.find((t) => t.module === mod)?.id;
}

export function computeMathWeakTopics(progress: MathProgressState): MathWeakTopicsResult {
  const resolvedQuizIds = new Set(progress.resolvedWeakQuizIds || []);
  const quizMap = new Map<string, MathWeakQuizSummary>();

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
      ? MATH_SOLVER_TO_SYLLABUS[ws.recommendedCalc]
      : ws.recommendedLab
        ? MATH_LAB_TO_SYLLABUS[ws.recommendedLab]
        : MATH_SYLLABUS_TOPICS.find((t) => t.module === ws.module)?.id;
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
