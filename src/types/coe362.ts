export enum DsaModule {
  ALGORITHMS_ADT = 'algorithms_adt',
  LINKED_STRUCTURES = 'linked_structures',
  GRAPHS_SEARCH_SORT = 'graphs_search_sort',
  MEMORY_MANAGEMENT = 'memory_management',
  FILE_HANDLING_DB = 'file_handling_db',
}

export enum DsaLabType {
  LINKED_LIST_MULTI = 'linked_list_multi',
  GRAPH_TRAVERSAL = 'graph_traversal',
  SORT_SEARCH = 'sort_search',
  MEMORY_ALLOCATOR = 'memory_allocator',
  FILE_HANDLING = 'file_handling',
}

export interface DsaSyllabusTopic {
  id: string;
  module: DsaModule;
  title: string;
  keyFormula?: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  summary: string;
  recommendedLab?: DsaLabType;
  recommendedCalc?: string;
}

export interface DsaPrinciple {
  id: string;
  module: DsaModule;
  title: string;
  plainEnglishIntuition: string;
  mechanism: string;
  javaCppNote: string;
  commonMisconception: string;
  pioneerHighlight: string;
  recommendedLab?: DsaLabType;
  recommendedCalc?: string;
}

export interface DsaMilestone {
  id: string;
  year: string;
  yearNumeric: number;
  era: '1940s–1950s' | '1960s–1970s' | '1980s–Modern';
  module: DsaModule;
  pioneer: string;
  affiliation: string;
  breakthrough: string;
  storyAndContext: string;
  coe362Connection: string;
  recommendedLab?: DsaLabType;
}

export interface DsaEssayPrompt {
  id: string;
  module: DsaModule;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  title: string;
  question: string;
  marksGuide: string;
  keyPoints: string[];
  modelAnswer: string;
  recommendedLab?: DsaLabType;
}

export interface DsaFlashcard {
  id: string;
  syllabusTopicId: string;
  module: DsaModule;
  title: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  formulaDisplay: string;
  variableLegend: string[];
  promptQuestion: string;
  practicalApplication: string;
  complexityConsequence: string;
  examTrap: string;
  recommendedLab?: DsaLabType;
  recommendedCalc?: string;
}

export interface DsaWorkedExample {
  id: string;
  module: DsaModule;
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

export interface DsaQuizQuestion {
  id: string;
  module: DsaModule;
  topic: string;
  catHighYield: boolean;
  difficulty: 'Standard' | 'Analytical';
  question: string;
  options: string[];
  correctIndex: number;
  formulaHint: string;
  explanation: string;
}

export interface DsaMissedTopic {
  questionId: string;
  topic: string;
  module: DsaModule;
}

export interface DsaFailedAttempt {
  id: string;
  title: string;
  module: DsaModule;
  source: 'calculator' | 'example' | 'essay';
  recommendedCalc?: string;
  recommendedLab?: DsaLabType;
  failCount: number;
  lastFailedAt: number;
  lastReason: string;
}

export interface DsaQuizAttempt {
  id: string;
  mode: 'cat_sprint' | 'structures_drill' | 'memory_files_drill' | 'full_exam';
  timestamp: number;
  score: number;
  total: number;
  durationSeconds: number;
  moduleBreakdown: Record<DsaModule, { correct: number; total: number }>;
  missedTopics?: DsaMissedTopic[];
  correctQuestionIds?: string[];
}

export interface DsaProgressState {
  completedTopics: string[];
  masteredExamples: string[];
  masteredEssays: string[];
  quizAttempts: DsaQuizAttempt[];
  failedSolverAttempts: DsaFailedAttempt[];
  resolvedWeakQuizIds: string[];
}
