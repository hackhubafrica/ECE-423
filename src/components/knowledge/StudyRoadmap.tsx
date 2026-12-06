import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  PlayCircle,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { CourseId } from '../../types/ece433';
import { buildStudyRoadmap } from '../../utils/studyRoadmap';

export interface StudyRoadmapProps {
  course: CourseId;
  checkedPrereqs: string[];
  completedTopics: string[];
  quizAttemptsCount: number;
  latestQuizScorePct: number | null;
  weakSyllabusIds?: string[];
  weakCount?: number;
  onTogglePrereq: (id: string) => void;
  onOpenPrerequisites: () => void;
  onOpenLab: (labId: string) => void;
  onStartQuiz: () => void;
  onInspectTopic: (topicId: string) => void;
}

export const StudyRoadmap: React.FC<StudyRoadmapProps> = ({
  course,
  checkedPrereqs,
  completedTopics,
  quizAttemptsCount,
  latestQuizScorePct,
  weakSyllabusIds = [],
  weakCount = 0,
  onTogglePrereq,
  onOpenPrerequisites,
  onOpenLab,
  onStartQuiz,
  onInspectTopic,
}) => {
  const summary = useMemo(
    () =>
      buildStudyRoadmap({
        course,
        checkedPrereqs,
        completedTopics,
        quizAttemptsCount,
        latestQuizScorePct,
        weakSyllabusIds,
        weakCount,
      }),
    [
      course,
      checkedPrereqs,
      completedTopics,
      quizAttemptsCount,
      latestQuizScorePct,
      weakSyllabusIds,
      weakCount,
    ]
  );

  const { recommendation } = summary;
  const completedSet = useMemo(() => new Set(completedTopics), [completedTopics]);

  return (
    <section
      aria-label={`${summary.courseCode} Study Roadmap`}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
    >
      {/* Header & Unified Readiness Telemetry */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className={`inline-flex items-center gap-1.5 ${summary.accentBadgeClass}`}>
              <Compass className="h-4 w-4 shrink-0" />
              <span>{summary.courseCode} Study Roadmap</span>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600 dark:text-slate-400 tabular-nums">
              {summary.prereqReadyCount}/{summary.prereqTotalCount} prerequisite stages
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600 dark:text-slate-400 tabular-nums">
              {summary.topicMasteredCount}/{summary.topicTotalCount} topics mastered
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600 dark:text-slate-400 tabular-nums">
              {summary.unlockedTopicCount} unlocked
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-slate-50">
            Prerequisite Progression &amp; Next Best Practice Step
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="min-w-[170px] space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Overall Roadmap
              </span>
              <span className="font-mono font-bold tabular-nums text-slate-950 dark:text-slate-50">
                {summary.overallPathPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${summary.overallPathPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPrerequisites}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
          >
            <span>Detailed Prerequisites</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: Prerequisite Stage Rail + Dynamic Next-Step Recommendation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Stage-by-Stage Prerequisite & Topic Mastery Tracker */}
        <div className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Prerequisite Stages ({summary.prereqPct}% Verified)
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Click any stage check to confirm readiness
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {summary.stages.map((item) => {
              const { stage, isReady, linkedCourseTopics, masteredLinkedCount, stageProgressPct } =
                item;

              return (
                <div
                  key={stage.id}
                  className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                    isReady
                      ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/45'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          isReady
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : summary.accentBadgeClass
                        }`}
                      >
                        {stage.stageNumber} · {stage.priorCourses}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTogglePrereq(stage.id)}
                        aria-label={
                          isReady
                            ? `Unmark ${stage.title} prerequisite`
                            : `Mark ${stage.title} prerequisite ready`
                        }
                        className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap shrink-0"
                      >
                        {isReady ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                        )}
                        <span>{isReady ? 'Ready' : 'Verify'}</span>
                      </button>
                    </div>

                    <div className="text-xs font-bold text-slate-950 dark:text-slate-50 leading-snug">
                      {stage.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      Unlocks: {stage.unlocksLabel}
                    </div>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        {linkedCourseTopics.length > 0
                          ? `Linked topics: ${masteredLinkedCount}/${linkedCourseTopics.length}`
                          : 'Foundation stage'}
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {stageProgressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isReady && masteredLinkedCount === linkedCourseTopics.length
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-sky-600 dark:bg-sky-500'
                        }`}
                        style={{ width: `${stageProgressPct}%` }}
                      />
                    </div>

                    {linkedCourseTopics.length > 0 && (
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px]">
                        {linkedCourseTopics.slice(0, 2).map((node) => {
                          const mastered = completedSet.has(node.id);
                          return (
                            <button
                              key={node.id}
                              type="button"
                              onClick={() => onInspectTopic(node.id)}
                              className={`cursor-pointer text-left underline decoration-dotted underline-offset-2 ${
                                mastered
                                  ? 'font-medium text-emerald-700 dark:text-emerald-300'
                                  : 'font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200'
                              }`}
                            >
                              {mastered ? '✓ ' : ''}
                              {node.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Best Lab or Quiz Recommendation Card */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={`inline-flex items-center gap-1.5 font-bold ${summary.accentBadgeClass}`}>
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>Recommended {recommendation.categoryLabel}</span>
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                {summary.latestQuizScorePct !== null
                  ? `Last Quiz: ${summary.latestQuizScorePct}%`
                  : 'No Quiz Yet'}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shrink-0">
                  {recommendation.kind === 'lab' ? (
                    <Sliders className={`h-4 w-4 ${summary.accentBadgeClass}`} />
                  ) : (
                    <PlayCircle className={`h-4 w-4 ${summary.accentBadgeClass}`} />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-slate-50 leading-snug">
                    {recommendation.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {recommendation.reason}
                  </p>
                </div>
              </div>
            </div>

            {recommendation.focusTopics.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Target Topics for This Step
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                  {recommendation.focusTopics.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onInspectTopic(node.id)}
                      className="cursor-pointer font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-sky-200 underline decoration-dotted underline-offset-4 text-left"
                    >
                      {node.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => {
                if (recommendation.kind === 'lab' && recommendation.labId) {
                  onOpenLab(recommendation.labId);
                } else {
                  onStartQuiz();
                }
              }}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${summary.accentButtonClass}`}
            >
              {recommendation.kind === 'lab' ? (
                <Sliders className="h-3.5 w-3.5" />
              ) : (
                <PlayCircle className="h-3.5 w-3.5" />
              )}
              <span>{recommendation.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  recommendation.secondaryAction.kind === 'lab' &&
                  recommendation.secondaryAction.labId
                ) {
                  onOpenLab(recommendation.secondaryAction.labId);
                } else {
                  onStartQuiz();
                }
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {recommendation.secondaryAction.kind === 'quiz' ? (
                <PlayCircle className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
              ) : (
                <Sliders className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
              )}
              <span>{recommendation.secondaryAction.label}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
