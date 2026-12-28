-- =============================================================================
-- ToWork.uz — Production PostgreSQL / Supabase Database Schema (15 tables)
-- Multi-tenant B2B HR-Tech SaaS: "Hire by Skills. Not by CV."
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  password_hash text, -- managed by Supabase Auth if enabled
  role text not null check (role in ('super_admin', 'company_admin', 'candidate')) default 'company_admin',
  preferred_lang text not null check (preferred_lang in ('uz', 'ru', 'en')) default 'uz',
  created_at timestamptz not null default now()
);

-- 2. companies
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null default '',
  website text not null default '',
  location text not null default '',
  status text not null check (status in ('pending', 'approved', 'suspended')) default 'pending',
  owner_user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. company_members (tenant RBAC)
create table if not exists company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  member_role text not null check (member_role in ('owner', 'hr_manager', 'reviewer')) default 'hr_manager',
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

-- 4. subscriptions (Payme / Click ready)
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  plan text not null check (plan in ('starter', 'professional', 'enterprise')) default 'starter',
  status text not null check (status in ('trial', 'active', 'past_due', 'canceled')) default 'trial',
  vacancies_limit integer not null default 3,
  assessments_limit integer not null default 50,
  assessments_used integer not null default 0,
  payment_provider text check (payment_provider in ('payme', 'click', 'manual', 'stripe')),
  period_start timestamptz not null default now(),
  period_end timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);

-- 5. vacancies
create table if not exists vacancies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  title text not null,
  track text not null check (track in ('it_software', 'marketing_smm', 'sales_support', 'finance_accounting', 'ui_ux')),
  level text not null check (level in ('intern', 'junior', 'middle', 'senior')) default 'junior',
  description text not null default '',
  required_skills text[] not null default '{}',
  rubric_json jsonb not null default '[]'::jsonb,
  deadline_days integer not null default 7,
  max_candidates integer not null default 50,
  language text not null check (language in ('uz', 'ru', 'en')) default 'uz',
  invite_token text not null unique,
  voice_enabled boolean not null default false,
  status text not null check (status in ('active', 'paused', 'closed')) default 'active',
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. candidates
create table if not exists candidates (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  resume_storage_path text,
  masked_resume_text text,
  created_at timestamptz not null default now()
);

-- 7. invitations
create table if not exists invitations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  vacancy_id uuid not null references vacancies(id) on delete cascade,
  candidate_id uuid references candidates(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. assessments
create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  vacancy_id uuid not null references vacancies(id) on delete cascade,
  candidate_id uuid not null references candidates(id) on delete cascade,
  status text not null check (status in ('invited', 'in_progress', 'completed', 'recommended', 'rejected')) default 'invited',
  hr_decision text not null check (hr_decision in ('pending', 'recommended', 'hold', 'rejected')) default 'pending',
  hr_note text not null default '',
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 9. assessment_tasks
create table if not exists assessment_tasks (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid not null references vacancies(id) on delete cascade,
  title text not null,
  task_type text not null check (task_type in ('practical', 'voice', 'case', 'debug')),
  prompt text not null,
  duration_minutes integer not null default 15,
  approved boolean not null default false,
  generated_by_ai boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 10. submissions
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  task_id uuid references assessment_tasks(id) on delete set null,
  answer_text text not null default '',
  attachment_path text,
  submitted_at timestamptz not null default now()
);

-- 11. assessment_results (explainable 100-point summary)
create table if not exists assessment_results (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null unique references assessments(id) on delete cascade,
  total_score numeric(5,2) not null check (total_score between 0 and 100),
  ai_summary text not null default '',
  strengths jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  model_used text not null default 'gemini-2.5-flash',
  human_reviewed boolean not null default false,
  candidate_appeal_note text,
  created_at timestamptz not null default now()
);

-- 12. competency_scores
create table if not exists competency_scores (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null references assessment_results(id) on delete cascade,
  criterion_id text not null,
  label text not null,
  weight integer not null,
  score numeric(5,2) not null,
  evidence text not null default ''
);

-- 13. voice_sessions (consent-tracked Voice AI transcripts)
create table if not exists voice_sessions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  consent_granted boolean not null default false,
  consent_timestamp timestamptz,
  transcript_json jsonb not null default '[]'::jsonb,
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

-- 14. reports
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  vacancy_id uuid references vacancies(id) on delete set null,
  format text not null check (format in ('pdf', 'csv', 'xlsx', 'json')),
  storage_path text not null,
  generated_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 15. audit_logs
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  actor_user_id uuid references users(id) on delete set null,
  actor_name text not null,
  action text not null,
  target text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_vacancies_company on vacancies(company_id);
create index if not exists idx_candidates_company on candidates(company_id);
create index if not exists idx_assessments_company_vacancy on assessments(company_id, vacancy_id);
create index if not exists idx_audit_logs_company_created on audit_logs(company_id, created_at desc);

-- =============================================================================
-- Multi-tenant Row Level Security (RLS) templates
-- Enable and bind auth.uid() when connecting live Supabase Auth in Phase 2.
-- =============================================================================
alter table companies enable row level security;
alter table vacancies enable row level security;
alter table candidates enable row level security;
alter table assessments enable row level security;
alter table assessment_results enable row level security;
alter table audit_logs enable row level security;

-- Example tenant policy:
-- create policy "Company members read own vacancies" on vacancies
--   for select using (
--     exists (
--       select 1 from company_members cm
--       where cm.company_id = vacancies.company_id
--         and cm.user_id = auth.uid()
--     )
--   );

-- =============================================================================
-- ToWork.uz AI Interview Agent & Intelligent Assessment Extension Tables
-- Workflow: UNDERSTAND -> INTERVIEW -> PERSONALIZE -> ASSESS -> ANALYZE
-- =============================================================================

alter table assessment_tasks
  add column if not exists simulation_type text check (simulation_type in ('code_debug', 'marketing_sim', 'sales_roleplay', 'support_roleplay', 'finance_sim', 'case_workspace')),
  add column if not exists personalization_reason text,
  add column if not exists starter_artifact text,
  add column if not exists expected_outcome text,
  add column if not exists constraints_json jsonb not null default '[]'::jsonb,
  add column if not exists rubric_criteria_json jsonb not null default '[]'::jsonb;

-- 16. interview_sessions
create table if not exists interview_sessions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  vacancy_id uuid not null references vacancies(id) on delete cascade,
  candidate_id uuid references candidates(id) on delete set null,
  language text not null check (language in ('uz', 'ru', 'en')) default 'uz',
  phase text not null check (phase in ('understand', 'interview', 'personalize', 'assess', 'analyze')) default 'understand',
  memory_json jsonb not null default '{}'::jsonb,
  elapsed_seconds integer not null default 0,
  powered_by_ai boolean not null default false,
  hr_override_score numeric(5,2),
  hr_override_note text,
  candidate_comment text,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 17. candidate_consents (explicit AI, voice & fairness pledges + retention)
create table if not exists candidate_consents (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references interview_sessions(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  ai_assessment_accepted boolean not null default false,
  voice_processing_accepted boolean not null default false,
  fairness_notice_read boolean not null default false,
  data_retention_days integer not null default 90,
  consented_at timestamptz not null default now()
);

-- 18. interview_questions
create table if not exists interview_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references interview_sessions(id) on delete cascade,
  turn_index integer not null,
  stage text not null check (stage in ('greeting', 'education_career', 'projects', 'domain_knowledge', 'problem_solving', 'workplace_scenario', 'strengths_gaps')),
  target_competency text not null default '',
  ai_acknowledgment text,
  question_text text not null,
  adaptation_reason text,
  created_at timestamptz not null default now()
);

-- 19. interview_answers
create table if not exists interview_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references interview_questions(id) on delete cascade,
  session_id uuid not null references interview_sessions(id) on delete cascade,
  answer_text text not null,
  answer_mode text not null check (answer_mode in ('voice', 'text')) default 'text',
  detected_language text check (detected_language in ('uz', 'ru', 'en')),
  answer_signal text check (answer_signal in ('strong', 'moderate', 'needs_verification')),
  evidence_quote text,
  created_at timestamptz not null default now()
);

-- 20. interview_transcripts (denormalized session transcript snapshot)
create table if not exists interview_transcripts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references interview_sessions(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  transcript_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 21. candidate_profiles (evidence-linked intelligence profile)
create table if not exists candidate_profiles (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references interview_sessions(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  experience_overview text not null default '',
  detected_technologies text[] not null default '{}',
  practical_experiences text[] not null default '{}',
  growth_goals text[] not null default '{}',
  recommended_test_focus text[] not null default '{}',
  estimated_level text check (estimated_level in ('intern', 'junior', 'middle', 'senior')) default 'junior',
  generated_by_ai boolean not null default false,
  created_at timestamptz not null default now()
);

-- 22. candidate_competencies
create table if not exists candidate_competencies (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references candidate_profiles(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  competency text not null,
  status text not null check (status in ('strong', 'needs_verification')),
  evidence_or_reason text not null default '',
  turn_ref integer not null
);

-- 23. personalized_assessments
create table if not exists personalized_assessments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references interview_sessions(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  tasks_json jsonb not null default '[]'::jsonb,
  generated_by_ai boolean not null default false,
  created_at timestamptz not null default now()
);

-- 24. assessment_submissions
create table if not exists assessment_submissions (
  id uuid primary key default gen_random_uuid(),
  personalized_assessment_id uuid not null references personalized_assessments(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  task_id text not null,
  solution_text text not null default '',
  artifact_edit text,
  roleplay_transcript_json jsonb not null default '[]'::jsonb,
  time_spent_seconds integer not null default 0,
  submitted_at timestamptz not null default now()
);

-- 25. assessment_reports (3-part: interview, practical, final composite)
create table if not exists assessment_reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references interview_sessions(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  interview_score numeric(5,2) not null check (interview_score between 0 and 100),
  practical_score numeric(5,2) not null check (practical_score between 0 and 100),
  total_score numeric(5,2) not null check (total_score between 0 and 100),
  interview_report_json jsonb not null default '{}'::jsonb,
  practical_report_json jsonb not null default '{}'::jsonb,
  final_report_json jsonb not null default '{}'::jsonb,
  generated_by_ai boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_interview_sessions_company on interview_sessions(company_id, vacancy_id);
create index if not exists idx_interview_questions_session on interview_questions(session_id, turn_index);
create index if not exists idx_assessment_reports_company on assessment_reports(company_id, created_at desc);

alter table interview_sessions enable row level security;
alter table candidate_consents enable row level security;
alter table interview_transcripts enable row level security;
alter table candidate_profiles enable row level security;
alter table candidate_competencies enable row level security;
alter table personalized_assessments enable row level security;
alter table assessment_submissions enable row level security;
alter table assessment_reports enable row level security;
