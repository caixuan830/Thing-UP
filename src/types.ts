export type AppScreen = "overview" | "questions" | "cothink" | "verify" | "analysis" | "quiz";

export interface PerspectiveChip {
  label: string;
  angle: string;
}

export interface SocraticQuestion {
  id: string;
  question: string;
  hint: string;
  answer: string;
  chips: PerspectiveChip[];
}

export interface CoThinkAngle {
  id: string;
  tag: string;
  description: string;
  selected: boolean;
}

export interface FactCheckClaim {
  id: string;
  sourceLabel: string;
  claim: string;
  verified: boolean;
  aiGuide?: string;
}

export interface ThinkingMetrics {
  selfRatio: number;
  aiRatio: number;
  summary: string;
  skills: {
    questionDepth: number;
    factCheckRigor: number;
    multiPerspective: number;
    problemDecomposition: number;
  };
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Step6Quiz {
  question: string;
  options: QuizOption[];
  selectedOptionId: string | null;
  correctFeedback: string;
  incorrectFeedback: string;
  synthesisPrompt: string;
  synthesisAnswer: string;
  completed: boolean;
  finalScore: number;
  evaluationFeedback?: string;
}

export interface ThinkUpProject {
  id: string;
  topic: string;
  initialIdea: string;
  ideaArchived: boolean;
  currentStep: 1 | 2 | 3 | 4 | 5 | 6;
  statusLabel: string;
  statusTone: "primary" | "warning" | "success";
  cardSummary: string;
  step2Questions: SocraticQuestion[];
  step3Summary: string;
  step3Angles: CoThinkAngle[];
  step4Claims: FactCheckClaim[];
  step5Metrics: ThinkingMetrics;
  step6Quiz: Step6Quiz;
  updatedAt: string;
}
