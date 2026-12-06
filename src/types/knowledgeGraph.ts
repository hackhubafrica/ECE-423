import { CourseId } from './ece433';

export type EngineeringTrack =
  | 'Hardware & Embedded'
  | 'Software & CS'
  | 'Waves & Comms'
  | 'Control & Power'
  | 'Math & Physics Core';

export interface CoursePrerequisiteStage {
  id: string;
  stageNumber: string;
  title: string;
  priorCourses: string;
  unlocksLabel: string;
  coreSkills: string[];
  essentialIdentities: string[];
  whyRequired: string;
  recommendedLab?: string;
  linkedTopicIds?: string[];
}

export interface CourseConnectionBridge {
  course: CourseId;
  relationType: 'prerequisite' | 'follow_on' | 'related';
  badgeLabel: string;
  bridgeSummary: string;
  bridgeTopicIds: string[];
}

export interface CourseRelationMeta {
  course: CourseId;
  code: string;
  title: string;
  shortName: string;
  track: EngineeringTrack;
  accentHex: string;
  accentBadgeClass: string;
  accentButtonClass: string;
  upstream: CourseConnectionBridge[];
  downstream: CourseConnectionBridge[];
  sibling: CourseConnectionBridge[];
}

export interface KnowledgeTopicNode {
  id: string;
  course: CourseId | 'foundation';
  courseCode: string;
  track: EngineeringTrack;
  moduleLabel: string;
  title: string;
  keyFormula?: string;
  summary: string;
  domElementId?: string;
  recommendedLab?: string;
  recommendedCalc?: string;
  requiresIds: string[];
  seeAlsoIds: string[];
}

export interface TopicJumpTarget {
  course: CourseId;
  topicId: string;
  nonce: number;
}

export interface SearchHighlightTarget {
  course: CourseId;
  targetId: string;
  nonce: number;
}
