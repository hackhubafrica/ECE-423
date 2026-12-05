export enum EmModule {
  MAXWELL_POTENTIALS = 'maxwell_potentials',
  FREE_SPACE_DIELECTRICS = 'free_space_dielectrics',
  CONDUCTORS_SKIN_DEPTH = 'conductors_skin_depth',
  PLASMA_FERRITES = 'plasma_ferrites',
  REFLECTION_POLARIZATION = 'reflection_polarization',
}

export enum EmLabType {
  MAXWELL_POTENTIALS = 'maxwell_potentials',
  CONDUCTOR_SKIN_DEPTH = 'conductor_skin_depth',
  PLASMA_FERRITE = 'plasma_ferrite',
  FRESNEL_POLARIZATION = 'fresnel_polarization',
}

export interface EmSyllabusTopic {
  id: string;
  module: EmModule;
  title: string;
  keyFormula?: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  summary: string;
  recommendedLab?: EmLabType;
  recommendedCalc?: string;
}

export interface EmPrinciple {
  id: string;
  module: EmModule;
  title: string;
  plainEnglishIntuition: string;
  physicalMechanism: string;
  whyItMatters: string;
  commonMisconception: string;
  pioneerHighlight: string;
  recommendedLab?: EmLabType;
  recommendedCalc?: string;
}

export interface EmMilestone {
  id: string;
  year: string;
  yearNumeric: number;
  era: '1820s–1870s' | '1880s–1920s' | '1930s–Modern';
  module: EmModule;
  pioneer: string;
  affiliation: string;
  breakthrough: string;
  storyAndContext: string;
  ece341Connection: string;
  recommendedLab?: EmLabType;
}

export interface EmEssayPrompt {
  id: string;
  module: EmModule;
  catRelevance: 'CAT High-Yield' | 'Final Exam Core';
  title: string;
  question: string;
  marksGuide: string;
  keyPoints: string[];
  modelAnswer: string;
  recommendedLab?: EmLabType;
}

export interface EmFlashcard {
  id: string;
  syllabusTopicId: string;
  module: EmModule;
  title: string;
  catPriority: 'Critical' | 'High' | 'Exam Core';
  formulaDisplay: string;
  variableLegend: string[];
  promptQuestion: string;
  practicalApplication: string;
  fieldConsequence: string;
  examTrap: string;
  recommendedLab?: EmLabType;
  recommendedCalc?: string;
}

export interface EmWorkedExample {
  id: string;
  module: EmModule;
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

export interface EmQuizQuestion {
  id: string;
  module: EmModule;
  topic: string;
  catHighYield: boolean;
  difficulty: 'Standard' | 'Analytical';
  question: string;
  options: string[];
  correctIndex: number;
  formulaHint: string;
  explanation: string;
}

export interface EmMissedTopic {
  questionId: string;
  topic: string;
  module: EmModule;
}

export interface EmFailedAttempt {
  id: string;
  title: string;
  module: EmModule;
  source: 'calculator' | 'example' | 'essay';
  recommendedCalc?: string;
  recommendedLab?: EmLabType;
  failCount: number;
  lastFailedAt: number;
  lastReason: string;
}

export interface EmQuizAttempt {
  id: string;
  mode: 'cat_sprint' | 'maxwell_media_drill' | 'plasma_optics_drill' | 'full_exam';
  timestamp: number;
  score: number;
  total: number;
  durationSeconds: number;
  moduleBreakdown: Record<EmModule, { correct: number; total: number }>;
  missedTopics?: EmMissedTopic[];
  correctQuestionIds?: string[];
}

export interface EmProgressState {
  completedTopics: string[];
  masteredExamples: string[];
  masteredEssays: string[];
  quizAttempts: EmQuizAttempt[];
  failedSolverAttempts: EmFailedAttempt[];
  resolvedWeakQuizIds: string[];
}
