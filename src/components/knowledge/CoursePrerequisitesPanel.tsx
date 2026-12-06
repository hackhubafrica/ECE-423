import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Sliders,
} from 'lucide-react';
import {
  COURSE_PREREQUISITES,
  COURSE_RELATIONS,
  KNOWLEDGE_NODE_MAP,
} from '../../data/knowledgeGraphData';
import { CourseId } from '../../types/ece433';

interface CoursePrerequisitesPanelProps {
  course: CourseId;
  checkedIds: string[];
  onTogglePrereq: (id: string) => void;
  onInspectTopic: (topicId: string) => void;
  onOpenLab?: (labId: string) => void;
  onOpenTheory?: () => void;
}

export const CoursePrerequisitesPanel: React.FC<CoursePrerequisitesPanelProps> = ({
  course,
  checkedIds,
  onTogglePrereq,
  onInspectTopic,
  onOpenLab,
  onOpenTheory,
}) => {
  const stages = COURSE_PREREQUISITES[course];
  const meta = COURSE_RELATIONS[course];
  const readySet = new Set(checkedIds);

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className={`flex items-center gap-2 text-xs font-semibold ${meta.accentBadgeClass}`}>
              <Compass className="h-4 w-4" />
              <span>
                {meta.code} · {stages.length}-Stage Mathematical &amp; Engineering Foundation
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-950 dark:text-slate-50">
              Prerequisite Knowledge Required for {meta.title}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Check off each prerequisite foundation as you confirm fluency. Click any linked
              concept below to open its formula preview and jump across related courses.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 text-right shrink-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Foundation Readiness</div>
            <div className="font-mono text-lg font-bold tabular-nums text-slate-950 dark:text-slate-50">
              {checkedIds.length} / {stages.length} Stages
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {stages.map((stage) => {
            const ready = readySet.has(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onTogglePrereq(stage.id)}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                  ready
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100/70 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-bold">
                  <span className={ready ? 'text-emerald-700 dark:text-emerald-300' : meta.accentBadgeClass}>
                    {stage.stageNumber}
                  </span>
                  {ready ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {stages.map((item) => {
          const ready = readySet.has(item.id);
          return (
            <article
              key={item.id}
              className={`rounded-xl border p-6 transition-colors ${
                ready ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/20 dark:bg-emerald-950/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-xs font-bold ${meta.accentBadgeClass}`}>
                      {item.stageNumber} · {item.priorCourses}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTogglePrereq(item.id)}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                        ready
                          ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {ready ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                      )}
                      <span>{ready ? 'Prerequisite Ready' : 'Mark Ready'}</span>
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-950 dark:text-slate-50">{item.title}</h3>
                    <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Unlocks in {meta.code}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {item.unlocksLabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    {item.recommendedLab && onOpenLab && (
                      <button
                        type="button"
                        onClick={() => onOpenLab(item.recommendedLab!)}
                        className={`cursor-pointer inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${meta.accentBadgeClass}`}
                      >
                        <Sliders className="h-3.5 w-3.5" />
                        <span>Open Unlocked Lab</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onOpenTheory && (
                      <button
                        type="button"
                        onClick={onOpenTheory}
                        className="cursor-pointer inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Theory Reference</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Required Prior Skills</div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {item.coreSkills.map((skill, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Essential Identities &amp; Rules
                      </div>
                      <div className="space-y-1.5">
                        {item.essentialIdentities.map((idText, idx) => (
                          <div
                            key={idx}
                            className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                          >
                            {idText}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {item.linkedTopicIds && item.linkedTopicIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Hyperlinked Topics:</span>
                      {item.linkedTopicIds.map((tid) => {
                        const node = KNOWLEDGE_NODE_MAP[tid];
                        if (!node) return null;
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => onInspectTopic(tid)}
                            className="cursor-pointer font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-4 text-left"
                          >
                            {node.title}
                            {node.course !== course ? ` (${node.courseCode})` : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="rounded-lg border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-200">
                    <span className="font-bold text-amber-950 dark:text-amber-100">Why Needed Here: </span>
                    {item.whyRequired}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
