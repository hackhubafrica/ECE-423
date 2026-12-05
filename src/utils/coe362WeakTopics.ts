import {
  DsaFailedAttempt,
  DsaLabType,
  DsaModule,
  DsaProgressState,
} from '../types/coe362';
import { DSA_SYLLABUS_TOPICS } from '../data/coe362SyllabusData';

export interface DsaWeakQuizSummary {
  questionId: string;
  topic: string;
  module: DsaModule;
  syllabusId?: string;
  missCount: number;
  lastMissedAt: number;
}

export interface DsaWeakTopicsResult {
  weakQuizTopics: DsaWeakQuizSummary[];
  weakSolverItems: DsaFailedAttempt[];
  weakSyllabusIds: Set<string>;
  weakReasonsBySyllabusId: Record<string, string[]>;
  totalWeakSignals: number;
}

export const DSA_SOLVER_TO_SYLLABUS: Record<string, string> = {
  complexity_analyzer: 'dsa-asymptotic',
  hash_load_calc: 'dsa-searching',
  heap_frag_calc: 'dsa-memory-alloc',
  file_io_calc: 'dsa-indexed-files',
};

export const DSA_LAB_TO_SYLLABUS: Record<DsaLabType, string> = {
  [DsaLabType.LINKED_LIST_MULTI]: 'dsa-multi-linked',
  [DsaLabType.GRAPH_TRAVERSAL]: 'dsa-graph-traversal',
  [DsaLabType.SORT_SEARCH]: 'dsa-sorting',
  [DsaLabType.MEMORY_ALLOCATOR]: 'dsa-memory-alloc',
  [DsaLabType.FILE_HANDLING]: 'dsa-indexed-files',
};

function matchTopicToSyllabusId(topicLabel: string, mod: DsaModule): string | undefined {
  const lower = topicLabel.toLowerCase();
  if (lower.includes('multi-link') || lower.includes('sparse')) return 'dsa-multi-linked';
  if (lower.includes('linked list') || lower.includes('doubly')) return 'dsa-linear-linked';
  if (lower.includes('sequential')) return 'dsa-seq-files';
  if (lower.includes('direct') || lower.includes('bucket')) return 'dsa-direct-files';
  if (lower.includes('index') || lower.includes('isam') || lower.includes('b+')) return 'dsa-indexed-files';
  if (lower.includes('database') || lower.includes('blocking')) return 'dsa-db-manipulation';
  if (lower.includes('fit') || lower.includes('fragment') || lower.includes('coalesc')) return 'dsa-memory-alloc';
  if (lower.includes('garbage') || lower.includes('dangling') || lower.includes('raii')) return 'dsa-gc-safety';
  if (lower.includes('dijkstra') || lower.includes('bfs') || lower.includes('dfs')) return 'dsa-graph-traversal';
  if (lower.includes('adjacency')) return 'dsa-graph-repr';
  if (lower.includes('sort')) return 'dsa-sorting';
  if (lower.includes('binary') || lower.includes('hash')) return 'dsa-searching';
  if (lower.includes('adt') || lower.includes('java') || lower.includes('c++')) return 'dsa-adt-abstraction';
  if (lower.includes('big-o') || lower.includes('recurrence')) return 'dsa-asymptotic';
  return DSA_SYLLABUS_TOPICS.find((t) => t.module === mod)?.id;
}

export function computeDsaWeakTopics(progress: DsaProgressState): DsaWeakTopicsResult {
  const resolvedQuizIds = new Set(progress.resolvedWeakQuizIds || []);
  const quizMap = new Map<string, DsaWeakQuizSummary>();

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
    pushReason(
      wq.syllabusId,
      `Missed ${wq.missCount}x in quiz: ${wq.topic}`
    );
  }

  for (const ws of weakSolverItems) {
    const sid = ws.recommendedCalc
      ? DSA_SOLVER_TO_SYLLABUS[ws.recommendedCalc]
      : ws.recommendedLab
        ? DSA_LAB_TO_SYLLABUS[ws.recommendedLab]
        : DSA_SYLLABUS_TOPICS.find((t) => t.module === ws.module)?.id;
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
