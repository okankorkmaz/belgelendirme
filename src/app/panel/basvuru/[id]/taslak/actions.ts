"use server";

import { z } from "zod";
import { loadApplication, requireUser } from "@/lib/applications";
import { buildSectionContext, type ContextInput } from "@/lib/ai/context";
import { AiConfigError, generateSection } from "@/lib/ai/generate";
import { allSections } from "@/lib/programs";
import { verifyOutput, type Verification } from "@/lib/ai/verify";

export interface SectionState {
  code: string;
  contentMd: string;
  userEdited: boolean;
  checks: Verification | null;
  promptVersion: string | null;
}

async function loadContextInput(applicationId: string): Promise<ContextInput> {
  const ctx = await loadApplication(applicationId);
  const { supabase } = await requireUser();
  const [{ data: answers }, { data: budget }] = await Promise.all([
    supabase.from("survey_answers").select("question_code, answer").eq("application_id", applicationId),
    supabase.from("budget_items").select("category, description, amount_try").eq("application_id", applicationId),
  ]);
  return {
    company: ctx.company,
    answers: Object.fromEntries((answers ?? []).map((a) => [a.question_code, a.answer])),
    budget: (budget ?? []).map((b) => ({ ...b, amount_try: Number(b.amount_try) })),
    rules: ctx.rules,
    program: ctx.program,
  };
}

export async function generateSectionAction(
  applicationId: string,
  code: string,
): Promise<{ section?: SectionState; error?: string }> {
  const input = await loadContextInput(applicationId);
  const def = allSections(input.program).find((s) => s.code === code);
  if (!def) return { error: "Bilinmeyen bölüm." };

  let generated;
  try {
    generated = await generateSection(def, input, applicationId);
  } catch (e) {
    if (e instanceof AiConfigError) return { error: e.message };
    console.error("AI üretim hatası", e);
    return { error: "Taslak üretilemedi. Biraz sonra tekrar deneyin." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.from("sections").upsert(
    {
      application_id: applicationId,
      section_code: code,
      content_md: generated.contentMd,
      source_questions: def.questions,
      generated_by_prompt_version: generated.promptVersion,
      user_edited: false,
      word_count: generated.verification.wordCount,
      checks: generated.verification,
    },
    { onConflict: "application_id,section_code" },
  );
  if (error) return { error: "Taslak kaydedilemedi." };
  await supabase.from("applications").update({ status: "review" }).eq("id", applicationId);

  return {
    section: {
      code,
      contentMd: generated.contentMd,
      userEdited: false,
      checks: generated.verification,
      promptVersion: generated.promptVersion,
    },
  };
}

const editSchema = z.object({ code: z.string(), content: z.string().max(30_000) });

export async function saveSectionEdit(
  applicationId: string,
  code: string,
  content: string,
): Promise<{ section?: SectionState; error?: string }> {
  const parsed = editSchema.safeParse({ code, content });
  if (!parsed.success) return { error: "Geçersiz bölüm." };
  const input = await loadContextInput(applicationId);
  const def = allSections(input.program).find((s) => s.code === code);
  if (!def) return { error: "Geçersiz bölüm." };

  const checks = verifyOutput(parsed.data.content, buildSectionContext(def, input), {
    allowedNumbers: input.program.constantNumbers,
    wordRange: def.deterministic ? undefined : def.wordRange,
  });

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("sections")
    .upsert(
      {
        application_id: applicationId,
        section_code: code,
        content_md: parsed.data.content,
        source_questions: def.questions,
        user_edited: true,
        word_count: checks.wordCount,
        checks,
      },
      { onConflict: "application_id,section_code" },
    )
    .select("generated_by_prompt_version")
    .single();
  if (error) return { error: "Kaydedilemedi." };

  return {
    section: {
      code,
      contentMd: parsed.data.content,
      userEdited: true,
      checks,
      promptVersion: data?.generated_by_prompt_version ?? null,
    },
  };
}
