import type { DifficultyLevel, Language } from './interview';

export type AgentPipelinePhase =
  | 'understand'
  | 'interview'
  | 'personalize'
  | 'assess'
  | 'analyze';

export type ConversationStageId =
  | 'greeting'
  | 'education_career'
  | 'projects'
  | 'domain_knowledge'
  | 'problem_solving'
  | 'workplace_scenario'
  | 'strengths_gaps';

export type AgentVoiceStatus =
  | 'idle'
  | 'ai_speaking'
  | 'listening'
  | 'analyzing'
  | 'paused';

export type SimulationType =
  | 'code_debug'
  | 'marketing_sim'
  | 'sales_roleplay'
  | 'support_roleplay'
  | 'finance_sim'
  | 'case_workspace';

export interface VacancyInterviewConfig {
  durationMinutes: number;
  maxQuestions: number;
  difficulty: DifficultyLevel;
  language: Language;
  focusCompetencies: string[];
}

export interface CandidateConsentRecord {
  aiAssessmentAccepted: boolean;
  voiceProcessingAccepted: boolean;
  fairnessNoticeRead: boolean;
  consentedAt: string;
  dataRetentionDays: number;
}

export interface AgentConversationTurn {
  id: string;
  turnIndex: number;
  stage: ConversationStageId;
  targetCompetency: string;
  aiAcknowledgment?: string;
  aiQuestion: string;
  adaptationReason?: string;
  candidateAnswer?: string;
  answerMode?: 'voice' | 'text';
  detectedLanguage?: Language;
  answerSignal?: 'strong' | 'moderate' | 'needs_verification';
  detectedSkills?: string[];
  topicToVerify?: string;
  evidenceQuote?: string;
  timestamp: string;
}

export interface AgentMemoryContext {
  candidateName: string;
  verifiedSkills: string[];
  strongTopics: string[];
  topicsNeedingVerification: string[];
  mentionedProjects: string[];
  selfReportedWeaknesses: string[];
  turnsCompleted: number;
}

export interface CandidateIntelligenceProfile {
  experienceOverview: string;
  detectedTechnologies: string[];
  practicalExperiences: string[];
  strongCompetencies: {
    competency: string;
    evidence: string;
    turnRef: number;
  }[];
  needsVerificationCompetencies: {
    competency: string;
    reason: string;
    turnRef: number;
  }[];
  growthGoals: string[];
  keyAnswerHighlights: {
    turnRef: number;
    questionSummary: string;
    takeaway: string;
  }[];
  estimatedLevel: DifficultyLevel | 'senior';
  recommendedTestFocus: string[];
  generatedByAi: boolean;
}

export interface PersonalizedTask {
  id: string;
  title: string;
  simulationType: SimulationType;
  targetCompetency: string;
  personalizationReason: string;
  scenario: string;
  starterArtifact: string;
  roleplayPersonaPrompt?: string;
  expectedOutcome: string;
  constraints: string[];
  timeLimitMinutes: number;
  rubricCriteria: {
    criterion: string;
    maxPoints: number;
  }[];
  difficulty: DifficultyLevel;
}

export interface RoleplayExchange {
  sender: 'client_ai' | 'candidate';
  text: string;
  timestamp: string;
}

export interface PersonalizedTaskSubmission {
  taskId: string;
  solutionText: string;
  artifactEdit?: string;
  roleplayTranscript?: RoleplayExchange[];
  timeSpentSeconds: number;
  submittedAt: string;
}

export interface InterviewSubReport {
  overallInterviewScore: number; // 0..100
  summary: string;
  qaBreakdown: {
    turnRef: number;
    stage: ConversationStageId;
    competency: string;
    signal: 'strong' | 'moderate' | 'needs_verification';
    evidenceNote: string;
  }[];
  identifiedCompetencies: string[];
  followUpTopics: string[];
  generatedByAi: boolean;
}

export interface PracticalSubReport {
  overallPracticalScore: number; // 0..100
  summary: string;
  taskResults: {
    taskId: string;
    taskTitle: string;
    score: number; // 0..100
    completedItems: string[];
    errorsOrGaps: string[];
    problemSolvingNote: string;
  }[];
  generatedByAi: boolean;
}

export interface FinalCompetencyBreakdownItem {
  criterionId: string;
  label: Record<Language, string>;
  weight: number;
  score: number; // 0..weight
  interviewEvidence: string;
  practicalEvidence: string;
  hrOverrideScore?: number;
}

export interface FinalCompetencyReport {
  totalScore: number; // 0..100
  interviewScore: number; // 0..100
  practicalScore: number; // 0..100
  competencies: FinalCompetencyBreakdownItem[];
  strengths: string[];
  areasToDevelop: string[];
  evidenceSummary: string;
  hrRecommendation: string;
  generatedByAi: boolean;
}

export interface AgentResumeSummary {
  fileName: string;
  candidateName: string;
  skills: string[];
  projects: string[];
  experienceSummary: string;
  maskedTextPreview: string;
  piiMaskedCount: number;
}

export interface AgentInterviewSession {
  id: string;
  companyId: string;
  vacancyId: string;
  candidateId?: string;
  candidateName: string;
  candidateEmail: string;
  language: Language;
  phase: AgentPipelinePhase;
  consent: CandidateConsentRecord;
  resumeSummary?: AgentResumeSummary;
  memory: AgentMemoryContext;
  turns: AgentConversationTurn[];
  elapsedInterviewSeconds: number;
  intelligenceProfile?: CandidateIntelligenceProfile;
  personalizedTasks: PersonalizedTask[];
  submissions: PersonalizedTaskSubmission[];
  interviewReport?: InterviewSubReport;
  practicalReport?: PracticalSubReport;
  finalReport?: FinalCompetencyReport;
  candidateComment?: string;
  hrOverrideTotalScore?: number;
  hrOverrideNote?: string;
  poweredByAi: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  isDemo?: boolean;
}

export interface NextTurnResponsePayload {
  acknowledgment: string;
  nextQuestion: string;
  nextStage: ConversationStageId;
  targetCompetency: string;
  adaptationReason: string;
  answerSignal: 'strong' | 'moderate' | 'needs_verification';
  detectedSkills: string[];
  topicToVerify: string;
  evidenceQuote: string;
  detectedLanguage: Language;
  shouldConclude: boolean;
}
