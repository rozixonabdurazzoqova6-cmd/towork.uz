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
