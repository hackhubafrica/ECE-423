export enum OopModule {
  ABSTRACTION_MODULARITY = 'abstraction_modularity',
  OBJECTS_CLASSES_ENCAP = 'objects_classes_encap',
  INHERITANCE_POLY = 'inheritance_poly',
  MULTI_LANGUAGE_OOP = 'multi_language_oop',
  WINDOWS_SE_APPS = 'windows_se_apps',
}

export enum OopLabType {
  CLASS_ENCAPSULATION = 'class_encapsulation',
  INHERITANCE_VTABLE = 'inheritance_vtable',
  WINDOWS_EVENT_LOOP = 'windows_event_loop',
  SE_UML_SOLID = 'se_uml_solid',
}

export interface OopSyllabusTopic {
  id: string;
  module: OopModule;
  title: string;
  keyFormula?: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  summary: string;
  recommendedLab?: OopLabType;
  recommendedCalc?: string;
}

export interface OopPrinciple {
  id: string;
  module: OopModule;
  title: string;
  plainEnglishIntuition: string;
  mechanism: string;
  languageNote: string;
  commonMisconception: string;
  pioneerHighlight: string;
  recommendedLab?: OopLabType;
  recommendedCalc?: string;
}

export interface OopMilestone {
  id: string;
  year: string;
  yearNumeric: number;
  era: '1960s–1970s' | '1980s–1990s' | '2000s–Modern';
  module: OopModule;
  pioneer: string;
  affiliation: string;
  breakthrough: string;
  storyAndContext: string;
  coe363Connection: string;
  recommendedLab?: OopLabType;
}

export interface OopEssayPrompt {
  id: string;
  module: OopModule;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  title: string;
  question: string;
  marksGuide: string;
  keyPoints: string[];
  modelAnswer: string;
  recommendedLab?: OopLabType;
}

export interface OopFlashcard {
  id: string;
  syllabusTopicId: string;
  module: OopModule;
  title: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  formulaDisplay: string;
  variableLegend: string[];
  promptQuestion: string;
  practicalApplication: string;
  architectureConsequence: string;
  examTrap: string;
  recommendedLab?: OopLabType;
  recommendedCalc?: string;
}

export interface OopWorkedExample {
  id: string;
  module: OopModule;
  title: string;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  problemStatement: string;
  given: string[];
  find: string[];
  governingPrinciples: string[];
  steps: {
    label: string;
    calculation: string;
    note?: string;
  }[];
  finalAnswer: string;
  examTrap: string;
}

export interface OopQuizQuestion {
  id: string;
  module: OopModule;
  topic: string;
  catHighYield: boolean;
  difficulty: 'Standard' | 'Analytical';
  question: string;
  options: string[];
  correctIndex: number;
  formulaHint: string;
  explanation: string;
}

export interface OopMissedTopic {
  questionId: string;
  topic: string;
  module: OopModule;
}

export interface OopFailedAttempt {
  id: string;
  title: string;
  module: OopModule;
  source: 'calculator' | 'example' | 'essay';
  recommendedCalc?: string;
  recommendedLab?: OopLabType;
  failCount: number;
  lastFailedAt: number;
  lastReason: string;
}

export interface OopQuizAttempt {
  id: string;
  mode: 'cat_sprint' | 'core_oop_drill' | 'langs_windows_drill' | 'full_exam';
  timestamp: number;
  score: number;
  total: number;
  durationSeconds: number;
  moduleBreakdown: Record<OopModule, { correct: number; total: number }>;
  missedTopics?: OopMissedTopic[];
  correctQuestionIds?: string[];
}

export interface OopProgressState {
  completedTopics: string[];
  masteredExamples: string[];
  masteredEssays: string[];
  quizAttempts: OopQuizAttempt[];
  failedSolverAttempts: OopFailedAttempt[];
  resolvedWeakQuizIds: string[];
}
