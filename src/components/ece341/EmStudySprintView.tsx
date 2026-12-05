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
  Compass,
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
  ECE341_PREREQUISITES,
  ECE341_STUDY_TIMELINE,
  EM_BOUNDARY_ROWS,
  EM_DISPERSION_ROWS,
  EM_MEDIA_TABLE_ROWS,
  EM_MODULE_META,
  EM_SYLLABUS_TOPICS,
} from '../../data/ece341SyllabusData';
import { EM_FLASHCARDS } from '../../data/ece341TheoryData';
import { EM_WORKED_EXAMPLES } from '../../data/ece341PracticeData';
import { EmLabType, EmModule, EmProgressState } from '../../types/ece341';
import { CourseId } from '../../types/ece433';
import { TopicJumpTarget } from '../../types/knowledgeGraph';
import { computeEmWeakTopics } from '../../utils/ece341WeakTopics';
import { CoursePrerequisitesPanel } from '../knowledge/CoursePrerequisitesPanel';
import { CourseRelationBanner } from '../knowledge/CourseRelationBanner';
import { TopicCrossLinks } from '../knowledge/TopicCrossLinks';

interface EmStudySprintViewProps {
  progress: EmProgressState;
  onToggleTopic: (topicId: string) => void;
  onOpenLab: (lab: EmLabType) => void;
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

export const EmStudySprintView: React.FC<EmStudySprintViewProps> = ({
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
  const [selectedModule, setSelectedModule] = useState<'all' | EmModule>('all');
  const [comparisonTab, setComparisonTab] = useState<'media' | 'boundary' | 'dispersion'>('media');
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>(() =>
    loadCoursePrereqChecks('ece341')
  );

  React.useEffect(() => {
    if (jumpTarget && jumpTarget.course === 'ece341') {
      setSprintMode('roadmap');
      setSelectedModule('all');
      setHighlightedTopicId(jumpTarget.topicId);
      window.setTimeout(() => {
        document
          .getElementById(`em-topic-${jumpTarget.topicId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }, [jumpTarget]);

  const togglePrereq = (id: string) => {
    setCheckedPrereqs((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveCoursePrereqChecks('ece341', next);
      return next;
    });
  };

  const {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  } = useMemo(() => computeEmWeakTopics(progress), [progress]);

  const [cardPoolFilter, setCardPoolFilter] = useState<'all' | 'weak' | EmModule>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);

  const deckCards = useMemo(() => {
    let list = EM_FLASHCARDS;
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
      ? EM_SYLLABUS_TOPICS
      : EM_SYLLABUS_TOPICS.filter((t) => t.module === selectedModule);

  const latestAttempt = progress.quizAttempts[0];
  const latestQuizPct =
    latestAttempt && latestAttempt.total > 0
      ? Math.round((latestAttempt.score / latestAttempt.total) * 100)
      : null;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-teal-700">
              <span>ECE 341 · Electromagnetic Waves (3 Units)</span>
              <span aria-hidden="true">·</span>
              <span>Potentials · Skin Depth · Plasma &amp; Ferrites · Fresnel Optics</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-950 text-balance">
              Master Maxwell’s Wave Equations, Conductors, Plasma, Ferrites &amp; Boundary Optics
            </h1>
            <p className="text-sm text-slate-600">
              Drill retarded potentials and Lorenz gauge derivations, skin depth calculations,
              ionospheric cutoff frequency ω_p, magnetized ferrite permeability tensors, and
              Brewster angle reflection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setSprintMode('roadmap')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'roadmap' ? 'bg-slate-900 text-white' : 'text-slate-700'
                }`}
              >
                Syllabus Roadmap
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('prerequisites')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'prerequisites' ? 'bg-slate-900 text-white' : 'text-slate-700'
                }`}
              >
                Prerequisites ({checkedPrereqs.length}/{ECE341_PREREQUISITES.length})
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('flashcards')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  sprintMode === 'flashcards' ? 'bg-slate-900 text-white' : 'text-slate-700'
                }`}
              >
                Formula Flashcards ({EM_FLASHCARDS.length})
              </button>
            </div>
            <button
              type="button"
              onClick={onStartCatQuiz}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Start 8-Q CAT Sprint</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Syllabus Topics</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950">
              {progress.completedTopics.length} / {EM_SYLLABUS_TOPICS.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Worked Problems</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950">
              {progress.masteredExamples.length} / {EM_WORKED_EXAMPLES.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Latest Quiz Score</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950">
              {latestQuizPct !== null ? `${latestQuizPct}%` : 'No quiz yet'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Flagged Weak Items</div>
            <div className="mt-0.5 text-lg font-bold font-mono tabular-nums text-slate-950">
              {weakQuizTopics.length + weakSolverItems.length}
            </div>
          </div>
        </div>
      </section>

      <CourseRelationBanner
        course="ece341"
        prereqCompletedCount={checkedPrereqs.length}
        prereqTotalCount={COURSE_PREREQUISITES.ece341.length}
        isPrereqActive={sprintMode === 'prerequisites'}
        onTogglePrereqTab={() =>
          setSprintMode((m) => (m === 'prerequisites' ? 'roadmap' : 'prerequisites'))
        }
        onOpenKnowledgeGraph={onOpenKnowledgeGraph}
        onInspectTopic={onInspectTopic}
        onSwitchCourse={onSwitchCourse}
      />

      {/* Weak-Topic Queue if any */}
      {(weakQuizTopics.length > 0 || weakSolverItems.length > 0) && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <span>Priority Weak-Topic Review Queue</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {weakQuizTopics.map((wq) => (
              <div
                key={wq.questionId}
                className="rounded-lg border border-amber-200 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-950">{wq.topic}</div>
                  <div className="text-slate-600 mt-0.5">
                    Missed {wq.missCount}x · {EM_MODULE_META[wq.module].shortLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveQuizTopic([wq.questionId])}
                  className="cursor-pointer rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  Resolve
                </button>
              </div>
            ))}
            {weakSolverItems.map((ws) => (
              <div
                key={ws.id}
                className="rounded-lg border border-amber-200 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-950">{ws.title}</div>
                  <div className="text-slate-600 mt-0.5">{ws.lastReason}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onResolveSolverAttempt(ws.id)}
                  className="cursor-pointer rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  Clear
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {sprintMode === 'flashcards' && currentCard ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Cards' },
                  { id: 'weak', label: 'Weak Focus' },
                  ...(Object.keys(EM_MODULE_META) as EmModule[]).map((m) => ({
                    id: m,
                    label: EM_MODULE_META[m].shortLabel,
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
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Card {cardIndex + 1} / {deckCards.length}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-teal-800 font-semibold">
              <span>{EM_MODULE_META[currentCard.module].shortLabel}</span>
              <span>Priority: {currentCard.catPriority}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950">{currentCard.title}</h2>
            <p className="text-sm font-medium text-slate-800">{currentCard.promptQuestion}</p>

            {cardRevealed ? (
              <div className="space-y-3 border-t border-slate-200 pt-4 text-xs">
                <div className="rounded-lg border border-teal-200 bg-white p-3.5 font-mono text-sm font-bold text-teal-900">
                  {currentCard.formulaDisplay}
                </div>
                <div className="text-slate-600">
                  Variables: {currentCard.variableLegend.join(' · ')}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="font-bold text-slate-900">Physical Consequence</div>
                    <p className="mt-1 text-slate-700">{currentCard.fieldConsequence}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <div className="font-bold text-amber-900">Exam Trap</div>
                    <p className="mt-1 text-amber-950">{currentCard.examTrap}</p>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCardRevealed(true)}
                className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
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
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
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
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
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
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : sprintMode === 'prerequisites' ? (
        <CoursePrerequisitesPanel
          course="ece341"
          checkedIds={checkedPrereqs}
          onTogglePrereq={togglePrereq}
          onInspectTopic={onInspectTopic}
          onOpenLab={(lab) => onOpenLab(lab as EmLabType)}
          onOpenTheory={() => onOpenTheory('prerequisites')}
        />
      ) : (
        <div className="space-y-8">
          {/* 5-Stage Course Progression & Prerequisite Strip */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-teal-700" />
                <h2 className="text-sm font-bold text-slate-950">
                  5-Stage Prerequisite Progression (Electrodynamics → Boundary Optics)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSprintMode('prerequisites')}
                className="cursor-pointer inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap self-start sm:self-auto"
              >
                <span>Open Prerequisite Readiness Checklist ({checkedPrereqs.length}/5)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {ECE341_PREREQUISITES.map((stage) => {
                const ready = checkedPrereqs.includes(stage.id);
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSprintMode('prerequisites')}
                    className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                      ready
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-bold">
                      <span className={ready ? 'text-emerald-700' : 'text-teal-700'}>
                        {stage.stageNumber}
                      </span>
                      <span className="text-slate-500 font-sans font-medium truncate">
                        {stage.priorCourses}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-950">
                      {EM_MODULE_META[stage.unlocksModule].shortLabel}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 line-clamp-2">
                      {stage.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Syllabus Checklist */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-950">
                Complete ECE 341 Syllabus Mastery Checklist
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedModule('all')}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                    selectedModule === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  All ({EM_SYLLABUS_TOPICS.length})
                </button>
                {(Object.keys(EM_MODULE_META) as EmModule[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedModule(m)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                      selectedModule === m
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {EM_MODULE_META[m].shortLabel}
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
                    id={`em-topic-${topic.id}`}
                    className={`rounded-xl border p-4 space-y-3 transition-colors ${
                      isHighlighted
                        ? 'border-teal-500 bg-teal-50/60'
                        : done
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : weakReasons
                        ? 'border-amber-300 bg-amber-50/30'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleTopic(topic.id)}
                        className="cursor-pointer flex items-start gap-2.5 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-medium text-teal-700">
                            {EM_MODULE_META[topic.module].shortLabel} · {topic.catPriority}
                          </div>
                          <div className="text-sm font-bold text-slate-950 mt-0.5">
                            {topic.title}
                          </div>
                        </div>
                      </button>
                      {done && <Check className="h-4 w-4 text-emerald-700 shrink-0" />}
                    </div>

                    {topic.keyFormula && (
                      <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900">
                        {topic.keyFormula}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 leading-relaxed">{topic.summary}</p>

                    <TopicCrossLinks topicId={topic.id} onInspectTopic={onInspectTopic} />

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      {topic.recommendedLab && (
                        <button
                          type="button"
                          onClick={() => onOpenLab(topic.recommendedLab!)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
                        >
                          <Sliders className="h-3.5 w-3.5" />
                          <span>Open Lab</span>
                        </button>
                      )}
                      {topic.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(topic.recommendedCalc)}
                          className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          <span>Open Solver</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTheory('principles')}
                        className="cursor-pointer inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-950"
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

          {/* Comparison Tables & Study Timeline */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-teal-700" />
                <h2 className="text-base font-bold text-slate-950">
                  High-Yield Field Formula Comparison Tables
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 gap-1 self-start">
                {(
                  [
                    { id: 'media', label: 'Media Regimes' },
                    { id: 'boundary', label: 'Snell & Fresnel' },
                    { id: 'dispersion', label: 'Plasma & Ferrites' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setComparisonTab(t.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                      comparisonTab === t.id ? 'bg-teal-700 text-white' : 'text-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {comparisonTab === 'media' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="px-3 py-2 text-left font-bold">Medium Regime</th>
                      <th className="px-3 py-2 text-left font-bold">Condition</th>
                      <th className="px-3 py-2 text-left font-bold">Attenuation α</th>
                      <th className="px-3 py-2 text-left font-bold">Phase Const β</th>
                      <th className="px-3 py-2 text-left font-bold">Impedance η</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {EM_MEDIA_TABLE_ROWS.map((r) => (
                      <tr key={r.medium} className="bg-white">
                        <td className="px-3 py-2 font-bold text-slate-950">{r.medium}</td>
                        <td className="px-3 py-2 font-mono text-slate-700">{r.condition}</td>
                        <td className="px-3 py-2 font-mono text-slate-700">{r.attenuation}</td>
                        <td className="px-3 py-2 font-mono text-slate-700">{r.phaseConst}</td>
                        <td className="px-3 py-2 font-mono text-teal-800 font-semibold">{r.impedance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {comparisonTab === 'boundary' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="px-3 py-2 text-left font-bold">Boundary Case</th>
                      <th className="px-3 py-2 text-left font-bold">Governing Law</th>
                      <th className="px-3 py-2 text-left font-bold">Physical Meaning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {EM_BOUNDARY_ROWS.map((r) => (
                      <tr key={r.phenomenon} className="bg-white">
                        <td className="px-3 py-2 font-bold text-slate-950">{r.phenomenon}</td>
                        <td className="px-3 py-2 font-mono text-teal-900">{r.governingLaw}</td>
                        <td className="px-3 py-2 text-slate-700">{r.physicalMeaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {comparisonTab === 'dispersion' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="px-3 py-2 text-left font-bold">Property</th>
                      <th className="px-3 py-2 text-left font-bold">Formula</th>
                      <th className="px-3 py-2 text-left font-bold">Application</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {EM_DISPERSION_ROWS.map((r) => (
                      <tr key={r.property} className="bg-white">
                        <td className="px-3 py-2 font-bold text-slate-950">{r.property}</td>
                        <td className="px-3 py-2 font-mono text-teal-900">{r.formula}</td>
                        <td className="px-3 py-2 text-slate-700">{r.application}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-700" />
              <h2 className="text-base font-bold text-slate-950">90-Minute Exam Sprint Plan</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ECE341_STUDY_TIMELINE.map((slot) => (
                <div key={slot.block} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                  <div className="font-mono text-xs font-bold text-teal-700">{slot.block}</div>
                  <div className="text-xs font-bold text-slate-950">{slot.focus}</div>
                  <p className="text-xs text-slate-600">{slot.action}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
