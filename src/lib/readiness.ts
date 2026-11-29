import "server-only";
import { requireUser, type ApplicationContext } from "@/lib/applications";
import { SECTIONS } from "@/lib/ai/prompts";
import type { Verification } from "@/lib/ai/verify";
import { computeCompliance, type ComplianceResult } from "@/lib/compliance";
import { validateBudget } from "@/lib/rules/budget";
import { SURVEY_CODES } from "@/lib/survey";

export interface ApplicationData {
  answers: Record<string, string>;
  budgetItems: { id: string; category: string; description: string; amountTry: number }[];
  sections: Record<string, { contentMd: string; checks: Verification | null }>;
}

/** Bir başvurunun anket, bütçe ve bölüm verilerini tek seferde yükler (RLS kapsamında). */
export async function loadApplicationData(applicationId: string): Promise<ApplicationData> {
  const { supabase } = await requireUser();
  const [{ data: answers }, { data: budgetRows }, { data: sectionRows }] = await Promise.all([
    supabase.from("survey_answers").select("question_code, answer").eq("application_id", applicationId),
    supabase.from("budget_items").select("id, category, description, amount_try").eq("application_id", applicationId),
    supabase.from("sections").select("section_code, content_md, checks").eq("application_id", applicationId),
  ]);
  return {
    answers: Object.fromEntries((answers ?? []).map((a) => [a.question_code, a.answer as string])),
    budgetItems: (budgetRows ?? []).map((b) => ({
      id: b.id,
      category: b.category,
      description: b.description,
      amountTry: Number(b.amount_try),
    })),
    sections: Object.fromEntries(
      (sectionRows ?? []).map((s) => [s.section_code, { contentMd: s.content_md as string, checks: s.checks as Verification | null }]),
    ),
  };
}

/** Hazırlık skorunu hesaplar ve başvuruya yazar. */
export async function computeReadiness(ctx: ApplicationContext, data: ApplicationData): Promise<ComplianceResult> {
  const result = computeCompliance(ctx.checklist.items, {
    eligibility: ctx.application.eligibility,
    answeredCodes: Object.entries(data.answers)
      .filter(([, a]) => a.trim())
      .map(([c]) => c),
    surveyCodes: SURVEY_CODES,
    expectedSections: SECTIONS.map((s) => ({ code: s.code, title: s.title })),
    sections: data.sections,
    budget: validateBudget(data.budgetItems, ctx.rules, ctx.company.entrepreneur_flags),
    budgetItemCount: data.budgetItems.length,
    documents: ctx.checklist.documents,
    documentsDone: ctx.application.documents,
  });
  const { supabase } = await requireUser();
  await supabase.from("applications").update({ readiness_score: result.score }).eq("id", ctx.application.id);
  return result;
}
