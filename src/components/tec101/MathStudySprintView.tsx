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
  MATH_MODULE_META,
  MATH_SYLLABUS_TOPICS,
  TEC101_MATRIX_METHODS_ROWS,
  TEC101_PREREQUISITES,
  TEC101_SET_ALGEBRA_ROWS,
  TEC101_STUDY_TIMELINE,
  TEC101_TRIG_HYPER_ROWS,
} from '../../data/tec101SyllabusData';
import { MATH_FLASHCARDS } from '../../data/tec101TheoryData';
import { MATH_WORKED_EXAMPLES } from '../../data/tec101PracticeData';
import { CourseId } from '../../types/ece433';
import { TopicJumpTarget } from '../../types/knowledgeGraph';
import { MathLabType, MathModule, MathProgressState } from '../../types/tec101';
import { computeMathWeakTopics } from '../../utils/tec101WeakTopics';
import { CoursePrerequisitesPanel } from '../knowledge/CoursePrerequisitesPanel';
import { CourseRelationBanner } from '../knowledge/CourseRelationBanner';
import { StudyRoadmap } from '../knowledge/StudyRoadmap';
import { TopicCrossLinks } from '../knowledge/TopicCrossLinks';

interface MathStudySprintViewProps {
  progress: MathProgressState;
  onToggleTopic: (topicId: string) => void;
  onOpenLab: (lab: MathLabType) => void;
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

export const MathStudySprintView: React.FC<MathStudySprintViewProps> = ({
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
  const [selectedModule, setSelectedModule] = useState<'all' | MathModule>('all');
  const [comparisonTab, setComparisonTab] = useState<'sets' | 'trig' | 'matrices'>('sets');
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>(() =>
    loadCoursePrereqChecks('tec101')
  );

  React.useEffect(() => {
    if (jumpTarget && jumpTarget.course === 'tec101') {
      setSprintMode('roadmap');
      setSelectedModule('all');
      setHighlightedTopicId(jumpTarget.topicId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`math101-topic-${jumpTarget.topicId}`)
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
      saveCoursePrereqChecks('tec101', next);
      return next;
    });
  };

  const {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  } = useMemo(() => computeMathWeakTopics(progress), [progress]);

  const [cardPoolFilter, setCardPoolFilter] = useState<'all' | 'weak' | MathModule>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);

  const deckCards = useMemo(() => {
    let list = MATH_FLASHCARDS;
    if (cardPoolFilter === 'weak') {
      const flagged = list.filter((c) => weakSyllabusIds.has(c.syllabusTopicId));
      if (flagged.length > 0) list = flagged;
    } else if (cardPoolFilter !== 'all') {
      list = list.filter((c) => c.module === cardPoolFilter);
    }
    return list;
  }, [cardPoolFilter, weakSyllabusIds]);

  const currentCard = deckCards[cardIndex] || deckCards[0];

  const completedTopicSet = new Set(progress.completedTopics);
  const filteredTopics =
    selectedModule === 'all'
      ? MATH_SYLLABUS_TOPICS
      : MATH_SYLLABUS_TOPICS.filter((t) => t.module === selectedModule);

  const latestAttempt = progress.quizAttempts[0];
  const latestQuizPct =
    latestAttempt && latestAttempt.total > 0
      ? Math.round((latestAttempt.score / latestAttempt.total) * 100)
      : null;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              <span>TEC 101 · Basic Engineering Mathematics I (3 Units)</span>
              <span aria-hidden="true">·</span>
              <span>1st Year Foundation</span>
              <span aria-hidden="true">·</span>
              <span>Algebra · Polynomials · Trig/Hyperbolic · Vectors · Matrices</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-slate-50 text-balance">
              Master Engineering Algebra, Functions, Hyperbolic Trig, Vectors &amp; Matrix Systems
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Drill sets &amp; partial fractions, remainder/factor theorems, circular &amp;
              hyperbolic identities, 3D vector mechanics, Cramer’s rule, Gauss elimination,
              LU decomposition, and 2×2 eigenmodes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1">
              <button
                type="button"
                onClick={() => setSprintMode('roadmap')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'roadmap' ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Syllabus Roadmap
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('prerequisites')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'prerequisites' ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Prerequisites ({checkedPrereqs.length}/{TEC101_PREREQUISITES.length})
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('flashcards')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'flashcards' ? 'bg-slate-900 dark:bg-sky-600 text-white' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Formula Flashcards ({MATH_FLASHCARDS.length})
              </button>
            </div>
            <button
              type="button"
              onClick={onStartCatQuiz}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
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
              {progress.completedTopics.length} / {MATH_SYLLABUS_TOPICS.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Worked Problems</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-slate-50">
              {progress.masteredExamples.length} / {MATH_WORKED_EXAMPLES.length}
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
        course="tec101"
        prereqCompletedCount={checkedPrereqs.length}
        prereqTotalCount={COURSE_PREREQUISITES.tec101.length}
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
                    Missed {wq.missCount}x · {MATH_MODULE_META[wq.module].shortLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveQuizTopic([wq.questionId])}
                  className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap"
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
                  className="cursor-pointer rounded border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap"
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
                  ...(Object.keys(MATH_MODULE_META) as MathModule[]).map((m) => ({
                    id: m,
                    label: MATH_MODULE_META[m].shortLabel,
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
                      ? 'bg-rose-700 text-white'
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-300 font-semibold">
              <span>{MATH_MODULE_META[currentCard.module].shortLabel}</span>
              <span>Priority: {currentCard.catPriority}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">{currentCard.title}</h2>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{currentCard.promptQuestion}</p>

            {cardRevealed ? (
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
                <div className="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 p-3.5 font-mono text-sm font-bold text-rose-900 dark:text-rose-200">
                  {currentCard.formulaDisplay}
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Variables: {currentCard.variableLegend.join(' · ')}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="font-bold text-slate-900 dark:text-slate-100">Engineering Consequence</div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{currentCard.engineeringConsequence}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 p-3">
                    <div className="font-bold text-amber-900 dark:text-amber-200">Exam Trap</div>
                    <p className="mt-1 text-amber-950 dark:text-amber-100">{currentCard.examTrap}</p>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCardRevealed(true)}
                className="cursor-pointer rounded-lg bg-slate-900 dark:bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500"
              >
                Reveal Formula &amp; Trap
              </button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + deckCards.length) % deckCards.length);
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex(Math.floor(Math.random() * deckCards.length));
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % deckCards.length);
                setCardRevealed(false);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : sprintMode === 'prerequisites' ? (
        <CoursePrerequisitesPanel
          course="tec101"
          checkedIds={checkedPrereqs}
          onTogglePrereq={togglePrereq}
          onInspectTopic={onInspectTopic}
          onOpenLab={(lab) => onOpenLab(lab as MathLabType)}
          onOpenTheory={() => onOpenTheory('prerequisites')}
        />
      ) : (
        <div className="space-y-8">
          <StudyRoadmap
            course="tec101"
            checkedPrereqs={checkedPrereqs}
            completedTopics={progress.completedTopics}
            quizAttemptsCount={progress.quizAttempts.length}
            latestQuizScorePct={latestQuizPct}
            weakSyllabusIds={Array.from(weakSyllabusIds)}
            weakCount={weakQuizTopics.length + weakSolverItems.length}
            onTogglePrereq={togglePrereq}
            onOpenPrerequisites={() => setSprintMode('prerequisites')}
            onOpenLab={(lab) => onOpenLab(lab as MathLabType)}
            onStartQuiz={onStartCatQuiz}
            onInspectTopic={onInspectTopic}
          />

          {/* Syllabus Mastery Checklist */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
                Complete TEC 101 Syllabus Mastery Checklist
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
                  All ({MATH_SYLLABUS_TOPICS.length})
                </button>
                {(Object.keys(MATH_MODULE_META) as MathModule[]).map((m) => (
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
                    {MATH_MODULE_META[m].shortLabel}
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
                    id={`math101-topic-${topic.id}`}
                    className={`rounded-xl border p-4 space-y-3 transition-all ${
                      isHighlighted
                        ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/45 ring-2 ring-rose-500 dark:ring-rose-400'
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
                          <div className="text-xs font-medium text-rose-700 dark:text-rose-300">
                            {MATH_MODULE_META[topic.module].shortLabel} · {topic.catPriority}
                          </div>
                          <div className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-0.5">
                            {topic.title}
                          </div>
                        </div>
                      </button>
                      {done && <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" />}
                    </div>

                    {topic.keyFormula && (
                      <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                        {topic.keyFormula}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{topic.summary}</p>

                    <TopicCrossLinks topicId={topic.id} onInspectTopic={onInspectTopic} />

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      {topic.recommendedLab && (
                        <button
                          type="button"
                          onClick={() => onOpenLab(topic.recommendedLab!)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200"
                        >
                          <Sliders className="h-3.5 w-3.5" />
                          <span>Open Lab</span>
                        </button>
                      )}
                      {topic.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(topic.recommendedCalc)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          <span>Open Solver</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTheory('principles')}
                        className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Read Theory</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Comparison Tables */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-rose-700 dark:text-rose-300" />
                <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">
                  High-Yield Engineering Mathematics Comparison Tables
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-1 gap-1 self-start">
                {(
                  [
                    { id: 'sets', label: 'Sets & Indices' },
                    { id: 'trig', label: 'Trig vs Hyperbolic' },
                    { id: 'matrices', label: 'Linear Solvers' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setComparisonTab(t.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                      comparisonTab === t.id ? 'bg-rose-700 text-white' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {comparisonTab === 'sets' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3 py-2 text-left font-bold">Law</th>
                      <th className="px-3 py-2 text-left font-bold">Set Notation</th>
                      <th className="px-3 py-2 text-left font-bold">Algebraic Counterpart</th>
                      <th className="px-3 py-2 text-left font-bold">Engineering Use</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC101_SET_ALGEBRA_ROWS.map((r) => (
                      <tr key={r.law} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2 font-bold text-slate-950 dark:text-slate-50">{r.law}</td>
                        <td className="px-3 py-2 font-mono text-rose-900 dark:text-rose-200">{r.setForm}</td>
                        <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-300">{r.algebraEquivalent}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{r.usage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {comparisonTab === 'trig' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3 py-2 text-left font-bold">Property</th>
                      <th className="px-3 py-2 text-left font-bold">Circular Trig</th>
                      <th className="px-3 py-2 text-left font-bold">Hyperbolic</th>
                      <th className="px-3 py-2 text-left font-bold">Key Distinction</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC101_TRIG_HYPER_ROWS.map((r) => (
                      <tr key={r.feature} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2 font-bold text-slate-950 dark:text-slate-50">{r.feature}</td>
                        <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-300">{r.trig}</td>
                        <td className="px-3 py-2 font-mono text-rose-900 dark:text-rose-200">{r.hyperbolic}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {comparisonTab === 'matrices' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                      <th className="px-3 py-2 text-left font-bold">Method</th>
                      <th className="px-3 py-2 text-left font-bold">Applicability</th>
                      <th className="px-3 py-2 text-left font-bold">Strength</th>
                      <th className="px-3 py-2 text-left font-bold">Limitation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {TEC101_MATRIX_METHODS_ROWS.map((r) => (
                      <tr key={r.method} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2 font-bold text-slate-950 dark:text-slate-50">{r.method}</td>
                        <td className="px-3 py-2 font-mono text-rose-900 dark:text-rose-200">{r.condition}</td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{r.costOrStrength}</td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-400">{r.limitation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-rose-700 dark:text-rose-300" />
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">90-Minute Exam Sprint Plan</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TEC101_STUDY_TIMELINE.map((slot) => (
                <div key={slot.block} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1">
                  <div className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300">{slot.block}</div>
                  <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{slot.focus}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{slot.action}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
