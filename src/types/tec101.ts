export enum MathModule {
  ALGEBRA_SETS = 'algebra_sets',
  POLYNOMIALS_FUNCTIONS = 'polynomials_functions',
  TRIG_HYPERBOLIC = 'trig_hyperbolic',
  VECTORS_MECHANICS = 'vectors_mechanics',
  MATRICES_LINEAR = 'matrices_linear',
}

export enum MathLabType {
  SET_POLYNOMIAL = 'set_polynomial',
  TRIG_HYPERBOLIC = 'trig_hyperbolic',
  VECTOR_MECHANICS = 'vector_mechanics',
  MATRIX_EIGEN_LU = 'matrix_eigen_lu',
}

export interface MathSyllabusTopic {
  id: string;
  module: MathModule;
  title: string;
  keyFormula?: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  summary: string;
  recommendedLab?: MathLabType;
  recommendedCalc?: string;
}

export interface MathPrinciple {
  id: string;
  module: MathModule;
  title: string;
  plainEnglishIntuition: string;
  algebraicMechanism: string;
  whyItMatters: string;
  commonMisconception: string;
  pioneerHighlight: string;
  recommendedLab?: MathLabType;
  recommendedCalc?: string;
}

export interface MathMilestone {
  id: string;
  year: string;
  yearNumeric: number;
  era: 'Antiquity–1700s' | '1800s' | '1900s–Modern';
  module: MathModule;
  pioneer: string;
  affiliation: string;
  breakthrough: string;
  storyAndContext: string;
  tec101Connection: string;
  recommendedLab?: MathLabType;
}

export interface MathEssayPrompt {
  id: string;
  module: MathModule;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  title: string;
  question: string;
  marksGuide: string;
  keyPoints: string[];
  modelAnswer: string;
  recommendedLab?: MathLabType;
}

export interface MathFlashcard {
  id: string;
  syllabusTopicId: string;
  module: MathModule;
  title: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  formulaDisplay: string;
  variableLegend: string[];
  promptQuestion: string;
  engineeringConsequence: string;
  examTrap: string;
  recommendedLab?: MathLabType;
  recommendedCalc?: string;
}

export interface MathWorkedExample {
  id: string;
  module: MathModule;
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

export interface MathQuizQuestion {
  id: string;
  module: MathModule;
  topic: string;
  catHighYield: boolean;
  difficulty: 'Standard' | 'Analytical';
  question: string;
  options: string[];
  correctIndex: number;
  formulaHint: string;
  explanation: string;
}

export interface MathMissedTopic {
  questionId: string;
  topic: string;
  module: MathModule;
}

export interface MathFailedAttempt {
  id: string;
  title: string;
  module: MathModule;
  source: 'calculator' | 'example' | 'essay';
  recommendedCalc?: string;
  recommendedLab?: MathLabType;
  failCount: number;
  lastFailedAt: number;
  lastReason: string;
}

export interface MathQuizAttempt {
  id: string;
  mode: 'cat_sprint' | 'algebra_trig_drill' | 'vectors_matrices_drill' | 'full_exam';
  timestamp: number;
  score: number;
  total: number;
  durationSeconds: number;
  moduleBreakdown: Record<MathModule, { correct: number; total: number }>;
  missedTopics?: MathMissedTopic[];
  correctQuestionIds?: string[];
}

export interface MathProgressState {
  completedTopics: string[];
  masteredExamples: string[];
  masteredEssays: string[];
  quizAttempts: MathQuizAttempt[];
  failedSolverAttempts: MathFailedAttempt[];
  resolvedWeakQuizIds: string[];
}
