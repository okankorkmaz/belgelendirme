"use server";

import { z } from "zod";
import { loadApplication, requireUser } from "@/lib/applications";
import { validateBudget, type BudgetResult } from "@/lib/rules/budget";
import { STEP_SLUGS } from "@/lib/steps";

const answerSchema = z.object({
  code: z.string().min(1),
  answer: z.string().max(10_000, "Cevap 10.000 karakteri geçemez."),
});

export async function saveAnswer(applicationId: string, code: string, answer: string): Promise<{ error?: string }> {
  const parsed = answerSchema.safeParse({ code, answer });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ctx = await loadApplication(applicationId); // sahiplik kontrolü (RLS de engeller)
  if (!ctx.program.survey.some((q) => q.code === parsed.data.code)) return { error: "Bilinmeyen soru." };
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("survey_answers")
    .upsert({ application_id: applicationId, question_code: parsed.data.code, answer: parsed.data.answer });
  return error ? { error: "Kaydedilemedi." } : {};
}

const budgetSchema = z
  .array(
    z.object({
      id: z.string().min(1),
      category: z.string().min(1),
      description: z.string().max(500),
      amountTry: z.number(),
    }),
  )
  .max(100, "En fazla 100 kalem girilebilir.");

export async function saveBudget(
  applicationId: string,
  items: z.infer<typeof budgetSchema>,
): Promise<{ error?: string; result?: BudgetResult }> {
  const parsed = budgetSchema.safeParse(items);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ctx = await loadApplication(applicationId);
  const result = validateBudget(parsed.data, ctx.rules, ctx.company.entrepreneur_flags);

  // Geçersiz tutarlı kalemler kaydedilmez; kullanıcı ekranda düzeltir.
  const savable = parsed.data.filter((i) => Number.isFinite(i.amountTry) && i.amountTry > 0);

  const { supabase } = await requireUser();
  const { error: delError } = await supabase.from("budget_items").delete().eq("application_id", applicationId);
  if (delError) return { error: "Bütçe kaydedilemedi." };

  if (savable.length > 0) {
    const { error } = await supabase.from("budget_items").insert(
      savable.map((i) => ({
        application_id: applicationId,
        category: i.category,
        description: i.description,
        amount_try: i.amountTry,
        validation: result.issues.filter((iss) => iss.itemIds.includes(i.id)),
      })),
    );
    if (error) return { error: "Bütçe kaydedilemedi." };
  }
  return { result };
}

const stepViewSchema = z.object({
  applicationId: z.string().uuid(),
  step: z.string().refine((s) => STEP_SLUGS.includes(s)),
});

/** Pilot ölçümü için adım görüntülemesini kaydeder. RLS yalnızca kendi başvurusuna yazmaya izin verir. */
export async function trackStepView(applicationId: string, step: string): Promise<void> {
  const parsed = stepViewSchema.safeParse({ applicationId, step });
  if (!parsed.success) return;
  const { supabase } = await requireUser();
  await supabase.from("application_events").insert({ application_id: applicationId, step, kind: "view" });
}
