import { MATH2_SYLLABUS_TOPICS } from '../data/tec103SyllabusData';
import {
  Math2FailedAttempt,
  Math2Module,
  Math2ProgressState,
} from '../types/tec103';

export const MATH2_SOLVER_TO_SYLLABUS: Record<string, string> = {
  complex_demoivre: 'math103-demoivre-roots',
  polar_volume_calc: 'math103-polar-sectors',
  ode_first_order: 'math103-ode-separable-linear',
  ode_second_order: 'math103-ode-const-coeff',
  series_convergence: 'math103-convergence-tests',
  leibnitz_lhopital: 'math103-leibnitz-lhopital',
};

const TOPIC_KEYWORDS: { test: RegExp; syllabusId: string }[] = [
  { test: /quadratic|argand/i, syllabusId: 'math103-complex-quadratics' },
  { test: /moivre|root/i, syllabusId: 'math103-demoivre-roots' },
  { test: /euler.*formula|circular|log/i, syllabusId: 'math103-euler-exp-log' },
  { test: /volume|revolution|planar/i, syllabusId: 'math103-integration-area-vol' },
  { test: /polar|sector/i, syllabusId: 'math103-polar-sectors' },
  { test: /1st-order|integrating|separable/i, syllabusId: 'math103-ode-separable-linear' },
  { test: /particular|resonant/i, syllabusId: 'math103-ode-particular-integral' },
  { test: /cauchy|alar/i, syllabusId: 'math103-ode-euler-cauchy' },
  { test: /const|ode/i, syllabusId: 'math103-ode-const-coeff' },
  { test: /convergence|ratio/i, syllabusId: 'math103-convergence-tests' },
  { test: /taylor|maclaurin|power/i, syllabusId: 'math103-taylor-maclaurin-power' },
  { test: /leibnitz|hopital|limit/i, syllabusId: 'math103-leibnitz-lhopital' },
];

function matchTopicToSyllabus(topicName: string, mod: Math2Module): string {
  for (const rule of TOPIC_KEYWORDS) {
    if (rule.test.test(topicName)) return rule.syllabusId;
  }
  return (
    MATH2_SYLLABUS_TOPICS.find((t) => t.module === mod)?.id ??
    MATH2_SYLLABUS_TOPICS[0].id
  );
}

export interface Math2WeakQuizTopic {
  questionId: string;
  topic: string;
  module: Math2Module;
  missCount: number;
  syllabusTopicId: string;
}

export function computeMath2WeakTopics(progress: Math2ProgressState): {
  weakQuizTopics: Math2WeakQuizTopic[];
  weakSolverItems: Math2FailedAttempt[];
  weakSyllabusIds: Set<string>;
  weakReasonsBySyllabusId: Record<string, string[]>;
} {
  const resolved = new Set(progress.resolvedWeakQuizIds);
  const missMap = new Map<string, Math2WeakQuizTopic>();

  for (const att of progress.quizAttempts) {
    for (const m of att.missedTopics ?? []) {
      if (resolved.has(m.questionId)) continue;
      const existing = missMap.get(m.questionId);
      if (existing) {
        existing.missCount += 1;
      } else {
        missMap.set(m.questionId, {
          questionId: m.questionId,
          topic: m.topic,
          module: m.module,
          missCount: 1,
          syllabusTopicId: matchTopicToSyllabus(m.topic, m.module),
        });
      }
    }
  }

  const weakQuizTopics = Array.from(missMap.values()).sort(
    (a, b) => b.missCount - a.missCount
  );
  const weakSolverItems = [...progress.failedSolverAttempts].sort(
    (a, b) => b.lastFailedAt - a.lastFailedAt
  );

  const weakSyllabusIds = new Set<string>();
  const weakReasonsBySyllabusId: Record<string, string[]> = {};

  for (const q of weakQuizTopics) {
    weakSyllabusIds.add(q.syllabusTopicId);
    if (!weakReasonsBySyllabusId[q.syllabusTopicId]) {
      weakReasonsBySyllabusId[q.syllabusTopicId] = [];
    }
    weakReasonsBySyllabusId[q.syllabusTopicId].push(
      `Quiz miss (${q.missCount}x): ${q.topic}`
    );
  }

  for (const s of weakSolverItems) {
    const sid = s.recommendedCalc
      ? MATH2_SOLVER_TO_SYLLABUS[s.recommendedCalc] ??
        matchTopicToSyllabus(s.title, s.module)
      : matchTopicToSyllabus(s.title, s.module);
    weakSyllabusIds.add(sid);
    if (!weakReasonsBySyllabusId[sid]) weakReasonsBySyllabusId[sid] = [];
    weakReasonsBySyllabusId[sid].push(`${s.title}: ${s.lastReason}`);
  }

  return {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  };
}
