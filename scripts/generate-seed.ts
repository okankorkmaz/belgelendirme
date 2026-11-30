/**
 * supabase/seed.sql dosyasını TypeScript kural setlerinden üretir.
 * Kullanım: npm run seed:generate
 */
import { writeFileSync } from "node:fs";
import { SEED_PROGRAMS, type SeedProgram } from "../src/lib/rules/programs";

const dq = (tag: string) => `$${tag}$`;

const block = (p: SeedProgram) => `insert into public.programs (code, name)
values ('${p.code}', '${p.name}')
on conflict (code) do update set name = excluded.name;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, checklist, published_at)
select p.id, '${p.version}', '${p.validFrom}',
  '${p.sourceUrl}',
  ${dq(`rules_${p.tag}`)}
${JSON.stringify(p.rules, null, 2)}
${dq(`rules_${p.tag}`)}::jsonb,
  ${dq(`checklist_${p.tag}`)}
${JSON.stringify({ items: p.items, documents: p.documents }, null, 2)}
${dq(`checklist_${p.tag}`)}::jsonb,
  now()
from public.programs p
where p.code = '${p.code}'
on conflict (program_id, version) do update set rules = excluded.rules, checklist = excluded.checklist;
`;

const sql = `-- Bu dosya scripts/generate-seed.ts ile üretilir; elle düzenlemeyin.
-- src/lib/rules/seed.test.ts TypeScript kural setleriyle farkı yakalar.
-- Windows'ta dosya başka kodlamayla okunursa Türkçe karakterler bozulmasın diye:
set client_encoding = 'UTF8';

${SEED_PROGRAMS.map(block).join("\n")}`;

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("supabase/seed.sql güncellendi.");
