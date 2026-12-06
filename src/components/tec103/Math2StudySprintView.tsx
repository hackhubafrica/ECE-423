import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  PlayCircle,
  Shuffle,
  Sliders,
} from 'lucide-react';
import {
  COURSE_PREREQUISITES,
  loadCoursePrereqChecks,
  saveCoursePrereqChecks,
} from '../../data/knowledgeGraphData';
import {
  MATH2_MODULE_META,
  MATH2_SYLLABUS_TOPICS,
  TEC103_COMPLEX_ROWS,
  TEC103_CONVERGENCE_ROWS,
  TEC103_ODE_CASES_ROWS,
  TEC103_PREREQUISITES,
  TEC103_STUDY_TIMELINE,
} from '../../data/tec103SyllabusData';
import { MATH2_FLASHCARDS } from '../../data/tec103TheoryData';
import { MATH2_WORKED_EXAMPLES } from '../../data/tec103PracticeData';
import { CourseId } from '../../types/ece433';
import { TopicJumpTarget } from '../../types/knowledgeGraph';
import { Math2LabType, Math2Module, Math2ProgressState } from '../../types/tec103';
import { computeMath2WeakTopics } from '../../utils/tec103WeakTopics';
import { CoursePrerequisitesPanel } from '../knowledge/CoursePrerequisitesPanel';
import { CourseRelationBanner } from '../knowledge/CourseRelationBanner';
import { StudyRoadmap } from '../knowledge/StudyRoadmap';
import { TopicCrossLinks } from '../knowledge/TopicCrossLinks';

interface Math2StudySprintViewProps {
  progress: Math2ProgressState;
  onToggleTopic: (topicId: string) => void;
  onOpenLab: (lab: Math2LabType) => void;
  onOpenCalculator: (calcId?: string) => void;
  onOpenTheory: (subTab?: 'principles' | 'prerequisites' | 'timeline' | 'essays') => void;
  onStartCatQuiz: () => void;
  onResolveQuizTopic: (questionIds: string[]) => void;
  onResolveSolverAttempt: (id: string) => void;
  onInspectTopic: (topicId: string) => void;
  onOpenKnowledgeGraph: () => void;
  onSwitchCourse: (course: CourseId) => void;
  jumpTarget?: TopicJumpTarget | null;
}

export const Math2StudySprintView: React.FC<Math2StudySprintViewProps> = ({
  progress,
  onToggleTopic,
  onOpenLab,
  onOpenCalculator,
  onOpenTheory,
  onStartCatQuiz,
  onResolveQuizTopic,
  onResolveSolverAttempt,
  onInspectTopic,
  onOpenKnowledgeGraph,
  onSwitchCourse,
  jumpTarget,
}) => {
  const [sprintMode, setSprintMode] = useState<'roadmap' | 'prerequisites' | 'flashcards'>('roadmap');
  const [selectedModule, setSelectedModule] = useState<'all' | Math2Module>('all');
  const [comparisonTab, setComparisonTab] = useState<'complex' | 'odes' | 'series'>('complex');
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>(() =>
    loadCoursePrereqChecks('tec103')
  );

  React.useEffect(() => {
    if (jumpTarget && jumpTarget.course === 'tec103') {
      setSprintMode('roadmap');
      setSelectedModule('all');
      setHighlightedTopicId(jumpTarget.topicId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`math103-topic-${jumpTarget.topicId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      const clearTimer = window.setTimeout(() => {
        setHighlightedTopicId((cur) => (cur === jumpTarget.topicId ? null : cur));
      }, 4500);
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
  }, [jumpTarget]);

  const togglePrereq = (id: string) => {
    setCheckedPrereqs((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveCoursePrereqChecks('tec103', next);
      return next;
    });
  };

  const {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  } = useMemo(() => computeMath2WeakTopics(progress), [progress]);

  const [cardPoolFilter, setCardPoolFilter] = useState<'all' | 'weak' | Math2Module>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);

  const deckCards = useMemo(() => {
    let list = MATH2_FLASHCARDS;
    if (cardPoolFilter === 'weak') {
      list = MATH2_FLASHCARDS.filter((c) => weakSyllabusIds.has(c.syllabusTopicId));
      if (list.length === 0) list = MATH2_FLASHCARDS;
    } else if (cardPoolFilter !== 'all') {
      list = MATH2_FLASHCARDS.filter((c) => c.module === cardPoolFilter);
    }
    return list;
  }, [cardPoolFilter, weakSyllabusIds]);

  const currentCard = deckCards[cardIndex % Math.max(1, deckCards.length)];
  const completedTopicSet = new Set(progress.completedTopics);
  const filteredTopics =
    selectedModule === 'all'
      ? MATH2_SYLLABUS_TOPICS
      : MATH2_SYLLABUS_TOPICS.filter((t) => t.module === selectedModule);

  const latestAttempt = progress.quizAttempts[0];
  const latestQuizPct = latestAttempt
    ? Math.round((latestAttempt.score / latestAttempt.total) * 100)
    : null;

  return (
    <div className="space-y-8">
      {/* Header & KPIs */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-orange-700 dark:text-orange-300">
              1st Year · TEC 103 Basic Engineering Mathematics II (3 Units)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50 text-balance">
              Complex Numbers, Polar Integration, Differential Equations &amp; Series
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Master De Moivre&apos;s theorem, Euler&apos;s formula &amp; complex logs, planar areas/volumes
              &amp; polar sectors, separable/constant-coeff/Euler–Cauchy ODEs, infinite series
              convergence, Taylor/Maclaurin expansions, Leibnitz&apos;s rule, and L&apos;Hôpital&apos;s limits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
              <button
                type="button"
                onClick={() => setSprintMode('roadmap')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  sprintMode === 'roadmap'
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Syllabus Roadmap
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('prerequisites')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  sprintMode === 'prerequisites'
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Prerequisites ({checkedPrereqs.length}/{COURSE_PREREQUISITES.tec103.length})
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('flashcards')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  sprintMode === 'flashcards'
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Formula Flashcards ({MATH2_FLASHCARDS.length})
              </button>
            </div>
            <button
              type="button"
              onClick={onStartCatQuiz}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-orange-700 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-800 whitespace-nowrap shrink-0"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Start 8-Q CAT Sprint</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Syllabus Topics</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {progress.completedTopics.length} / {MATH2_SYLLABUS_TOPICS.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Worked Problems</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {progress.masteredExamples.length} / {MATH2_WORKED_EXAMPLES.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Latest Quiz Score</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {latestQuizPct !== null ? `${latestQuizPct}%` : 'No quiz yet'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Flagged Weak Items</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {weakQuizTopics.length + weakSolverItems.length}
            </div>
          </div>
        </div>
      </section>

      <CourseRelationBanner
        course="tec103"
        prereqCompletedCount={checkedPrereqs.length}
        prereqTotalCount={COURSE_PREREQUISITES.tec103.length}
        isPrereqActive={sprintMode === 'prerequisites'}
        onTogglePrereqTab={() =>
          setSprintMode((m) => (m === 'prerequisites' ? 'roadmap' : 'prerequisites'))
        }
        onOpenKnowledgeGraph={onOpenKnowledgeGraph}
        onInspectTopic={onInspectTopic}
        onSwitchCourse={onSwitchCourse}
      />

      {/* Weak-Topic Queue */}
      {(weakQuizTopics.length > 0 || weakSolverItems.length > 0) && (
        <section className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950 dark:text-amber-100">
            <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-300" />
            <span>Priority Weak-Topic Review Queue</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {weakQuizTopics.map((wq) => (
              <div
                key={wq.questionId}
                className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-slate-900 p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-950 dark:text-slate-50">{wq.topic}</div>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                    Missed {wq.missCount}x · {MATH2_MODULE_META[wq.module].shortLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveQuizTopic([wq.questionId])}
                  className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap shrink-0"
                >
                  Resolve
                </button>
              </div>
            ))}
            {weakSolverItems.map((ws) => (
              <div
                key={ws.id}
                className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-slate-900 p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-950 dark:text-slate-50">{ws.title}</div>
                  <div className="text-slate-600 dark:text-slate-400 mt-0.5">{ws.lastReason}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveSolverAttempt(ws.id)}
                  className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {sprintMode === 'flashcards' && currentCard ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Cards' },
                  { id: 'weak', label: 'Weak Focus' },
                  ...(Object.keys(MATH2_MODULE_META) as Math2Module[]).map((m) => ({
                    id: m,
                    label: MATH2_MODULE_META[m].shortLabel,
                  })),
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCardPoolFilter(tab.id);
                    setCardIndex(0);
                    setCardRevealed(false);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                    cardPoolFilter === tab.id
                      ? 'bg-orange-700 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Card {cardIndex + 1} / {deckCards.length}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-orange-800 dark:text-orange-300 font-semibold">
              <span>{MATH2_MODULE_META[currentCard.module].shortLabel}</span>
              <span>Priority: {currentCard.catPriority}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">{currentCard.title}</h2>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{currentCard.promptQuestion}</p>

            {cardRevealed ? (
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
                <div className="rounded-lg border border-orange-200 dark:border-orange-800/70 bg-white dark:bg-slate-900 p-3.5 font-mono text-sm font-bold text-orange-900 dark:text-orange-200">
                  {currentCard.formulaDisplay}
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Variables: {currentCard.variableLegend.join(' · ')}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-bold text-slate-900 dark:text-slate-100">Engineering Consequence</div>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">{currentCard.engineeringConsequence}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
                    <div className="font-bold text-amber-950 dark:text-amber-100">CAT Exam Trap</div>
                    <p className="mt-1 text-amber-900 dark:text-amber-200">{currentCard.examTrap}</p>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCardRevealed(true)}
                className="cursor-pointer rounded-lg border border-orange-300 dark:border-orange-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-orange-800 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/40"
              >
                Reveal Formula &amp; Trap
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + deckCards.length) % deckCards.length);
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % deckCards.length);
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Random Next</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % deckCards.length);
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-orange-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : sprintMode === 'prerequisites' ? (
        <CoursePrerequisitesPanel
          course="tec103"
          checkedIds={checkedPrereqs}
          onTogglePrereq={togglePrereq}
          onInspectTopic={onInspectTopic}
          onOpenLab={(lab) => onOpenLab(lab as Math2LabType)}
          onOpenTheory={() => onOpenTheory('prerequisites')}
        />
      ) : (
        <div className="space-y-8">
          <StudyRoadmap
            course="tec103"
            checkedPrereqs={checkedPrereqs}
            completedTopics={progress.completedTopics}
            quizAttemptsCount={progress.quizAttempts.length}
            latestQuizScorePct={latestQuizPct}
            weakSyllabusIds={Array.from(weakSyllabusIds)}
            weakCount={weakQuizTopics.length + weakSolverItems.length}
            onTogglePrereq={togglePrereq}
            onOpenPrerequisites={() => setSprintMode('prerequisites')}
            onOpenLab={(lab) => onOpenLab(lab as Math2LabType)}
            onStartQuiz={onStartCatQuiz}
            onInspectTopic={onInspectTopic}
          />

          {/* Syllabus Mastery Checklist */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
                Complete TEC 103 Syllabus Mastery Checklist
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedModule('all')}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                    selectedModule === 'all'
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  All ({MATH2_SYLLABUS_TOPICS.length})
                </button>
                {(Object.keys(MATH2_MODULE_META) as Math2Module[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedModule(m)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                      selectedModule === m
                        ? 'bg-slate-900 dark:bg-sky-600 text-white'
                        : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {MATH2_MODULE_META[m].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTopics.map((topic) => {
                const done = completedTopicSet.has(topic.id);
                const weakReasons = weakReasonsBySyllabusId[topic.id];
                const isHighlighted = highlightedTopicId === topic.id;
                return (
                  <div
                    key={topic.id}
                    id={`math103-topic-${topic.id}`}
                    className={`rounded-xl border p-4 space-y-3 transition-all ${
                      isHighlighted
                        ? 'border-orange-500 bg-orange-50/80 dark:bg-orange-950/45 ring-2 ring-orange-500 dark:ring-orange-400'
                        : done
                        ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30'
                        : weakReasons
                        ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/30 dark:bg-amber-950/25'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleTopic(topic.id)}
                        className="cursor-pointer flex items-start gap-2.5 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {MATH2_MODULE_META[topic.module].shortLabel} · Priority: {topic.catPriority}
                          </div>
                          <div className="text-sm font-bold text-slate-950 dark:text-slate-50">{topic.title}</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTopic(topic.id)}
                        className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 shrink-0"
                      >
                        {done ? 'Mastered' : 'Check'}
                      </button>
                    </div>

                    {topic.keyFormula && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 px-3 py-2 font-mono text-xs font-semibold text-orange-900 dark:text-orange-200 tabular-nums">
                        {topic.keyFormula}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{topic.summary}</p>

                    {weakReasons && (
                      <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
                        Weak focus: {weakReasons[0]}
                      </div>
                    )}

                    <TopicCrossLinks
                      topicId={topic.id}
                      onInspectTopic={onInspectTopic}
                    />

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      {topic.recommendedLab && (
                        <button
                          type="button"
                          onClick={() => onOpenLab(topic.recommendedLab!)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-300 hover:underline whitespace-nowrap"
                        >
                          <Sliders className="h-3.5 w-3.5" />
                          <span>Open Lab</span>
                        </button>
                      )}
                      {topic.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(topic.recommendedCalc!)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:underline whitespace-nowrap"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          <span>Open Solver</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTheory('principles')}
                        className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400 hover:underline whitespace-nowrap"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Theory</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reference Comparison Tables */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                High-Yield TEC 103 Comparison Reference
              </h2>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1">
                {(
                  [
                    { id: 'complex', label: 'Complex Forms' },
                    { id: 'odes', label: 'ODE Methods' },
                    { id: 'series', label: 'Convergence Tests' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setComparisonTab(t.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                      comparisonTab === t.id
                        ? 'bg-orange-700 text-white'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {comparisonTab === 'complex' ? (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3.5 py-2.5 text-left font-bold">Representation</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Formula</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Best Used For</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Argand &amp; Branch Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC103_COMPLEX_ROWS.map((row) => (
                      <tr key={row.representation}>
                        <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.representation}</td>
                        <td className="px-3.5 py-2.5 font-mono font-semibold text-orange-800 dark:text-orange-300">{row.formula}</td>
                        <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">{row.bestUsedFor}</td>
                        <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : comparisonTab === 'odes' ? (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3.5 py-2.5 text-left font-bold">ODE Family</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Standard Form</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Solution Method</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Engineering Use</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC103_ODE_CASES_ROWS.map((row) => (
                      <tr key={row.equationType}>
                        <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.equationType}</td>
                        <td className="px-3.5 py-2.5 font-mono text-orange-800 dark:text-orange-300">{row.form}</td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-300">{row.solutionMethod}</td>
                        <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{row.engineeringExample}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3.5 py-2.5 text-left font-bold">Convergence Test</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Criterion</th>
                      <th className="px-3.5 py-2.5 text-left font-bold">Exam Watch-Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC103_CONVERGENCE_ROWS.map((row) => (
                      <tr key={row.testName}>
                        <td className="px-3.5 py-2.5 font-semibold text-slate-950 dark:text-slate-50">{row.testName}</td>
                        <td className="px-3.5 py-2.5 font-mono font-semibold text-orange-800 dark:text-orange-300">{row.criterion}</td>
                        <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">{row.watchOut}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Study Sprint Timeline */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-orange-700 dark:text-orange-300" />
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  3-Hour Intensive CAT &amp; Final Exam Study Plan
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {TEC103_PREREQUISITES.length} prerequisite checkpoints mapped
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {TEC103_STUDY_TIMELINE.map((item) => (
                <div
                  key={item.slot}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1.5"
                >
                  <div className="font-mono text-xs font-bold text-orange-700 dark:text-orange-300">
                    {item.slot}
                  </div>
                  <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{item.focus}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{item.actions}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
