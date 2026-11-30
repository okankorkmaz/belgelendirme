-- Birden fazla destek programı (KOSGEB İş Geliştirme, TÜBİTAK 1507).
-- Şirketin hukuki biçimi: 1507 yalnızca sermaye şirketlerine açık.
alter table public.companies
  add column legal_form text
    check (legal_form is null or legal_form in ('sahis', 'limited', 'anonim', 'kooperatif', 'diger'));

-- Programın beyanla sorduğu uygunluk koşullarının cevapları: { "<beyan_kodu>": true | false }
alter table public.applications
  add column declarations jsonb not null default '{}'::jsonb;
