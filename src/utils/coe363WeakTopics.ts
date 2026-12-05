import {
  OopFailedAttempt,
  OopLabType,
  OopModule,
  OopProgressState,
} from '../types/coe363';
import { OOP_SYLLABUS_TOPICS } from '../data/coe363SyllabusData';

export interface OopWeakQuizSummary {
  questionId: string;
  topic: string;
  module: OopModule;
  syllabusId?: string;
  missCount: number;
  lastMissedAt: number;
}

export interface OopWeakTopicsResult {
  weakQuizTopics: OopWeakQuizSummary[];
  weakSolverItems: OopFailedAttempt[];
  weakSyllabusIds: Set<string>;
  weakReasonsBySyllabusId: Record<string, string[]>;
  totalWeakSignals: number;
}

export const OOP_SOLVER_TO_SYLLABUS: Record<string, string> = {
  cohesion_coupling_calc: 'oop-modularity',
  vtable_calc: 'oop-polymorphism',
  event_queue_calc: 'oop-windows-prog',
};

export const OOP_LAB_TO_SYLLABUS: Record<OopLabType, string> = {
  [OopLabType.CLASS_ENCAPSULATION]: 'oop-encapsulation',
  [OopLabType.INHERITANCE_VTABLE]: 'oop-polymorphism',
  [OopLabType.WINDOWS_EVENT_LOOP]: 'oop-windows-prog',
  [OopLabType.SE_UML_SOLID]: 'oop-solid-patterns',
};

function matchTopicToSyllabusId(topicLabel: string, mod: OopModule): string | undefined {
  const lower = topicLabel.toLowerCase();
  if (lower.includes('abstract')) return 'oop-abstraction';
  if (lower.includes('cohesion') || lower.includes('coupling')) return 'oop-modularity';
  if (lower.includes('encap') || lower.includes('access')) return 'oop-encapsulation';
  if (lower.includes('message') || lower.includes('method')) return 'oop-messages-methods';
  if (lower.includes('pascal') || lower.includes('delphi') || lower.includes('tobject')) return 'oop-pascal-impl';
  if (lower.includes('c++') || lower.includes('raii')) return 'oop-cpp-impl';
  if (lower.includes('java')) return 'oop-java-impl';
  if (lower.includes('poly') || lower.includes('vtable') || lower.includes('virtual')) return 'oop-polymorphism';
  if (lower.includes('inherit') || lower.includes('diamond')) return 'oop-inheritance';
  if (lower.includes('window') || lower.includes('event') || lower.includes('wndproc')) return 'oop-windows-prog';
  if (lower.includes('uml')) return 'oop-uml-design';
  if (lower.includes('solid') || lower.includes('pattern')) return 'oop-solid-patterns';
  return OOP_SYLLABUS_TOPICS.find((t) => t.module === mod)?.id;
}

export function computeOopWeakTopics(progress: OopProgressState): OopWeakTopicsResult {
  const resolvedQuizIds = new Set(progress.resolvedWeakQuizIds || []);
  const quizMap = new Map<string, OopWeakQuizSummary>();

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
      ? OOP_SOLVER_TO_SYLLABUS[ws.recommendedCalc]
      : ws.recommendedLab
        ? OOP_LAB_TO_SYLLABUS[ws.recommendedLab]
        : OOP_SYLLABUS_TOPICS.find((t) => t.module === ws.module)?.id;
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
