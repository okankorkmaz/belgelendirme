import Link from "next/link";
import { loadApplication, requireUser } from "@/lib/applications";
import { SECTIONS } from "@/lib/ai/prompts";
import type { Verification } from "@/lib/ai/verify";
import { computeCompliance, type ChecklistRule } from "@/lib/compliance";
import { validateBudget } from "@/lib/rules/budget";
import { SURVEY_CODES } from "@/lib/survey";
import { DocumentChecklist } from "./DocumentChecklist";

/** Başarısız maddeden kullanıcıyı düzelteceği adıma götürür. */
const FIX_STEP: Record<ChecklistRule, string | null> = {
  eligibility_ok: "profil",
  survey_complete: "anket",
  sections_present: "taslak",
  no_missing_info: "anket",
  no_unverified_numbers: "taslak",
  no_banned_phrases: "taslak",
  word_limits: "taslak",
  budget_valid: "butce",
  documents_ready: null,
};

export default async function KontrolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await loadApplication(id);
  const { supabase } = await requireUser();
  const [{ data: answers }, { data: budgetRows }, { data: sectionRows }] = await Promise.all([
    supabase.from("survey_answers").select("question_code, answer").eq("application_id", id),
    supabase.from("budget_items").select("id, category, description, amount_try").eq("application_id", id),
    supabase.from("sections").select("section_code, content_md, checks").eq("application_id", id),
  ]);

  const budgetItems = (budgetRows ?? []).map((b) => ({
    id: b.id,
    category: b.category,
    description: b.description,
    amountTry: Number(b.amount_try),
  }));

  const result = computeCompliance(ctx.checklist.items, {
    eligibility: ctx.application.eligibility,
    answeredCodes: (answers ?? []).filter((a) => a.answer.trim()).map((a) => a.question_code),
    surveyCodes: SURVEY_CODES,
    expectedSections: SECTIONS.map((s) => ({ code: s.code, title: s.title })),
    sections: Object.fromEntries(
      (sectionRows ?? []).map((s) => [s.section_code, { contentMd: s.content_md, checks: s.checks as Verification | null }]),
    ),
    budget: validateBudget(budgetItems, ctx.rules, ctx.company.entrepreneur_flags),
    budgetItemCount: budgetItems.length,
    documents: ctx.checklist.documents,
    documentsDone: ctx.application.documents,
  });

  await supabase.from("applications").update({ readiness_score: result.score }).eq("id", id);

  const ruleOf = Object.fromEntries(ctx.checklist.items.map((i) => [i.code, i.rule]));
  const scoreColor = result.blocked ? "text-red-700" : result.score >= 80 ? "text-green-800" : "text-amber-800";

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold">Hazırlık skoru</h2>
        <p className={`mt-2 text-4xl font-bold ${scoreColor}`}>{result.score} / 100</p>
        <p className="mt-2 text-sm text-gray-700">
          {result.blocked
            ? "Kırmızı maddeler düzeltilmeden başvuru gönderilmeye hazır sayılmaz."
            : result.score === 100
              ? "Tüm maddeler tamam. Çıktı paketini hazırlayabilirsiniz."
              : "Gönderilebilir durumda; aşağıdaki uyarıları düzeltmek puanınızı artırır."}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Bu skor kurul puanı değildir; dosyanın biçimsel olarak eksiksiz olup olmadığını ölçer.
        </p>
      </section>

      <section>
        <h3 className="font-semibold">Başvuru kontrol listesi</h3>
        <ul className="mt-3 flex flex-col divide-y divide-gray-200 rounded-lg border border-gray-200">
          {result.items.map((i) => {
            const step = FIX_STEP[ruleOf[i.code] as ChecklistRule];
            const tone =
              i.status === "pass" ? "bg-green-100 text-green-900" : i.severity === "blocker" ? "bg-red-100 text-red-900" : "bg-amber-100 text-amber-900";
            return (
              <li key={i.code} className="flex flex-col gap-1 p-3 sm:flex-row sm:items-start sm:gap-3">
                <span className={`w-fit shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${tone}`}>
                  {i.status === "pass" ? "Tamam" : i.severity === "blocker" ? "Engel" : "Uyarı"}
                </span>
                <div className="flex-1">
                  <p className="font-medium">
                    {i.title} <span className="text-xs font-normal text-gray-500">({i.weight} puan)</span>
                  </p>
                  <p className="text-sm text-gray-700">{i.message}</p>
                </div>
                {i.status === "fail" && step && (
                  <Link href={`/panel/basvuru/${id}/${step}`} className="shrink-0 text-sm text-blue-700">
                    Düzelt →
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="font-semibold">Ek belgeler</h3>
        <p className="mt-1 text-sm text-gray-700">Hazır olanları işaretleyin. Belgeleri e-Devlet&apos;te başvuruya siz yükleyeceksiniz.</p>
        <div className="mt-3">
          <DocumentChecklist applicationId={id} documents={ctx.checklist.documents} done={ctx.application.documents} />
        </div>
      </section>
    </div>
  );
}
