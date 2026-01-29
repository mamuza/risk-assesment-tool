-- Submissions table for Risk Assessment Tool
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now() not null,
  compliance_readiness smallint not null check (compliance_readiness >= 0 and compliance_readiness <= 100),
  data_security_level smallint not null check (data_security_level >= 0 and data_security_level <= 100),
  audit_frequency text not null,
  staff_training_level smallint not null check (staff_training_level >= 0 and staff_training_level <= 100),
  documentation_maturity text not null,
  score smallint not null check (score >= 0 and score <= 100),
  grade text not null,
  revenue_at_risk_low bigint not null,
  revenue_at_risk_high bigint not null,
  email text
);

-- Allow anonymous inserts (e.g. from Next.js API using anon key)
alter table public.submissions enable row level security;

create policy "Allow insert for anon and authenticated"
  on public.submissions for insert
  with check (true);

-- Optional: restrict read to service role only (no public reads)
create policy "No public select"
  on public.submissions for select
  using (false);

comment on table public.submissions is 'Risk assessment form submissions';
