-- Pilot ölçümü: adım görüntüleme ve çıktı indirme olayları.
-- Kişisel veri içermez; tamamlama süresi ve terk noktası hesabında kullanılır (npm run pilot:report).
create table public.application_events (
  id bigint generated always as identity primary key,
  application_id uuid not null references public.applications(id) on delete cascade,
  step text not null,
  kind text not null check (kind in ('view', 'export')),
  created_at timestamptz not null default now()
);

create index application_events_app_idx on public.application_events (application_id, created_at);

alter table public.application_events enable row level security;

create policy "kendi olaylarını ekler" on public.application_events
  for insert with check (public.owns_application(application_id));
create policy "kendi olaylarını görür" on public.application_events
  for select using (public.owns_application(application_id));
