/**
 * supabase/seed.sql dosyasını TypeScript kural setinden üretir.
 * Kullanım: npm run seed:generate
 */
import { writeFileSync } from "node:fs";
import {
  KOSGEB_GDP_ISGELISTIRME_2026_1 as rules,
  KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST as items,
  KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS as documents,
} from "../src/lib/rules/programs/kosgeb-gdp-isgelistirme";

const SOURCE_URL =
  "https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Giri%C5%9Fimcilik/2026/2026.07.13/Giri%C5%9Fimci_Destek_Program%C4%B1_Y%C3%B6nergesi__(14).pdf";

const sql = `-- Bu dosya scripts/generate-seed.ts ile üretilir; elle düzenlemeyin.
-- src/lib/rules/seed.test.ts TypeScript kural setiyle farkı yakalar.

insert into public.programs (code, name)
values ('kosgeb-gdp-isgelistirme', 'KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği')
on conflict (code) do nothing;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, checklist, published_at)
select p.id, '2026.1', '2026-01-01',
  '${SOURCE_URL}',
  $rules$
${JSON.stringify(rules, null, 2)}
$rules$::jsonb,
  $checklist$
${JSON.stringify({ items, documents }, null, 2)}
$checklist$::jsonb,
  now()
from public.programs p
where p.code = 'kosgeb-gdp-isgelistirme'
on conflict (program_id, version) do update set rules = excluded.rules, checklist = excluded.checklist;
`;

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("supabase/seed.sql güncellendi.");
