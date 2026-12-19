export type Language = 'uz' | 'ru' | 'en';

export type DirectionId = 'backend' | 'frontend' | 'marketing' | 'finance';

export type DifficultyLevel = 'intern' | 'junior' | 'middle';

export type PersonaId = 'mentor' | 'hr' | 'techlead';

export type AppStep = 1 | 2 | 3 | 4;

export interface PiiMaskStats {
  phones: number;
  emails: number;
  addresses: number;
}

export interface ResumeValidationResult {
  isResume: boolean;
  confidence: number;
  documentType: string;
  reason?: string;
}

export interface ParsedResume {
  fileName: string;
  fileSizeBytes: number;
  rawText: string;
  maskedText: string;
  piiStats: PiiMaskStats;
  candidateName: string;
  skills: string[];
  projects: string[];
  experienceSummary: string;
  source: 'pdf' | 'docx' | 'sample' | 'manual';
  parsedAt: string;
  aiValidated?: boolean;
  documentType?: string;
}

export interface DirectionOption {
  id: DirectionId;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  defaultSkills: string[];
  badge: string;
}

export interface DifficultyOption {
  id: DifficultyLevel;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface PersonaOption {
  id: PersonaId;
  name: Record<Language, string>;
  role: Record<Language, string>;
  tone: Record<Language, string>;
  focus: Record<Language, string>;
  accentClass: string;
}

export interface InterviewQuestion {
  id: string;
  index: number;
  category: 'intro' | 'technical' | 'case';
  categoryLabel: Record<Language, string>;
  targetSkill: string;
  questionText: string;
  personaNote: string;
  hint: string;
  sampleAnswer: string;
  expectedKeywords: string[];
  idealAnswer: string;
}

export interface AnswerEvaluation {
  questionId: string;
  userAnswer: string;
  score: number;
  personaReply: string;
  strengths: string[];
  mistakes: string[];
  coachingTip: string;
  matchedKeywords: string[];
  missingKeywords: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'system';
  text: string;
  sublabel?: string;
  timestamp: string;
}

export interface RubricScores {
  technicalDepth: number;
  starStructure: number;
  resumeDefense: number;
  communicationClarity: number;
}

export interface FinalReport {
  overallScore: number;
  readinessLabel: Record<Language, string>;
  readinessTone: 'emerald' | 'blue' | 'amber';
  rubric: RubricScores;
  topStrengths: string[];
  improvementPlan: string[];
  evaluations: AnswerEvaluation[];
  questions: InterviewQuestion[];
  durationSeconds: number;
}
