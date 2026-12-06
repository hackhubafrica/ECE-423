import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
  INTEL_ISA_COMPARISON_ROWS,
  IO_MAPPING_COMPARISON_ROWS,
  MPU_MODULE_META,
  MPU_MODULES_BY_COURSE,
  MPU_SYLLABUS_TOPICS,
  MPU_TONIGHT_TIMELINE,
  PERIPHERAL_CHIP_ROWS,
  Z80_INT_MODE_ROWS,
  Z80_PIO_MODE_ROWS,
} from '../../data/mpuSyllabusData';
import { MPU_FLASHCARDS, MPU_INLINE_THEORY } from '../../data/mpuTheoryData';
import { MPU_WORKED_EXAMPLES } from '../../data/mpuPracticeData';
import { CourseId } from '../../types/ece433';
import { TopicJumpTarget } from '../../types/knowledgeGraph';
import { StudyRoadmap } from '../knowledge/StudyRoadmap';
import {
  MpuCourseCode,
  MpuLabType,
  MpuModule,
  MpuProgressState,
} from '../../types/microprocessor';
import {
  computeMpuWeakTopics,
  MPU_SOLVER_TO_SYLLABUS,
} from '../../utils/mpuWeakTopics';
import { CoursePrerequisitesPanel } from '../knowledge/CoursePrerequisitesPanel';
import { CourseRelationBanner } from '../knowledge/CourseRelationBanner';
import { TopicCrossLinks } from '../knowledge/TopicCrossLinks';

interface MpuStudySprintViewProps {
  course: MpuCourseCode;
  progress: MpuProgressState;
  onToggleTopic: (topicId: string) => void;
  onOpenLab: (lab: MpuLabType) => void;
  onOpenCalculator: (calcId?: string) => void;
  onOpenTheory: (subTab?: 'principles' | 'isa' | 'timeline' | 'essays') => void;
  onStartCatQuiz: () => void;
  onResolveQuizTopic: (questionIds: string[]) => void;
  onResolveSolverAttempt: (id: string) => void;
  onInspectTopic: (topicId: string) => void;
  onOpenKnowledgeGraph: () => void;
  onSwitchCourse: (course: CourseId) => void;
  jumpTarget?: TopicJumpTarget | null;
}

export const MpuStudySprintView: React.FC<MpuStudySprintViewProps> = ({
  course,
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
  const is382 = course === 'ece382';
  const accentBtn = is382
    ? 'bg-indigo-700 hover:bg-indigo-800 text-white'
    : 'bg-amber-700 hover:bg-amber-800 text-white';
  const accentText = is382 ? 'text-indigo-700 dark:text-indigo-300' : 'text-amber-700 dark:text-amber-300';
  const accentBar = is382 ? 'bg-indigo-600' : 'bg-amber-600';
  const accentHoverBorder = is382
    ? 'hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300'
    : 'hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300';

  const courseTopics = useMemo(
    () => MPU_SYLLABUS_TOPICS.filter((t) => t.course === course),
    [course]
  );
  const courseCards = useMemo(
    () => MPU_FLASHCARDS.filter((c) => c.course === course),
    [course]
  );
  const courseExamples = useMemo(
    () => MPU_WORKED_EXAMPLES.filter((e) => e.course === course),
    [course]
  );
  const courseModules = MPU_MODULES_BY_COURSE[course];

  const [sprintMode, setSprintMode] = useState<'roadmap' | 'prerequisites' | 'flashcards'>('roadmap');
  const [selectedModule, setSelectedModule] = useState<'all' | MpuModule>('all');
  const [comparisonTab, setComparisonTab] = useState<'io' | 'pio' | 'int' | 'chips' | 'intel'>(
    is382 ? 'io' : 'pio'
  );
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);
  const [expandedTheoryIds, setExpandedTheoryIds] = useState<Record<string, boolean>>({});
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>(() =>
    loadCoursePrereqChecks(course)
  );

  React.useEffect(() => {
    setCheckedPrereqs(loadCoursePrereqChecks(course));
    setSelectedModule('all');
    setComparisonTab(course === 'ece382' ? 'io' : 'pio');
  }, [course]);

  React.useEffect(() => {
    if (jumpTarget && jumpTarget.course === course) {
      setSprintMode('roadmap');
      setSelectedModule('all');
      setHighlightedTopicId(jumpTarget.topicId);
      const scrollTimer = window.setTimeout(() => {
        document
          .getElementById(`mpu-topic-${jumpTarget.topicId}`)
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
  }, [jumpTarget, course]);

  const togglePrereq = (id: string) => {
    setCheckedPrereqs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveCoursePrereqChecks(course, next);
      return next;
    });
  };

  const {
    weakQuizTopics,
    weakSolverItems,
    weakSyllabusIds,
    weakReasonsBySyllabusId,
  } = useMemo(() => computeMpuWeakTopics(course, progress), [course, progress]);

  const [deckScope, setDeckScope] = useState<'weak' | 'unmastered' | 'all'>(() =>
    weakSyllabusIds.size > 0 ? 'weak' : 'all'
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);

  const orderedCards = useMemo(() => {
    const byId = new Map(courseCards.map((c) => [c.id, c]));
    const baseList = shuffledIds
      ? shuffledIds.map((id) => byId.get(id)).filter((c): c is NonNullable<typeof c> => Boolean(c))
      : courseCards;
    return baseList.filter((c) => {
      if (deckScope === 'weak') return weakSyllabusIds.has(c.syllabusTopicId);
      if (deckScope === 'unmastered') return !progress.completedTopics.includes(c.syllabusTopicId);
      return true;
    });
  }, [courseCards, shuffledIds, deckScope, weakSyllabusIds, progress.completedTopics]);

  const safeCardIdx =
    orderedCards.length === 0 ? 0 : Math.min(cardIdx, orderedCards.length - 1);
  const currentCard = orderedCards[safeCardIdx];

  const totalTopics = courseTopics.length;
  const completedCount = progress.completedTopics.filter((id) =>
    courseTopics.some((t) => t.id === id)
  ).length;
  const masteryPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
  const latestAttempt = progress.quizAttempts[0];
  const totalWeakItems = weakQuizTopics.length + weakSolverItems.length;

  const filteredTopics =
    selectedModule === 'all'
      ? courseTopics
      : courseTopics.filter((t) => t.module === selectedModule);

  const focusTopic = (syllabusTopicId: string) => {
    setSprintMode('roadmap');
    setSelectedModule('all');
    setHighlightedTopicId(syllabusTopicId);
    window.setTimeout(() => {
      document
        .getElementById(`mpu-topic-${syllabusTopicId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  const openFlashcardsOnTopic = (syllabusTopicId?: string) => {
    setSprintMode('flashcards');
    if (syllabusTopicId) {
      setDeckScope('all');
      const idx = courseCards.findIndex((c) => c.syllabusTopicId === syllabusTopicId);
      if (idx >= 0) setCardIdx(idx);
      setIsFlipped(false);
    }
  };

  const defaultLab = is382 ? MpuLabType.Z80_STEPPER : MpuLabType.PIO_DECODER;
  const defaultCalc = is382 ? 'delay_loop' : 'io_decoder';

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>
                {is382
                  ? 'ECE 382 Microprocessor Systems & Assembly Language Programming (3 Units)'
                  : 'ECE 481 Microprocessor Interfacing & Applications (3 Units)'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {is382
                  ? 'CPU Buses & ALU · Word Flow · Z80 Assembly & Stack · Machine Cycles · 74LS138 & DMA'
                  : 'CAT II (Q1–Q4) & Past Exam (Q1–Q7) · Z80 PIO · 2732/74LS138 · IM 0–2 & Debounce · 8255/8253/ADC/Stepper'}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50 max-w-2xl">
              {is382
                ? 'Master Z80 architecture, instruction word flow, stack tracing, machine timing, and memory decoding'
                : 'Master Z80 PIO interfacing, 74LS138 decoding, interrupt vectors, NAND debouncing, and LSI peripherals'}
            </h1>

            <p className="text-sm md:text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
              {is382
                ? 'Run live Z80 assembly & stack traces (LD SP, 219AH), step internal PC/MAR/MDR/IR/ALU word flow, inspect M1 fetch vs Wait-State timing diagrams, and calculate 1-second delay loops.'
                : 'Covers every ECE 481 CAT II and Final Exam question: Port 1 polling & 1 s blink assembly, 74LS138 PIO decoding (84H–87H), 2732 EPROM, IM 0/1/2 + RST 30H (F7H), NAND latch debouncing, keypad→7-seg, and 8255/8253/ADC/Stepper benches.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenLab(defaultLab)}
                className={`cursor-pointer inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${accentBtn}`}
              >
                <Sliders className="h-4 w-4" />
                <span>{is382 ? 'Open Z80 & Bus Labs' : 'Open Interfacing Labs'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCalculator(defaultCalc)}
                className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
              >
                <Calculator className={`h-4 w-4 ${accentText}`} />
                <span>{is382 ? 'Timing & Stack Solvers' : 'CAT II & Exam Solvers'}</span>
              </button>
              <button
                type="button"
                onClick={onStartCatQuiz}
                className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 whitespace-nowrap shrink-0"
              >
                <PlayCircle className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>{is382 ? 'Take ECE 382 Quiz' : 'Take CAT II / Exam Sprint'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {is382 ? 'ECE 382 Readiness' : 'ECE 481 Readiness'}
              </span>
              <span className={`font-mono text-sm font-semibold tabular-nums ${accentText}`}>
                {masteryPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full transition-all duration-300 ${accentBar}`}
                style={{ width: `${masteryPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Topics</div>
                <div className="font-mono text-base font-semibold text-slate-950 dark:text-slate-50 tabular-nums">
                  {completedCount}/{totalTopics}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Problems</div>
                <div className="font-mono text-base font-semibold text-slate-950 dark:text-slate-50 tabular-nums">
                  {progress.masteredExamples.filter((id) => courseExamples.some((e) => e.id === id)).length}/
                  {courseExamples.length}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Last Quiz</div>
                <div className="font-mono text-base font-semibold text-slate-950 dark:text-slate-50 tabular-nums">
                  {latestAttempt
                    ? `${Math.round((latestAttempt.score / latestAttempt.total) * 100)}%`
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cross-Course Links & ECE 382 ↔ ECE 481 Bridge */}
      <CourseRelationBanner
        course={course}
        prereqCompletedCount={checkedPrereqs.length}
        prereqTotalCount={COURSE_PREREQUISITES[course].length}
        isPrereqActive={sprintMode === 'prerequisites'}
        onTogglePrereqTab={() =>
          setSprintMode((m) => (m === 'prerequisites' ? 'roadmap' : 'prerequisites'))
        }
        onOpenKnowledgeGraph={onOpenKnowledgeGraph}
        onInspectTopic={onInspectTopic}
        onSwitchCourse={onSwitchCourse}
      />

      {sprintMode === 'roadmap' && (
        <StudyRoadmap
          course={course}
          checkedPrereqs={checkedPrereqs}
          completedTopics={progress.completedTopics}
          quizAttemptsCount={progress.quizAttempts.length}
          latestQuizScorePct={
            latestAttempt ? Math.round((latestAttempt.score / latestAttempt.total) * 100) : null
          }
          weakSyllabusIds={Array.from(weakSyllabusIds)}
          weakCount={totalWeakItems}
          onTogglePrereq={togglePrereq}
          onOpenPrerequisites={() => setSprintMode('prerequisites')}
          onOpenLab={(lab) => onOpenLab(lab as MpuLabType)}
          onStartQuiz={onStartCatQuiz}
          onInspectTopic={onInspectTopic}
        />
      )}

      {/* Main Split: Syllabus Checklist / Flashcards + Weak Topics Sidebar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                {is382 ? 'ECE 382 Active Study Workspace' : 'ECE 481 Active Study Workspace'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between the {totalTopics}-topic syllabus checklist, prerequisites, or interactive flashcards.
              </p>
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setSprintMode('roadmap')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sprintMode === 'roadmap'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Checklist ({completedCount}/{totalTopics})</span>
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('prerequisites')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sprintMode === 'prerequisites'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span>Prerequisites ({checkedPrereqs.length}/{COURSE_PREREQUISITES[course].length})</span>
              </button>
              <button
                type="button"
                onClick={() => setSprintMode('flashcards')}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sprintMode === 'flashcards'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Flashcards ({courseCards.length})</span>
              </button>
            </div>
          </div>

          {sprintMode === 'prerequisites' ? (
            <CoursePrerequisitesPanel
              course={course}
              checkedIds={checkedPrereqs}
              onTogglePrereq={togglePrereq}
              onInspectTopic={onInspectTopic}
              onOpenLab={(lab) => onOpenLab(lab as MpuLabType)}
              onOpenTheory={() => onOpenTheory('principles')}
            />
          ) : sprintMode === 'flashcards' ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
                  {[
                    { id: 'weak', label: `Weak Focus (${weakSyllabusIds.size})` },
                    { id: 'unmastered', label: `Unmastered (${totalTopics - completedCount})` },
                    { id: 'all', label: `All (${courseCards.length})` },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setDeckScope(s.id as 'weak' | 'unmastered' | 'all');
                        setCardIdx(0);
                        setIsFlipped(false);
                      }}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        deckScope === s.id
                          ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShuffledIds([...courseCards.map((c) => c.id)].sort(() => Math.random() - 0.5));
                    setCardIdx(0);
                    setIsFlipped(false);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>

              {!currentCard ? (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-6 text-center space-y-2">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">No cards in this filter yet</p>
                  <button
                    type="button"
                    onClick={() => setDeckScope('all')}
                    className={`cursor-pointer mt-2 rounded-lg px-3.5 py-2 text-xs font-semibold ${accentBtn}`}
                  >
                    Show All Cards
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Card{' '}
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {safeCardIdx + 1} / {orderedCards.length}
                      </span>
                    </span>
                    <span>{MPU_MODULE_META[currentCard.module].shortTitle}</span>
                  </div>

                  {weakReasonsBySyllabusId[currentCard.syllabusTopicId] && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                      <strong>Flagged Weak Topic:</strong>{' '}
                      {weakReasonsBySyllabusId[currentCard.syllabusTopicId].join(' · ')}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsFlipped((f) => !f)}
                    className="cursor-pointer w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-6 text-left transition-colors hover:border-slate-300 dark:hover:border-slate-600 space-y-4 min-h-[240px] flex flex-col justify-between"
                  >
                    {!isFlipped ? (
                      <>
                        <div className="space-y-2">
                          <div className={`text-xs font-semibold ${accentText}`}>
                            {currentCard.title} · Front
                          </div>
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 font-mono text-base md:text-lg font-semibold text-slate-950 dark:text-slate-50">
                            {currentCard.formulaDisplay}
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 pt-1">
                            {currentCard.variableLegend.map((v) => (
                              <span key={v}>{v}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-300">{currentCard.promptQuestion}</span>
                          <span className={`font-semibold shrink-0 ml-3 ${accentText}`}>
                            Click to flip →
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-3">
                          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                            {currentCard.title} · Back
                          </div>
                          <div>
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Practical Application</div>
                            <p className="text-sm text-slate-900 dark:text-slate-100">{currentCard.practicalApplication}</p>
                          </div>
                          <div>
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">System Consequence</div>
                            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {currentCard.systemConsequence}
                            </p>
                          </div>
                          <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 p-2.5 text-xs text-amber-950 dark:text-amber-100">
                            <strong>Exam Trap:</strong> {currentCard.catTrap}
                          </div>
                        </div>
                        <div className={`text-xs font-semibold text-right pt-2 border-t border-slate-200 dark:border-slate-800 ${accentText}`}>
                          Click to flip back ↺
                        </div>
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCardIdx((i) => (i - 1 + orderedCards.length) % orderedCards.length);
                          setIsFlipped(false);
                        }}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCardIdx((i) => (i + 1) % orderedCards.length);
                          setIsFlipped(false);
                        }}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {currentCard.recommendedLab && (
                        <button
                          type="button"
                          onClick={() => onOpenLab(currentCard.recommendedLab!)}
                          className={`cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 ${accentHoverBorder}`}
                        >
                          Lab
                        </button>
                      )}
                      {currentCard.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(currentCard.recommendedCalc)}
                          className={`cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 ${accentHoverBorder}`}
                        >
                          Solver
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleTopic(currentCard.syllabusTopicId)}
                        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                          progress.completedTopics.includes(currentCard.syllabusTopicId)
                            ? 'bg-emerald-600 text-white'
                            : accentBtn
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {progress.completedTopics.includes(currentCard.syllabusTopicId)
                            ? 'Topic Mastered'
                            : 'Mark Mastered'}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Revision Sequence */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
                      {is382 ? 'ECE 382 Study Sequence' : 'ECE 481 CAT II & Final Exam Study Sequence'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {is382
                        ? 'Structured 100-minute sprint across buses, addressing, timing, and memory decoding.'
                        : 'High-yield 100-minute sprint covering CAT II (Q1–Q4) and Past Exam (Q1–Q7) patterns.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLab(MpuLabType.INTEL_X86_ISA)}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap ${accentHoverBorder}`}
                    >
                      <span>Intel x86 ISA Lab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLab(MpuLabType.ESP32_PERIPHERALS)}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap ${accentHoverBorder}`}
                    >
                      <span>ESP32 Lab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTheory('isa')}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap ${accentHoverBorder}`}
                    >
                      <BookOpen className={`h-3.5 w-3.5 ${accentText}`} />
                      <span>Instruction Set</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTheory('essays')}
                      className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap ${accentHoverBorder}`}
                    >
                      <span>Past Paper Essays</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {MPU_TONIGHT_TIMELINE[course].map((block) => (
                    <div
                      key={block.step}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-1.5"
                    >
                      <div className={`flex items-center gap-2 text-xs font-mono font-semibold ${accentText}`}>
                        <Clock className="h-3.5 w-3.5" />
                        <span>{block.minutes}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{block.step}</div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{block.focus}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete Syllabus Checklist */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
                      {is382 ? 'ECE 382 Syllabus Checklist' : 'ECE 481 Syllabus Checklist'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Check off topics as you master them or jump directly into Z80 labs and solvers.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
                    <button
                      type="button"
                      onClick={() => setSelectedModule('all')}
                      className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedModule === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      All ({totalTopics})
                    </button>
                    {courseModules.map((mod) => (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => setSelectedModule(mod)}
                        className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selectedModule === mod
                            ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {MPU_MODULE_META[mod].shortTitle}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                  {filteredTopics.map((topic) => {
                    const done = progress.completedTopics.includes(topic.id);
                    const theoryNote = MPU_INLINE_THEORY[topic.id];
                    const isTheoryOpen = Boolean(expandedTheoryIds[topic.id]);
                    const isHighlighted = highlightedTopicId === topic.id;
                    const isFlaggedWeak = weakSyllabusIds.has(topic.id);

                    return (
                      <div
                        key={topic.id}
                        id={`mpu-topic-${topic.id}`}
                        className={`py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all ${
                          isHighlighted
                            ? is382
                              ? 'bg-indigo-50/85 dark:bg-indigo-950/45 -mx-3 px-3 rounded-lg ring-2 ring-inset ring-indigo-500 dark:ring-indigo-400'
                              : 'bg-amber-50/85 dark:bg-amber-950/40 -mx-3 px-3 rounded-lg ring-2 ring-inset ring-amber-500 dark:ring-amber-400'
                            : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleTopic(topic.id)}
                            aria-label={`Mark ${topic.title} as mastered`}
                            className="cursor-pointer mt-0.5 shrink-0"
                          >
                            {done ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-300 hover:text-slate-500" />
                            )}
                          </button>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{MPU_MODULE_META[topic.module].shortTitle}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  topic.catPriority === 'Exam Core' || topic.catPriority === 'Critical'
                                    ? 'font-semibold text-amber-700 dark:text-amber-300'
                                    : 'font-medium text-slate-600 dark:text-slate-400'
                                }
                              >
                                {topic.catPriority}
                              </span>
                              {isFlaggedWeak && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-amber-700 dark:text-amber-300">Needs Review</span>
                                </>
                              )}
                            </div>

                            <h3
                              className={`text-sm font-semibold ${
                                done ? 'text-slate-500 dark:text-slate-400 line-through' : 'text-slate-950 dark:text-slate-50'
                              }`}
                            >
                              {topic.title}
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
                              {topic.summary}
                            </p>
                            {topic.keyFormula && (
                              <div className={`pt-0.5 font-mono text-xs ${accentText}`}>
                                {topic.keyFormula}
                              </div>
                            )}
                            <TopicCrossLinks topicId={topic.id} onInspectTopic={onInspectTopic} />

                            {theoryNote && (
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedTheoryIds((prev) => ({
                                      ...prev,
                                      [topic.id]: !prev[topic.id],
                                    }))
                                  }
                                  className={`cursor-pointer inline-flex items-center gap-1 text-xs font-medium ${accentText}`}
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                  <span>{isTheoryOpen ? 'Hide Exam Note' : 'Key Law & Exam Tip'}</span>
                                  {isTheoryOpen ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>
                                {isTheoryOpen && (
                                  <div className="mt-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 space-y-1 text-xs text-slate-700 dark:text-slate-300 max-w-2xl">
                                    <p>
                                      <strong className="text-slate-900 dark:text-slate-100">Intuition:</strong> {theoryNote.intuition}
                                    </p>
                                    <p className="font-mono text-slate-900 dark:text-slate-100">{theoryNote.keyLaw}</p>
                                    <p className="text-amber-800 dark:text-amber-300">
                                      <strong>Exam Tip:</strong> {theoryNote.examTip}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-8 lg:pl-0 shrink-0">
                          {topic.recommendedLab && (
                            <button
                              type="button"
                              onClick={() => onOpenLab(topic.recommendedLab!)}
                              className={`cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 ${accentHoverBorder}`}
                            >
                              <span>Lab</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          {topic.recommendedCalc && (
                            <button
                              type="button"
                              onClick={() => onOpenCalculator(topic.recommendedCalc)}
                              className={`cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 ${accentHoverBorder}`}
                            >
                              <span>Solver</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Weak Topics Sidebar */}
        <aside
          aria-label="Weak Topics Sidebar"
          className="lg:col-span-4 lg:sticky lg:top-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">Weak Topics</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Aggregated from missed quizzes &amp; flagged solver checks
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold shrink-0 ${
                totalWeakItems > 0
                  ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {totalWeakItems > 0 ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span className="font-mono tabular-nums">{totalWeakItems} Flagged</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Module Quiz Accuracy</span>
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {progress.quizAttempts.length} attempt(s)
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 divide-y divide-slate-200 dark:divide-slate-800">
              {courseModules.map((mod) => {
                let cor = 0;
                let tot = 0;
                progress.quizAttempts.forEach((a) => {
                  cor += a.moduleBreakdown[mod]?.correct || 0;
                  tot += a.moduleBreakdown[mod]?.total || 0;
                });
                const pct = tot > 0 ? Math.round((cor / tot) * 100) : null;
                return (
                  <div key={mod} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {MPU_MODULE_META[mod].shortTitle}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        pct === null
                          ? 'text-slate-400 dark:text-slate-500'
                          : pct < 70
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {pct === null ? '—' : `${pct}% (${cor}/${tot})`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {totalWeakItems === 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2.5 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                No weak {is382 ? 'ECE 382' : 'ECE 481'} topics flagged yet
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Run a timed quiz or flag tough questions inside Solver &amp; Theory to queue targeted remediation here.
              </p>
              <button
                type="button"
                onClick={onStartCatQuiz}
                className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${accentBtn}`}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>Run Diagnostic Quiz</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {weakQuizTopics.map((item) => (
                <div key={item.topic} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        Missed {item.missCount}× · {MPU_MODULE_META[item.module].shortTitle}
                      </div>
                      <button
                        type="button"
                        onClick={() => item.syllabusTopicId && focusTopic(item.syllabusTopicId)}
                        className="cursor-pointer text-left text-xs font-bold text-slate-950 dark:text-slate-50"
                      >
                        {item.topic}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onResolveQuizTopic(item.questionIds)}
                      title="Dismiss resolved item"
                      className="cursor-pointer rounded p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.syllabusTopicId && (
                      <button
                        type="button"
                        onClick={() => openFlashcardsOnTopic(item.syllabusTopicId)}
                        className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                      >
                        Flashcard
                      </button>
                    )}
                    {item.recommendedLab && (
                      <button
                        type="button"
                        onClick={() => onOpenLab(item.recommendedLab!)}
                        className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                      >
                        Lab
                      </button>
                    )}
                    {item.recommendedCalc && (
                      <button
                        type="button"
                        onClick={() => onOpenCalculator(item.recommendedCalc)}
                        className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                      >
                        Solver
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {weakSolverItems.map((item) => {
                const sid = item.recommendedCalc
                  ? MPU_SOLVER_TO_SYLLABUS[course][item.recommendedCalc]
                  : undefined;
                return (
                  <div key={item.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          Flagged {item.failCount}× · {item.source}
                        </div>
                        <div className="text-xs font-bold text-slate-950 dark:text-slate-50">{item.title}</div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.lastReason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onResolveSolverAttempt(item.id)}
                        className="cursor-pointer rounded p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sid && (
                        <button
                          type="button"
                          onClick={() => focusTopic(sid)}
                          className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                        >
                          Syllabus
                        </button>
                      )}
                      {item.recommendedCalc && (
                        <button
                          type="button"
                          onClick={() => onOpenCalculator(item.recommendedCalc)}
                          className="cursor-pointer rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                        >
                          Retry Solver
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => openFlashcardsOnTopic()}
            className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 ${accentHoverBorder}`}
          >
            <RotateCcw className={`h-3.5 w-3.5 ${accentText}`} />
            <span>Drill Weak Topics in Flashcards</span>
          </button>
        </aside>
      </section>

      {/* High-Yield Comparison Matrices */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-50">
              High-Yield Z80 &amp; Interfacing Comparison Tables
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quick-reference exam matrices for I/O mapping, Z80 PIO modes, interrupt vectors, and LSI chips.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'io', label: 'Memory vs Peripheral I/O' },
              { id: 'pio', label: 'Z80 PIO Modes 0–3' },
              { id: 'int', label: 'NMI & IM 0/1/2' },
              { id: 'chips', label: 'PIO / 8255 / 8253 / 8279 / 8251' },
              { id: 'intel', label: 'Intel ISA (8086 → 8th Gen) & ESP32' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  setComparisonTab(t.id as 'io' | 'pio' | 'int' | 'chips' | 'intel')
                }
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  comparisonTab === t.id
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {comparisonTab === 'io' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Feature</th>
                  <th className="py-2.5 pr-4 font-semibold">Memory-Mapped I/O</th>
                  <th className="py-2.5 font-semibold">Peripheral-Mapped (Isolated) I/O</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {IO_MAPPING_COMPARISON_ROWS.map((r) => (
                  <tr key={r.feature}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-950 dark:text-slate-50">{r.feature}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{r.memMapped}</td>
                    <td className="py-2.5 font-mono text-slate-700 dark:text-slate-300">{r.peripheralMapped}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {comparisonTab === 'pio' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Mode</th>
                  <th className="py-2.5 pr-4 font-semibold">Function</th>
                  <th className="py-2.5 pr-4 font-semibold">Control Word</th>
                  <th className="py-2.5 pr-4 font-semibold">Handshake Signals</th>
                  <th className="py-2.5 font-semibold">Ports</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Z80_PIO_MODE_ROWS.map((r) => (
                  <tr key={r.mode}>
                    <td className="py-2.5 pr-4 font-bold text-slate-950 dark:text-slate-50">{r.mode}</td>
                    <td className="py-2.5 pr-4 font-semibold text-amber-800 dark:text-amber-300">{r.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-800 dark:text-slate-200">{r.controlWord}</td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{r.handshake}</td>
                    <td className="py-2.5 text-slate-700 dark:text-slate-300">{r.ports}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {comparisonTab === 'int' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Interrupt / Mode</th>
                  <th className="py-2.5 pr-4 font-semibold">Maskability</th>
                  <th className="py-2.5 pr-4 font-semibold">Trigger</th>
                  <th className="py-2.5 font-semibold">Vectoring Mechanism</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Z80_INT_MODE_ROWS.map((r) => (
                  <tr key={r.mode}>
                    <td className="py-2.5 pr-4 font-bold text-slate-950 dark:text-slate-50">{r.mode}</td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{r.maskable}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{r.trigger}</td>
                    <td className="py-2.5 text-slate-700 dark:text-slate-300">{r.vectorTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {comparisonTab === 'chips' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">IC</th>
                  <th className="py-2.5 pr-4 font-semibold">Role</th>
                  <th className="py-2.5 pr-4 font-semibold">Select Pins</th>
                  <th className="py-2.5 font-semibold">Exam Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PERIPHERAL_CHIP_ROWS.map((r) => (
                  <tr key={r.chip}>
                    <td className="py-2.5 pr-4 font-bold text-slate-950 dark:text-slate-50">{r.chip}</td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{r.role}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{r.selectPins}</td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-400">{r.highlight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {comparisonTab === 'intel' && (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Architecture</th>
                  <th className="py-2.5 pr-4 font-semibold">Width &amp; Address</th>
                  <th className="py-2.5 pr-4 font-semibold">Addressing / MMU</th>
                  <th className="py-2.5 pr-4 font-semibold">I/O Model</th>
                  <th className="py-2.5 font-semibold">Lab Suitability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {INTEL_ISA_COMPARISON_ROWS.map((r) => (
                  <tr key={r.chip}>
                    <td className="py-2.5 pr-4 font-bold text-slate-950 dark:text-slate-50">{r.chip}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700 dark:text-slate-300">{r.wordAndAddr}</td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{r.modeAndMmu}</td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">{r.ioAccess}</td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-400">{r.labRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
