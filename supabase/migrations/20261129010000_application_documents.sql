-- Kullanıcının hazır işaretlediği ek belgeler: { "<belge_kodu>": true }
alter table public.applications
  add column documents jsonb not null default '{}'::jsonb;
