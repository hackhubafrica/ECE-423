import { getGlobalSearchItems } from '../data/globalSearchData';
import {
  COURSE_PREREQUISITES,
  COURSE_RELATIONS,
  KNOWLEDGE_NODES,
  KNOWLEDGE_NODE_MAP,
} from '../data/knowledgeGraphData';
import { CourseId } from '../types/ece433';
import { CoursePrerequisiteStage, KnowledgeTopicNode } from '../types/knowledgeGraph';

export interface RoadmapStageProgress {
  stage: CoursePrerequisiteStage;
  isReady: boolean;
  linkedCourseTopics: KnowledgeTopicNode[];
  linkedExternalTopics: KnowledgeTopicNode[];
  masteredLinkedCount: number;
  stageProgressPct: number;
  recommendedLabId?: string;
  recommendedLabTitle?: string;
}

export interface RoadmapRecommendation {
  kind: 'lab' | 'quiz';
  categoryLabel: string;
  title: string;
  reason: string;
  ctaLabel: string;
  labId?: string;
  labTitle?: string;
  focusTopics: KnowledgeTopicNode[];
  secondaryAction: {
    kind: 'lab' | 'quiz';
    label: string;
    labId?: string;
  };
}

export interface StudyRoadmapSummary {
  course: CourseId;
  courseCode: string;
  courseTitle: string;
  accentBadgeClass: string;
  accentButtonClass: string;
  stages: RoadmapStageProgress[];
  prereqReadyCount: number;
  prereqTotalCount: number;
  prereqPct: number;
  topicMasteredCount: number;
  topicTotalCount: number;
  topicPct: number;
  overallPathPct: number;
  unlockedTopicCount: number;
  latestQuizScorePct: number | null;
  quizAttemptsCount: number;
  recommendation: RoadmapRecommendation;
}

export interface BuildStudyRoadmapInput {
  course: CourseId;
  checkedPrereqs: string[];
  completedTopics: string[];
  quizAttemptsCount: number;
  latestQuizScorePct: number | null;
  weakSyllabusIds?: string[];
  weakCount?: number;
}

function formatFallbackLabTitle(labId: string): string {
  if (labId === 'emt_state_est') {
    return 'EMS WLS State Estimation & Dommel EMT Lab';
  }
  return labId
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') + ' Lab';
}

export function buildStudyRoadmap(input: BuildStudyRoadmapInput): StudyRoadmapSummary {
  const {
    course,
    checkedPrereqs,
    completedTopics,
    quizAttemptsCount,
    latestQuizScorePct,
    weakSyllabusIds = [],
    weakCount = 0,
  } = input;

  const meta = COURSE_RELATIONS[course];
  const rawStages = COURSE_PREREQUISITES[course] ?? [];
  const checkedSet = new Set(checkedPrereqs);
  const completedSet = new Set(completedTopics);
  const weakSet = new Set(weakSyllabusIds);

  const courseTopics = KNOWLEDGE_NODES.filter((node) => node.course === course);
  const courseLabItems = getGlobalSearchItems().filter(
    (item) => item.category === 'lab' && item.course === course
  );

  const resolveLabTitle = (labId?: string): string | undefined => {
    if (!labId) return undefined;
    if (labId === 'emt_state_est') {
      return 'EMS WLS State Estimation & Dommel EMT Lab';
    }
    const found = courseLabItems.find(
      (item) => item.targetId === labId || item.benchSimId === labId
    );
    return found ? found.title : formatFallbackLabTitle(labId);
  };

  const stages: RoadmapStageProgress[] = rawStages.map((stage) => {
    const isReady = checkedSet.has(stage.id);
    const allLinked = (stage.linkedTopicIds ?? [])
      .map((id) => KNOWLEDGE_NODE_MAP[id])
      .filter((n): n is KnowledgeTopicNode => Boolean(n));
    const linkedCourseTopics = allLinked.filter((n) => n.course === course);
    const linkedExternalTopics = allLinked.filter((n) => n.course !== course);
    const masteredLinkedCount = linkedCourseTopics.filter((n) =>
      completedSet.has(n.id)
    ).length;

    const stageProgressPct =
      linkedCourseTopics.length > 0
        ? Math.round(
            ((masteredLinkedCount + (isReady ? 1 : 0)) /
              (linkedCourseTopics.length + 1)) *
              100
          )
        : isReady
        ? 100
        : 0;

    return {
      stage,
      isReady,
      linkedCourseTopics,
      linkedExternalTopics,
      masteredLinkedCount,
      stageProgressPct,
      recommendedLabId: stage.recommendedLab,
      recommendedLabTitle: resolveLabTitle(stage.recommendedLab),
    };
  });

  const prereqReadyCount = stages.filter((s) => s.isReady).length;
  const prereqTotalCount = stages.length;
  const prereqPct =
    prereqTotalCount > 0
      ? Math.round((prereqReadyCount / prereqTotalCount) * 100)
      : 100;

  const masteredNodes = courseTopics.filter((n) => completedSet.has(n.id));
  const topicMasteredCount = masteredNodes.length;
  const topicTotalCount = courseTopics.length;
  const topicPct =
    topicTotalCount > 0
      ? Math.round((topicMasteredCount / topicTotalCount) * 100)
      : 0;

  const overallDenom = Math.max(1, prereqTotalCount + topicTotalCount);
  const overallPathPct = Math.round(
    ((prereqReadyCount + topicMasteredCount) / overallDenom) * 100
  );

  // Topics whose in-course dependencies are already mastered
  const unmasteredTopics = courseTopics.filter((n) => !completedSet.has(n.id));
  const unlockedUnmasteredTopics = unmasteredTopics.filter((n) => {
    const inCourseReqs = n.requiresIds.filter(
      (reqId) => KNOWLEDGE_NODE_MAP[reqId]?.course === course
    );
    return inCourseReqs.every((reqId) => completedSet.has(reqId));
  });

  const unlockedTopicCount = courseTopics.filter((n) => {
    if (completedSet.has(n.id)) return true;
    const inCourseReqs = n.requiresIds.filter(
      (reqId) => KNOWLEDGE_NODE_MAP[reqId]?.course === course
    );
    return inCourseReqs.every((reqId) => completedSet.has(reqId));
  }).length;

  const weakTopicNodes = courseTopics.filter((n) => weakSet.has(n.id));
  const effectiveWeakCount = Math.max(weakCount, weakTopicNodes.length);

  const firstWeakWithLab = weakTopicNodes.find((n) => Boolean(n.recommendedLab));
  const firstUnlockedWithLab =
    unlockedUnmasteredTopics.find((n) => Boolean(n.recommendedLab)) ??
    unmasteredTopics.find((n) => Boolean(n.recommendedLab));
  const firstUncheckedStage = stages.find((s) => !s.isReady);

  const fallbackLabId =
    firstUnlockedWithLab?.recommendedLab ??
    firstUncheckedStage?.recommendedLabId ??
    stages[0]?.recommendedLabId ??
    courseLabItems[0]?.targetId;
  const fallbackLabTitle = resolveLabTitle(fallbackLabId);

  const masteredAnchorTitle =
    masteredNodes.length > 0
      ? masteredNodes[masteredNodes.length - 1].title
      : null;

  let recommendation: RoadmapRecommendation;

  if (topicPct >= 85 || unmasteredTopics.length === 0) {
    if (
      quizAttemptsCount === 0 ||
      (latestQuizScorePct !== null && latestQuizScorePct < 80)
    ) {
      recommendation = {
        kind: 'quiz',
        categoryLabel: 'Next Best Quiz',
        title: `Timed ${meta.code} Readiness Benchmark`,
        reason:
          quizAttemptsCount === 0
            ? `You have mastered ${topicMasteredCount} of ${topicTotalCount} syllabus topics (${topicPct}%). Run a timed CAT sprint to lock in recall under exam pressure.`
            : `You have mastered ${topicMasteredCount} of ${topicTotalCount} syllabus topics (${topicPct}%), and your last quiz scored ${latestQuizScorePct}%. Retake the timed sprint to push past 80%.`,
        ctaLabel: 'Start Timed CAT Quiz',
        focusTopics:
          weakTopicNodes.length > 0
            ? weakTopicNodes.slice(0, 3)
            : courseTopics.slice(-3),
        secondaryAction: {
          kind: 'lab',
          label: fallbackLabTitle ? `Open ${fallbackLabTitle}` : 'Open Course Lab',
          labId: fallbackLabId,
        },
      };
    } else if (effectiveWeakCount > 0 && firstWeakWithLab) {
      const labTitle = resolveLabTitle(firstWeakWithLab.recommendedLab)!;
      recommendation = {
        kind: 'lab',
        categoryLabel: 'Next Best Lab',
        title: labTitle,
        reason: `You are at ${topicPct}% syllabus mastery with a ${latestQuizScorePct}% quiz score, but ${effectiveWeakCount} flagged weak item(s) point to ${firstWeakWithLab.title}. Drill this lab to clear them.`,
        ctaLabel: 'Launch Recommended Lab',
        labId: firstWeakWithLab.recommendedLab,
        labTitle,
        focusTopics: weakTopicNodes.slice(0, 3),
        secondaryAction: {
          kind: 'quiz',
          label: 'Retake Timed CAT Quiz',
        },
      };
    } else {
      recommendation = {
        kind: 'quiz',
        categoryLabel: 'Next Best Quiz',
        title: `${meta.code} Mastery Verification Sprint`,
        reason: `Strong standing: ${topicMasteredCount}/${topicTotalCount} topics mastered, ${prereqReadyCount}/${prereqTotalCount} prerequisite stages checked, and ${latestQuizScorePct}% latest quiz score. Stay sharp with another timed drill.`,
        ctaLabel: 'Start Timed CAT Quiz',
        focusTopics: courseTopics.slice(-3),
        secondaryAction: {
          kind: 'lab',
          label: fallbackLabTitle ? `Practice ${fallbackLabTitle}` : 'Open Lab',
          labId: fallbackLabId,
        },
      };
    }
  } else if (effectiveWeakCount > 0) {
    if (firstWeakWithLab) {
      const labTitle = resolveLabTitle(firstWeakWithLab.recommendedLab)!;
      recommendation = {
        kind: 'lab',
        categoryLabel: 'Next Best Lab',
        title: labTitle,
        reason: `Targeted remediation: ${effectiveWeakCount} flagged weak item(s) link directly to ${firstWeakWithLab.title}. Inspect the interactive parameters in this lab before re-quizzing.`,
        ctaLabel: 'Launch Remediation Lab',
        labId: firstWeakWithLab.recommendedLab,
        labTitle,
        focusTopics: weakTopicNodes.slice(0, 3),
        secondaryAction: {
          kind: 'quiz',
          label: 'Retest in Timed CAT Quiz',
        },
      };
    } else {
      recommendation = {
        kind: 'quiz',
        categoryLabel: 'Next Best Quiz',
        title: `Clear ${effectiveWeakCount} Flagged Weak Topic(s)`,
        reason: `You have ${effectiveWeakCount} active item(s) in your weak-topic queue alongside ${topicMasteredCount}/${topicTotalCount} mastered topics. Run a timed quiz round to validate fixes.`,
        ctaLabel: 'Start Timed CAT Quiz',
        focusTopics:
          weakTopicNodes.length > 0
            ? weakTopicNodes.slice(0, 3)
            : unlockedUnmasteredTopics.slice(0, 3),
        secondaryAction: {
          kind: 'lab',
          label: fallbackLabTitle ? `Open ${fallbackLabTitle}` : 'Open Course Lab',
          labId: fallbackLabId,
        },
      };
    }
  } else if (
    topicMasteredCount >= Math.max(3, Math.ceil(topicTotalCount * 0.45)) &&
    (quizAttemptsCount === 0 || (latestQuizScorePct !== null && latestQuizScorePct < 70))
  ) {
    recommendation = {
      kind: 'quiz',
      categoryLabel: 'Next Best Quiz',
      title: `${meta.code} Mid-Syllabus Checkpoint Quiz`,
      reason:
        quizAttemptsCount === 0
          ? `You've mastered ${topicMasteredCount} of ${topicTotalCount} topics (${topicPct}%), including ${masteredAnchorTitle ?? 'core fundamentals'}, without a recorded quiz yet. Benchmark your retention now.`
          : `You've mastered ${topicMasteredCount} of ${topicTotalCount} topics (${topicPct}%), while your last quiz was ${latestQuizScorePct}%. Run a timed checkpoint before moving to later modules.`,
      ctaLabel: 'Start Checkpoint Quiz',
      focusTopics: unlockedUnmasteredTopics.slice(0, 3),
      secondaryAction: {
        kind: 'lab',
        label: fallbackLabTitle ? `Open ${fallbackLabTitle}` : 'Open Next Lab',
        labId: fallbackLabId,
      },
    };
  } else if (
    prereqReadyCount === 0 &&
    topicMasteredCount === 0 &&
    firstUncheckedStage?.recommendedLabId
  ) {
    const stageLabTitle = firstUncheckedStage.recommendedLabTitle!;
    recommendation = {
      kind: 'lab',
      categoryLabel: 'Next Best Lab',
      title: stageLabTitle,
      reason: `Begin with Stage ${firstUncheckedStage.stage.stageNumber} (${firstUncheckedStage.stage.title}) to confirm your ${firstUncheckedStage.stage.priorCourses} foundation and unlock ${firstUncheckedStage.stage.unlocksLabel}.`,
      ctaLabel: 'Start Foundation Lab',
      labId: firstUncheckedStage.recommendedLabId,
      labTitle: stageLabTitle,
      focusTopics: firstUncheckedStage.linkedCourseTopics.slice(0, 3),
      secondaryAction: {
        kind: 'quiz',
        label: 'Try Diagnostic CAT Quiz',
      },
    };
  } else if (firstUnlockedWithLab?.recommendedLab) {
    const labTitle = resolveLabTitle(firstUnlockedWithLab.recommendedLab)!;
    const reqTitles = firstUnlockedWithLab.requiresIds
      .filter((id) => completedSet.has(id) && KNOWLEDGE_NODE_MAP[id])
      .map((id) => KNOWLEDGE_NODE_MAP[id].title);
    const anchor =
      reqTitles.length > 0
        ? reqTitles[0]
        : masteredAnchorTitle ?? 'prerequisite concepts';

    recommendation = {
      kind: 'lab',
      categoryLabel: 'Next Best Lab',
      title: labTitle,
      reason:
        topicMasteredCount > 0
          ? `Building on ${anchor} (${topicMasteredCount}/${topicTotalCount} mastered), ${firstUnlockedWithLab.title} is unlocked next. Explore it interactively in ${labTitle}.`
          : `${firstUnlockedWithLab.title} is ready to practice. Pair the syllabus derivation with live parameter sweeps in ${labTitle}.`,
      ctaLabel: 'Launch Recommended Lab',
      labId: firstUnlockedWithLab.recommendedLab,
      labTitle,
      focusTopics: [
        firstUnlockedWithLab,
        ...unlockedUnmasteredTopics
          .filter((n) => n.id !== firstUnlockedWithLab.id)
          .slice(0, 2),
      ],
      secondaryAction: {
        kind: 'quiz',
        label: 'Take Timed CAT Quiz',
      },
    };
  } else {
    recommendation = {
      kind: 'quiz',
      categoryLabel: 'Next Best Quiz',
      title: `${meta.code} Timed CAT Practice`,
      reason: `You have ${topicMasteredCount}/${topicTotalCount} topics mastered and ${prereqReadyCount}/${prereqTotalCount} prerequisite stages checked. Test your pacing in a timed quiz.`,
      ctaLabel: 'Start Timed CAT Quiz',
      focusTopics: unmasteredTopics.slice(0, 3),
      secondaryAction: {
        kind: 'lab',
        label: fallbackLabTitle ? `Open ${fallbackLabTitle}` : 'Open Course Lab',
        labId: fallbackLabId,
      },
    };
  }

  return {
    course,
    courseCode: meta.code,
    courseTitle: meta.title,
    accentBadgeClass: meta.accentBadgeClass,
    accentButtonClass: meta.accentButtonClass,
    stages,
    prereqReadyCount,
    prereqTotalCount,
    prereqPct,
    topicMasteredCount,
    topicTotalCount,
    topicPct,
    overallPathPct,
    unlockedTopicCount,
    latestQuizScorePct,
    quizAttemptsCount,
    recommendation,
  };
}
