import React from 'react';
import { ArrowRight, Compass, GitBranch, Network } from 'lucide-react';
import { COURSE_CATALOG_MAP } from '../../data/courseCatalog';
import {
  COURSE_RELATIONS,
  KNOWLEDGE_NODE_MAP,
} from '../../data/knowledgeGraphData';
import { CourseId } from '../../types/ece433';

interface CourseRelationBannerProps {
  course: CourseId;
  prereqCompletedCount: number;
  prereqTotalCount: number;
  isPrereqActive: boolean;
  onTogglePrereqTab: () => void;
  onOpenKnowledgeGraph: () => void;
  onInspectTopic: (topicId: string) => void;
  onSwitchCourse: (course: CourseId) => void;
}

export const CourseRelationBanner: React.FC<CourseRelationBannerProps> = ({
  course,
  prereqCompletedCount,
  prereqTotalCount,
  isPrereqActive,
  onTogglePrereqTab,
  onOpenKnowledgeGraph,
  onInspectTopic,
  onSwitchCourse,
}) => {
  const meta = COURSE_RELATIONS[course];
  const hasConnections =
    meta.upstream.length > 0 || meta.downstream.length > 0 || meta.sibling.length > 0;

  return (
    <section
      aria-label="Course Prerequisites and Related Courses"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <GitBranch className={`h-4 w-4 shrink-0 ${meta.accentBadgeClass}`} />
          <span className="font-bold text-slate-950 dark:text-slate-50">
            {meta.code} Curriculum Connections
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            {COURSE_CATALOG_MAP[course].yearLabel} · {meta.track} Track
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onTogglePrereqTab}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isPrereqActive
                ? 'border-slate-900 dark:border-sky-500 bg-slate-900 dark:bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              Prerequisites ({prereqCompletedCount}/{prereqTotalCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenKnowledgeGraph}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${meta.accentButtonClass}`}
          >
            <Network className="h-3.5 w-3.5" />
            <span>Knowledge Graph</span>
          </button>
        </div>
      </div>

      {hasConnections && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
          {meta.upstream.map((bridge) => {
            const target = COURSE_RELATIONS[bridge.course];
            return (
              <div
                key={`up-${bridge.course}`}
                className="rounded-lg border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-amber-950 dark:text-amber-100">
                    {bridge.badgeLabel} — {target.shortName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchCourse(bridge.course)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-200 hover:text-amber-950 dark:hover:text-amber-100 underline decoration-dotted underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Open {target.code}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{bridge.bridgeSummary}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Key links:</span>
                  {bridge.bridgeTopicIds.map((tid) => {
                    const node = KNOWLEDGE_NODE_MAP[tid];
                    if (!node) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onInspectTopic(tid)}
                        className="cursor-pointer text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-4 text-left"
                      >
                        {node.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {meta.downstream.map((bridge) => {
            const target = COURSE_RELATIONS[bridge.course];
            return (
              <div
                key={`down-${bridge.course}`}
                className="rounded-lg border border-teal-200/80 dark:border-teal-800/70 bg-teal-50/40 dark:bg-teal-950/30 p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-teal-950 dark:text-teal-100">
                    {bridge.badgeLabel} — {target.shortName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchCourse(bridge.course)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-teal-800 dark:text-teal-300 hover:text-teal-950 dark:hover:text-teal-100 underline decoration-dotted underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Open {target.code}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{bridge.bridgeSummary}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Leads into:</span>
                  {bridge.bridgeTopicIds.map((tid) => {
                    const node = KNOWLEDGE_NODE_MAP[tid];
                    if (!node) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onInspectTopic(tid)}
                        className="cursor-pointer text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-4 text-left"
                      >
                        {node.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {meta.sibling.map((bridge) => {
            const target = COURSE_RELATIONS[bridge.course];
            return (
              <div
                key={`sib-${bridge.course}`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {bridge.badgeLabel} — {target.shortName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchCourse(bridge.course)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white underline decoration-dotted underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Open {target.code}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{bridge.bridgeSummary}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Related topics:</span>
                  {bridge.bridgeTopicIds.map((tid) => {
                    const node = KNOWLEDGE_NODE_MAP[tid];
                    if (!node) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onInspectTopic(tid)}
                        className="cursor-pointer text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-4 text-left"
                      >
                        {node.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
