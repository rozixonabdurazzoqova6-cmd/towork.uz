import type { DifficultyLevel, DirectionId, Language } from './interview';
import type { AgentInterviewSession, VacancyInterviewConfig } from './agent';

export type ProfessionTrack =
  | 'it_software'
  | 'marketing_smm'
  | 'sales_support'
  | 'finance_accounting'
  | 'ui_ux';

export type SubscriptionPlan = 'starter' | 'professional' | 'enterprise';

export type VacancyStatus = 'active' | 'paused' | 'closed';

export type CandidateStatus =
  | 'invited'
  | 'in_progress'
  | 'completed'
  | 'recommended'
  | 'rejected';

export type HrDecision = 'pending' | 'recommended' | 'hold' | 'rejected';

export interface CompetencyCriterion {
  id: string;
  label: Record<Language, string>;
  weight: number; // Sum to 100
}

export interface AssessmentTask {
  id: string;
  title: string;
  type: 'practical' | 'voice' | 'case' | 'debug';
  prompt: string;
  durationMinutes: number;
  approved: boolean;
}

export interface Vacancy {
  id: string;
  companyId: string;
  title: string;
  track: ProfessionTrack;
  legacyDirection: DirectionId;
  level: DifficultyLevel;
  description: string;
  skills: string[];
  deadlineDays: number;
  maxCandidates: number;
  language: Language;
  inviteToken: string;
  status: VacancyStatus;
  rubric: CompetencyCriterion[];
  tasks: AssessmentTask[];
  voiceEnabled: boolean;
  interviewConfig?: VacancyInterviewConfig;
  createdAt: string;
  isDemo?: boolean;
}

export interface CandidateCompetencyScore {
  criterionId: string;
  label: Record<Language, string>;
  score: number; // 0..weight
  weight: number;
  evidence: string;
}

export interface CandidateRecord {
  id: string;
  companyId: string;
  vacancyId: string;
  fullName: string;
  email: string;
  phone?: string;
  status: CandidateStatus;
  totalScore: number | null; // 0..100
  interviewScore?: number | null;
  practicalScore?: number | null;
  hrOverrideScore?: number | null;
  sessionId?: string;
  candidateAppeal?: string;
  competencies: CandidateCompetencyScore[];
  strengths: string[];
  improvements: string[];
  aiSummary: string;
  hrDecision: HrDecision;
  hrNote: string;
  completedAt: string | null;
  invitedAt: string;
  isDemo?: boolean;
}

export interface CompanyMember {
  id: string;
  fullName: string;
  email: string;
  role: 'owner' | 'hr_manager' | 'reviewer';
  addedAt: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  industry: string;
  website: string;
  location: string;
  plan: SubscriptionPlan;
  status: 'approved' | 'pending' | 'suspended';
  assessmentsUsed: number;
  assessmentsLimit: number;
  vacanciesLimit: number;
  members: CompanyMember[];
  createdAt: string;
  isDemo?: boolean;
}

export interface AuditLogEntry {
  id: string;
  companyId: string;
  actorName: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface PlanDefinition {
  id: SubscriptionPlan;
  name: string;
  priceMonthlyUsd: number | null;
  vacanciesLimit: number;
  assessmentsLimit: number;
  voiceAi: boolean;
  teamSeats: number;
}

export interface PlatformState {
  companies: CompanyProfile[];
  activeCompanyId: string;
  vacancies: Vacancy[];
  candidates: CandidateRecord[];
  auditLogs: AuditLogEntry[];
  plans: PlanDefinition[];
  interviewSessions: AgentInterviewSession[];
}
