export enum Math2Module {
  COMPLEX_NUMBERS = 'complex_numbers',
  INTEGRATION_POLAR = 'integration_polar',
  DIFFERENTIAL_EQNS = 'differential_eqns',
  SERIES_LIMITS = 'series_limits',
}

export enum Math2LabType {
  ARGAND_DEMOIVRE = 'argand_demoivre',
  POLAR_AREA_VOLUME = 'polar_area_volume',
  ODE_PHASE_SOLVER = 'ode_phase_solver',
  SERIES_TAYLOR_LHOPITAL = 'series_taylor_lhopital',
}

export interface Math2SyllabusTopic {
  id: string;
  module: Math2Module;
  title: string;
  keyFormula?: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  summary: string;
  recommendedLab?: Math2LabType;
  recommendedCalc?: string;
}

export interface Math2Principle {
  id: string;
  module: Math2Module;
  title: string;
  plainEnglishIntuition: string;
  analyticMechanism: string;
  whyItMatters: string;
  commonMisconception: string;
  pioneerHighlight: string;
  recommendedLab?: Math2LabType;
  recommendedCalc?: string;
}

export interface Math2Milestone {
  id: string;
  year: string;
  yearNumeric: number;
  era: '1600s–1700s' | '1800s' | '1900s–Modern';
  module: Math2Module;
  pioneer: string;
  affiliation: string;
  breakthrough: string;
  storyAndContext: string;
  tec103Connection: string;
  recommendedLab?: Math2LabType;
}

export interface Math2EssayPrompt {
  id: string;
  module: Math2Module;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  title: string;
  question: string;
  marksGuide: string;
  keyPoints: string[];
  modelAnswer: string;
  recommendedLab?: Math2LabType;
}

export interface Math2Flashcard {
  id: string;
  syllabusTopicId: string;
  module: Math2Module;
  title: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  formulaDisplay: string;
  variableLegend: string[];
  promptQuestion: string;
  engineeringConsequence: string;
  examTrap: string;
  recommendedLab?: Math2LabType;
  recommendedCalc?: string;
}

export interface Math2WorkedExample {
  id: string;
  module: Math2Module;
  title: string;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  problemStatement: string;
  given: string[];
  find: string[];
  governingEquations: string[];
  steps: {
    label: string;
    calculation: string;
    note?: string;
  }[];
  finalAnswer: string;
  examTrap: string;
}

export interface Math2QuizQuestion {
  id: string;
  module: Math2Module;
  topic: string;
  catHighYield: boolean;
  difficulty: 'Standard' | 'Analytical';
  question: string;
  options: string[];
  correctIndex: number;
  formulaHint: string;
  explanation: string;
}

export interface Math2MissedTopic {
  questionId: string;
  topic: string;
  module: Math2Module;
}

export interface Math2FailedAttempt {
  id: string;
  title: string;
  module: Math2Module;
  source: 'calculator' | 'example' | 'essay';
  recommendedCalc?: string;
  recommendedLab?: Math2LabType;
  failCount: number;
  lastFailedAt: number;
  lastReason: string;
}

export interface Math2QuizAttempt {
  id: string;
  mode: 'cat_sprint' | 'complex_int_drill' | 'ode_series_drill' | 'full_exam';
  timestamp: number;
  score: number;
  total: number;
  durationSeconds: number;
  moduleBreakdown: Record<Math2Module, { correct: number; total: number }>;
  missedTopics?: Math2MissedTopic[];
  correctQuestionIds?: string[];
}

export interface Math2ProgressState {
  completedTopics: string[];
  masteredExamples: string[];
  masteredEssays: string[];
  quizAttempts: Math2QuizAttempt[];
  failedSolverAttempts: Math2FailedAttempt[];
  resolvedWeakQuizIds: string[];
}
