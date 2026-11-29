-- Başlangıç şeması: teknik tasarım Bölüm 4
-- Program kuralları versiyonlu, başvuru verisi kullanıcıya RLS ile kilitli.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- Programlar ve versiyonlar (herkes okuyabilir, yalnızca servis rolü yazar)
-- ---------------------------------------------------------------
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table public.program_versions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  version text not null,
  valid_from date not null,
  source_url text,
  rules jsonb not null default '{}'::jsonb,
  form_sections jsonb not null default '[]'::jsonb,
  checklist jsonb not null default '[]'::jsonb,
  published_at timestamptz,
  unique (program_id, version)
);

-- ---------------------------------------------------------------
-- Kullanıcı ve şirket
-- ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  kvkk_consent_at timestamptz,
  marketing_consent boolean not null default false,
  training_data_consent boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  trade_name text not null,
  tax_no text,
  founded_on date,
  nace_codes text[] not null default '{}',
  employee_count int check (employee_count is null or employee_count >= 0),
  founder_share_pct numeric(5,2) check (founder_share_pct is null or founder_share_pct between 0 and 100),
  entrepreneur_flags text[] not null default '{}',
  has_technogirisim_badge boolean not null default false,
  prior_support jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index companies_owner_idx on public.companies(owner_id);

-- ---------------------------------------------------------------
-- Başvuru ve alt kayıtları
-- ---------------------------------------------------------------
create type public.application_status as enum ('draft', 'generating', 'review', 'exported');

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  program_version_id uuid not null references public.program_versions(id),
  status public.application_status not null default 'draft',
  eligibility jsonb,
  readiness_score int check (readiness_score is null or readiness_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_company_idx on public.applications(company_id);

create table public.survey_answers (
  application_id uuid not null references public.applications(id) on delete cascade,
  question_code text not null,
  answer text not null default '',
  updated_at timestamptz not null default now(),
  primary key (application_id, question_code)
);

create table public.budget_items (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  category text not null,
  description text not null default '',
  amount_try numeric(14,2) not null check (amount_try >= 0),
  quote_file_path text,
  validation jsonb
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  name text not null,
  role text,
  cv_file_path text,
  competency_summary text
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  section_code text not null,
  content_md text not null default '',
  source_questions text[] not null default '{}',
  generated_by_prompt_version text,
  user_edited boolean not null default false,
  word_count int,
  checks jsonb,
  updated_at timestamptz not null default now(),
  unique (application_id, section_code)
);

create table public.compliance_results (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  item_code text not null,
  status text not null check (status in ('pass', 'fail', 'warn', 'unknown')),
  message text,
  suggestion text,
  created_at timestamptz not null default now()
);

create table public.exports (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  kind text not null check (kind in ('docx', 'pdf', 'checklist', 'mapping')),
  file_path text not null,
  created_at timestamptz not null default now()
);

create table public.ai_runs (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references public.applications(id) on delete set null,
  task text not null,
  prompt_version text,
  input_tokens int,
  output_tokens int,
  cost_usd numeric(10,5),
  latency_ms int,
  status text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Yeni kullanıcıya profil
-- ---------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------
alter table public.programs enable row level security;
alter table public.program_versions enable row level security;
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.applications enable row level security;
alter table public.survey_answers enable row level security;
alter table public.budget_items enable row level security;
alter table public.team_members enable row level security;
alter table public.sections enable row level security;
alter table public.compliance_results enable row level security;
alter table public.exports enable row level security;
alter table public.ai_runs enable row level security;

create policy "programs okunabilir" on public.programs for select using (true);
create policy "yayınlanmış versiyonlar okunabilir" on public.program_versions
  for select using (published_at is not null);

create policy "kendi profili" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "kendi şirketleri" on public.companies
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Başvuru sahipliği şirket üzerinden
create function public.owns_application(app_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.applications a
    join public.companies c on c.id = a.company_id
    where a.id = app_id and c.owner_id = auth.uid()
  );
$$;

create policy "kendi başvuruları" on public.applications
  for all
  using (exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid()));

create policy "kendi anket cevapları" on public.survey_answers
  for all using (public.owns_application(application_id)) with check (public.owns_application(application_id));
create policy "kendi bütçe kalemleri" on public.budget_items
  for all using (public.owns_application(application_id)) with check (public.owns_application(application_id));
create policy "kendi ekip üyeleri" on public.team_members
  for all using (public.owns_application(application_id)) with check (public.owns_application(application_id));
create policy "kendi bölümleri" on public.sections
  for all using (public.owns_application(application_id)) with check (public.owns_application(application_id));
create policy "kendi compliance sonuçları" on public.compliance_results
  for select using (public.owns_application(application_id));
create policy "kendi çıktıları" on public.exports
  for select using (public.owns_application(application_id));
-- ai_runs yalnızca servis rolüyle yazılır/okunur (politika yok = erişim yok)

-- ---------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------
create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger companies_touch before update on public.companies
  for each row execute function public.touch_updated_at();
create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();
create trigger survey_answers_touch before update on public.survey_answers
  for each row execute function public.touch_updated_at();
create trigger sections_touch before update on public.sections
  for each row execute function public.touch_updated_at();
