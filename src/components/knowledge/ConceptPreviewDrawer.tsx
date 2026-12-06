import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  Network,
  Sliders,
  X,
} from 'lucide-react';
import {
  BACKLINKS_BY_ID,
  COURSE_RELATIONS,
  KNOWLEDGE_NODE_MAP,
} from '../../data/knowledgeGraphData';
import { CourseId } from '../../types/ece433';

interface ConceptPreviewDrawerProps {
  history: string[];
  onClose: () => void;
  onNavigateForward: (topicId: string) => void;
  onJumpToHistoryIndex: (index: number) => void;
  onJumpToCourseTopic: (course: CourseId, topicId: string) => void;
  onOpenLab: (course: CourseId, labId: string) => void;
  onOpenCalculator: (course: CourseId, calcId: string) => void;
  onOpenKnowledgeGraph: (focusCourse?: CourseId, focusTopicId?: string) => void;
  isTopicMastered: (course: CourseId, topicId: string) => boolean;
}

export const ConceptPreviewDrawer: React.FC<ConceptPreviewDrawerProps> = ({
  history,
  onClose,
  onNavigateForward,
  onJumpToHistoryIndex,
  onJumpToCourseTopic,
  onOpenLab,
  onOpenCalculator,
  onOpenKnowledgeGraph,
  isTopicMastered,
}) => {
  const currentId = history[history.length - 1];
  const node = currentId ? KNOWLEDGE_NODE_MAP[currentId] : undefined;

  useEffect(() => {
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onClose]);

  if (!node) return null;

  const isCourseNode = node.course !== 'foundation';
  const courseId = isCourseNode ? (node.course as CourseId) : undefined;
  const courseMeta = courseId ? COURSE_RELATIONS[courseId] : undefined;
  const mastered = courseId ? isTopicMastered(courseId, node.id) : false;

  const requiresNodes = node.requiresIds
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);
  const seeAlsoNodes = node.seeAlsoIds
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);
  const backlinkNodes = (BACKLINKS_BY_ID[node.id] || [])
    .filter(
      (id) =>
        id !== node.id &&
        !node.requiresIds.includes(id) &&
        !node.seeAlsoIds.includes(id)
    )
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Concept Preview: ${node.title}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/30 transition-opacity"
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
        {/* Top bar + Multi-hop Breadcrumb Trail */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 px-5 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {history.length > 1 && (
                <button
                  type="button"
                  onClick={() => onJumpToHistoryIndex(history.length - 2)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Quick Concept Reference
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenKnowledgeGraph(courseId, node.id)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Network className="h-3.5 w-3.5" />
                <span>View in Graph</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview drawer"
                className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {history.length > 0 && (
            <nav
              aria-label="Multi-hop topic breadcrumb trail"
              className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400"
            >
              {history.map((hopId, idx) => {
                const hopNode = KNOWLEDGE_NODE_MAP[hopId];
                if (!hopNode) return null;
                const isLast = idx === history.length - 1;
                return (
                  <React.Fragment key={`${hopId}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight className="h-3 w-3 text-slate-400 dark:text-slate-500 shrink-0" />
                    )}
                    <button
                      type="button"
                      onClick={() => onJumpToHistoryIndex(idx)}
                      disabled={isLast}
                      className={
                        isLast
                          ? 'font-bold text-slate-900 dark:text-slate-100 truncate max-w-[180px]'
                          : 'cursor-pointer font-medium text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-2 truncate max-w-[150px]'
                      }
                      title={`${hopNode.courseCode}: ${hopNode.title}`}
                    >
                      {hopNode.courseCode}: {hopNode.title}
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-bold ${
                    courseMeta ? courseMeta.accentBadgeClass : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {node.courseCode}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-400">{node.moduleLabel}</span>
              </div>

              {courseId && (
                <div className="inline-flex items-center gap-1 text-xs font-semibold">
                  {mastered ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-300">Mastered</span>
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                      <span className="text-slate-500 dark:text-slate-400">In Progress</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50 text-balance">
              {node.title}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{node.summary}</p>
          </div>

          {node.keyFormula && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Canonical Formula &amp; Principle
              </div>
              <div className="font-mono text-xs font-bold text-slate-950 dark:text-slate-50 tabular-nums">
                {node.keyFormula}
              </div>
            </div>
          )}

          {/* Prerequisite Chain (Upstream) */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
              <Compass className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
              <span>Prerequisites (Requires)</span>
            </div>
            {requiresNodes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Root concept — no prior module prerequisite required before starting here.
              </p>
            ) : (
              <div className="space-y-2">
                {requiresNodes.map((req) => (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => onNavigateForward(req.id)}
                    className="cursor-pointer w-full rounded-lg border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3 text-left transition-colors hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                        {req.courseCode} · {req.moduleLabel}
                      </div>
                      <div className="text-xs font-bold text-slate-950 dark:text-slate-50 underline decoration-dotted underline-offset-4">
                        {req.title}
                      </div>
                      {req.keyFormula && (
                        <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                          {req.keyFormula}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-800 dark:text-amber-300 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* See Also (Related & Downstream) */}
          {seeAlsoNodes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                <BookOpen className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300" />
                <span>See Also &amp; Next Topics</span>
              </div>
              <div className="space-y-2">
                {seeAlsoNodes.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onNavigateForward(rel.id)}
                    className="cursor-pointer w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                        {rel.courseCode} · {rel.moduleLabel}
                      </div>
                      <div className="text-xs font-bold text-slate-950 dark:text-slate-50 underline decoration-dotted underline-offset-4">
                        {rel.title}
                      </div>
                      {rel.keyFormula && (
                        <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {rel.keyFormula}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Computed Backlinks ("What links here") */}
          {backlinkNodes.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Referenced By (What Links Here)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {backlinkNodes.map((bk) => (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() => onNavigateForward(bk.id)}
                    className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                        {bk.courseCode}:{' '}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 underline decoration-dotted underline-offset-4">
                        {bk.title}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {courseId && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {node.recommendedLab && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenLab(courseId, node.recommendedLab!);
                    onClose();
                  }}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Open Lab</span>
                </button>
              )}
              {node.recommendedCalc && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenCalculator(courseId, node.recommendedCalc!);
                    onClose();
                  }}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Open Solver</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onJumpToCourseTopic(courseId, node.id);
                onClose();
              }}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                courseMeta ? courseMeta.accentButtonClass : 'bg-slate-900 dark:bg-sky-600 text-white'
              }`}
            >
              <span>Jump to {node.courseCode} Topic</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
