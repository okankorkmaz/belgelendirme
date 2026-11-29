/**
 * Pilot ölçüm raporu: tüm başvuruların tamamlama süresi ve terk noktaları.
 * Servis rolü anahtarı gerektirir (yalnızca ekip çalıştırır). Kişisel veri yazdırmaz.
 * Kullanım: npm run pilot:report
 */
import { createClient } from "@supabase/supabase-js";
import { formatPilotReport, summarizePilot } from "../src/lib/pilot";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error(".env.local içinde NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY tanımlayın.");
  const db = createClient(url, key, { auth: { persistSession: false } });

  const [apps, events, sections] = await Promise.all([
    db.from("applications").select("id, created_at"),
    db.from("application_events").select("application_id, step, kind, created_at"),
    db.from("sections").select("application_id, section_code, user_edited, generated_by_prompt_version"),
  ]);
  for (const r of [apps, events, sections]) if (r.error) throw r.error;

  const summary = summarizePilot(
    (apps.data ?? []).map((a) => ({ id: a.id, createdAt: a.created_at })),
    (events.data ?? []).map((e) => ({ applicationId: e.application_id, step: e.step, kind: e.kind, createdAt: e.created_at })),
    (sections.data ?? []).map((s) => ({
      applicationId: s.application_id,
      sectionCode: s.section_code,
      userEdited: s.user_edited,
      aiGenerated: !!s.generated_by_prompt_version && s.generated_by_prompt_version !== "deterministic" &&
        s.generated_by_prompt_version !== "demo",
    })),
  );
  console.log(formatPilotReport(summary));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
