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
  RotateCcw,
  Shuffle,
  Sliders,
} from 'lucide-react';
import {
  COURSE_PREREQUISITES,
  loadCoursePrereqChecks,
  saveCoursePrereqChecks,
} from '../../data/knowledgeGraphData';
import {
  ALGORITHM_OPS_ROWS,
  COE362_STUDY_TIMELINE,
  DSA_MODULE_META,
  DSA_SYLLABUS_TOPICS,
  FILE_ORG_COMPARISON_ROWS,
  SORT_COMPLEXITY_ROWS,
} from '../../data/coe362SyllabusData';
import { DSA_FLASHCARDS } from '../../data/coe362TheoryData';
import { DSA_WORKED_EXAMPLES } from '../../data/coe362PracticeData';
import { DsaLabType, DsaModule, DsaProgressState } from '../../types/coe362';
import { CourseId } from '../../types/ece433';
import { TopicJumpTarget } from '../../types/knowledgeGraph';
import { computeDsaWeakTopics } from '../../utils/coe362WeakTopics';
import { CoursePrerequisitesPanel } from '../knowledge/CoursePrerequisitesPanel';
import { CourseRelationBanner } from '../knowledge/CourseRelationBanner';
import { TopicCrossLinks } from '../knowledge/TopicCrossLinks';

interface DsaStudySprintViewProps {
  progress: DsaProgressState;
  onToggleTopic: (topicId: string) => void;
  onOpenLab: (lab: DsaLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
  onOpenTheory: (subTab?: 'principles' | 'timeline' | 'essays') => void;
  onStartCatQuiz: () => void;
  onResolveQuizTopic: (questionIds: string[]) => void;
  onResolveSolverAttempt: (id: string) => void;
  onInspectTopic: (topicId: string) => void;
  onOpenKnowledgeGraph: () => void;
  onSwitchCourse: (course: CourseId) => void;
  jumpTarget?: TopicJumpTarget | null;
}

export const DsaStudySprintView: React.FC<DsaStudySprintViewProps> = ({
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
  const [selectedModule, setSelectedModule] = useState<'all' | DsaModule>('all');
  const [comparisonTab, setComparisonTab] = useState<'ops' | 'sorts' | 'files'>('ops');
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>(() =>
    loadCoursePrereqChecks('coe362')
  );

  React.useEffect(() => {
    if (jumpTarget && jumpTarget.course === 'coe362') {
      setSprintMode('roadmap');
      setSelectedModule('all');
      setHighlightedTopicId(jumpTarget.topicId);
      window.setTimeout(() => {
        document
          .getElementById(`dsa-topic-${jumpTarget.topicId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }, [jumpTarget]);

  const togglePrereq = (id: string) => {
    setCheckedPrereqs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveCoursePrereqChecks('coe362', next);
      return next;
    });
  };

  const {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  } = useMemo(() => computeDsaWeakTopics(progress), [progress]);

  const [deckScope, setDeckScope] = useState<'weak' | 'unmastered' | 'all'>(() =>
    weakSyllabusIds.size > 0 ? 'weak' : 'all'
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardOrder, setCardOrder] = useState<string[]>(() =>
    DSA_FLASHCARDS.map((c) => c.id)
  );

  const activeFlashcards = useMemo(() => {
    const byId = new Map(DSA_FLASHCARDS.map((c) => [c.id, c]));
    return cardOrder
      .map((id) => byId.get(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .filter((c) => {
        if (deckScope === 'weak') return weakSyllabusIds.has(c.syllabusTopicId);
        if (deckScope === 'unmastered') {
          return !progress.completedTopics.includes(c.syllabusTopicId);
        }
        return true;
      });
  }, [cardOrder, deckScope, weakSyllabusIds, progress.completedTopics]);

  const safeCardIdx =
    activeFlashcards.length === 0 ? 0 : Math.min(cardIdx, activeFlashcards.length - 1);
  const currentCard = activeFlashcards[safeCardIdx];

  const filteredTopics = useMemo(() => {
    if (selectedModule === 'all') return DSA_SYLLABUS_TOPICS;
    return DSA_SYLLABUS_TOPICS.filter((t) => t.module === selectedModule);
  }, [selectedModule]);

  const masteredTopics = progress.completedTopics.length;
  const totalTopics = DSA_SYLLABUS_TOPICS.length;
  const readinessPct = Math.round((masteredTopics / totalTopics) * 100);
  const latestAttempt = progress.quizAttempts[0];
  const lastScoreStr = latestAttempt
    ? `${latestAttempt.score}/${latestAttempt.total} (${Math.round(
        (latestAttempt.score / latestAttempt.total) * 100
      )}%)`
    : 'Not attempted';

  const shuffleDeck = () => {
    setCardOrder((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setCardIdx(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs text-slate-500">
            COE 362 · Data Structures &amp; Algorithms (3 Units) · Java &amp; C++
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
            Algorithms, Multi-Linked Structures, Memory &amp; File Handling Sprint
          </h1>
          <p className="text-sm text-slate-600">
            Master storing, searching, listing, and updating across graphs, linearly &amp;
            multi-linked lists, sorting, dynamic heap management, and sequential/direct/indexed
            database files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSprintMode('roadmap')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sprintMode === 'roadmap'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Syllabus Roadmap
            </button>
            <button
              type="button"
              onClick={() => setSprintMode('prerequisites')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sprintMode === 'prerequisites'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Prerequisites ({checkedPrereqs.length}/{COURSE_PREREQUISITES.coe362.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSprintMode('flashcards');
                setDeckScope(weakSyllabusIds.size > 0 ? 'weak' : 'all');
                setCardIdx(0);
                setIsFlipped(false);
              }}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                sprintMode === 'flashcards'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Flashcards ({DSA_FLASHCARDS.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onStartCatQuiz}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700 whitespace-nowrap"
          >
            <PlayCircle className="h-4 w-4" />
            <span>Start CAT Sprint Quiz</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Syllabus Mastery</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {masteredTopics}/{totalTopics} ({readinessPct}%)
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-violet-600 transition-all"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Worked Problems</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {progress.masteredExamples.length}/{DSA_WORKED_EXAMPLES.length}
          </div>
          <button
            type="button"
            onClick={() => onOpenCalculator('complexity_analyzer')}
            className="cursor-pointer mt-2 text-xs font-semibold text-violet-700 hover:underline"
          >
            Open Complexity Solver →
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Latest Quiz Score</div>
          <div className="mt-1 font-mono text-xl font-bold text-slate-950 tabular-nums">
            {lastScoreStr}
          </div>
          <button
            type="button"
            onClick={() => onOpenTheory('essays')}
            className="cursor-pointer mt-2 text-xs font-semibold text-violet-700 hover:underline"
          >
            Practice Exam Essays →
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Weak-Topic Queue</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {weakQuizTopics.length + weakSolverItems.length} items
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {weakQuizTopics.length + weakSolverItems.length === 0
              ? 'No active weak signals'
              : 'Drill highlighted cards'}
          </div>
        </div>
      </div>

      <CourseRelationBanner
        course="coe362"
        prereqCompletedCount={checkedPrereqs.length}
        prereqTotalCount={COURSE_PREREQUISITES.coe362.length}
        isPrereqActive={sprintMode === 'prerequisites'}
        onTogglePrereqTab={() =>
          setSprintMode((m) => (m === 'prerequisites' ? 'roadmap' : 'prerequisites'))
        }
        onOpenKnowledgeGraph={onOpenKnowledgeGraph}
        onInspectTopic={onInspectTopic}
        onSwitchCourse={onSwitchCourse}
      />

      {/* FLASHCARD MODE */}
      {sprintMode === 'flashcards' ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 gap-1">
              {(
                [
                  { id: 'all', label: `All Cards (${DSA_FLASHCARDS.length})` },
                  { id: 'unmastered', label: 'Unmastered' },
                  { id: 'weak', label: `Weak Queue (${weakSyllabusIds.size})` },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setDeckScope(s.id);
                    setCardIdx(0);
                    setIsFlipped(false);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                    deckScope === s.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={shuffleDeck}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Shuffle</span>
            </button>
          </div>

          {!currentCard ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-600">
              No flashcards match the current filter. Switch to All Cards above to review everything.
            </div>
          ) : (
            <div className="space-y-4">
              <div
                onClick={() => setIsFlipped((f) => !f)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-4 min-h-[240px] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {DSA_MODULE_META[currentCard.module].label} · Card {safeCardIdx + 1} of{' '}
                    {activeFlashcards.length}
                  </span>
                  <span className="font-semibold text-violet-700">
                    Click card to {isFlipped ? 'see prompt' : 'reveal answer'}
                  </span>
                </div>

                {!isFlipped ? (
                  <div className="space-y-3 py-4">
                    <h3 className="text-lg font-bold text-slate-950">{currentCard.title}</h3>
                    <p className="text-sm text-slate-700">{currentCard.promptQuestion}</p>
                    <div className="rounded border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800">
                      {currentCard.formulaDisplay}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 py-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">Key Legend: </span>
                      <span className="text-slate-700">{currentCard.variableLegend.join(' · ')}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">Practical System Use: </span>
                      <span className="text-slate-700">{currentCard.practicalApplication}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">Complexity Consequence: </span>
                      <span className="text-slate-700">{currentCard.complexityConsequence}</span>
                    </div>
                    <div className="rounded border border-amber-200 bg-amber-50/70 px-3 py-2 text-amber-950">
                      <span className="font-bold">Exam Trap: </span>
                      {currentCard.examTrap}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeCardIdx === 0}
                    onClick={() => {
                      setCardIdx((i) => Math.max(0, i - 1));
                      setIsFlipped(false);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeCardIdx >= activeFlashcards.length - 1}
                    onClick={() => {
                      setCardIdx((i) => Math.min(activeFlashcards.length - 1, i + 1));
                      setIsFlipped(false);
                    }}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleTopic(currentCard.syllabusTopicId)}
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>
                      {progress.completedTopics.includes(currentCard.syllabusTopicId)
                        ? 'Topic Mastered'
                        : 'Mark Topic Mastered'}
                    </span>
                  </button>
                  {currentCard.recommendedLab && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(currentCard.recommendedLab!)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Open Lab</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : sprintMode === 'prerequisites' ? (
        <CoursePrerequisitesPanel
          course="coe362"
          checkedIds={checkedPrereqs}
          onTogglePrereq={togglePrereq}
          onInspectTopic={onInspectTopic}
          onOpenLab={(lab) => onOpenLab(lab as DsaLabType)}
          onOpenTheory={() => onOpenTheory('principles')}
        />
      ) : (
        <>
          {/* Weak Topics Queue */}
          {(weakQuizTopics.length > 0 || weakSolverItems.length > 0) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>Priority Review Queue</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {weakQuizTopics.map((wq) => (
                  <div
                    key={wq.questionId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{wq.topic}</div>
                      <div className="text-[11px] text-slate-500">
                        Missed {wq.missCount}x · {DSA_MODULE_META[wq.module].shortLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onResolveQuizTopic([wq.questionId])}
                      className="cursor-pointer rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Resolve
                    </button>
                  </div>
                ))}
                {weakSolverItems.map((ws) => (
                  <div
                    key={ws.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{ws.title}</div>
                      <div className="text-[11px] text-slate-500">{ws.lastReason}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onResolveSolverAttempt(ws.id)}
                      className="cursor-pointer rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Resolve
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Syllabus Checklist */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-950">COE 362 Syllabus Checklist</h2>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedModule('all')}
                  className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold ${
                    selectedModule === 'all'
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  All ({DSA_SYLLABUS_TOPICS.length})
                </button>
                {Object.values(DsaModule).map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setSelectedModule(mod)}
                    className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold ${
                      selectedModule === mod
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {DSA_MODULE_META[mod].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredTopics.map((topic) => {
                const done = progress.completedTopics.includes(topic.id);
                const weakReasons = weakReasonsBySyllabusId[topic.id];
                const isHighlighted = highlightedTopicId === topic.id;
                return (
                  <div
                    key={topic.id}
                    id={`dsa-topic-${topic.id}`}
                    className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
                      isHighlighted
                        ? 'border-violet-500 bg-violet-50/50'
                        : done
                        ? 'border-emerald-200 bg-emerald-50/20'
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
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs text-slate-500">
                            {DSA_MODULE_META[topic.module].shortLabel} · {topic.catPriority}
                          </div>
                          <div className="text-sm font-bold text-slate-950">{topic.title}</div>
                        </div>
                      </button>
                    </div>

                    {topic.keyFormula && (
                      <div className="rounded border border-slate-100 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-800">
                        {topic.keyFormula}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 leading-relaxed">{topic.summary}</p>

                    <TopicCrossLinks topicId={topic.id} onInspectTopic={onInspectTopic} />

                    {weakReasons && weakReasons.length > 0 && (
                      <div className="text-[11px] font-semibold text-amber-800">
                        Review Flag: {weakReasons[0]}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {topic.recommendedLab && (
                        <button
                          type="button"
                          onClick={() => onOpenLab(topic.recommendedLab!)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          <Sliders className="h-3 w-3" />
                          <span>Lab</span>
                        </button>
                      )}
                      {topic.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(topic.recommendedCalc)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          <Calculator className="h-3 w-3" />
                          <span>Solver</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTheory('principles')}
                        className="cursor-pointer inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Theory</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reference Comparison Tables */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-950">
                High-Yield Complexity &amp; Storage Reference Tables
              </h2>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 gap-1">
                {(
                  [
                    { id: 'ops', label: 'Store / Search / List / Update' },
                    { id: 'sorts', label: 'Sorting Algorithms' },
                    { id: 'files', label: 'Sequential / Direct / Indexed Files' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setComparisonTab(t.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                      comparisonTab === t.id ? 'bg-slate-900 text-white' : 'text-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              {comparisonTab === 'ops' && (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                      <th className="py-2 px-3">Data Structure</th>
                      <th className="py-2 px-3">Store (Insert)</th>
                      <th className="py-2 px-3">Search</th>
                      <th className="py-2 px-3">List (Traverse)</th>
                      <th className="py-2 px-3">Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ALGORITHM_OPS_ROWS.map((r) => (
                      <tr key={r.structure} className="bg-white">
                        <td className="py-2 px-3 font-semibold text-slate-950">{r.structure}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{r.store}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{r.search}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{r.list}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{r.update}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {comparisonTab === 'sorts' && (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                      <th className="py-2 px-3">Algorithm</th>
                      <th className="py-2 px-3">Best</th>
                      <th className="py-2 px-3">Average</th>
                      <th className="py-2 px-3">Worst</th>
                      <th className="py-2 px-3">Extra Space</th>
                      <th className="py-2 px-3">Stability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SORT_COMPLEXITY_ROWS.map((r) => (
                      <tr key={r.algorithm} className="bg-white">
                        <td className="py-2 px-3 font-semibold text-slate-950">{r.algorithm}</td>
                        <td className="py-2 px-3 font-mono text-emerald-700">{r.best}</td>
                        <td className="py-2 px-3 font-mono text-slate-800">{r.average}</td>
                        <td className="py-2 px-3 font-mono text-rose-700">{r.worst}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{r.space}</td>
                        <td className="py-2 px-3 text-slate-700">{r.stable}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {comparisonTab === 'files' && (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                      <th className="py-2 px-3">File Organization</th>
                      <th className="py-2 px-3">Random Point Search</th>
                      <th className="py-2 px-3">Ordered Range Listing</th>
                      <th className="py-2 px-3">Insert / Update</th>
                      <th className="py-2 px-3">Best Workload</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {FILE_ORG_COMPARISON_ROWS.map((r) => (
                      <tr key={r.org} className="bg-white">
                        <td className="py-2 px-3 font-semibold text-slate-950">{r.org}</td>
                        <td className="py-2 px-3 text-slate-700">{r.randomSearch}</td>
                        <td className="py-2 px-3 text-slate-700">{r.rangeListing}</td>
                        <td className="py-2 px-3 text-slate-700">{r.insertUpdate}</td>
                        <td className="py-2 px-3 text-slate-700">{r.bestUseCase}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          {/* Study Blocks */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
              <Clock className="h-4 w-4 text-violet-600" />
              <span>90-Minute COE 362 Revision Plan</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {COE362_STUDY_TIMELINE.map((blk) => (
                <div
                  key={blk.slot}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs space-y-1"
                >
                  <div className="font-mono font-bold text-violet-700">{blk.slot}</div>
                  <div className="font-bold text-slate-900">{blk.focus}</div>
                  <div className="text-slate-600">{blk.action}</div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
