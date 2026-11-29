import { loadApplication, requireUser } from "@/lib/applications";
import { SECTIONS } from "@/lib/ai/prompts";
import type { Verification } from "@/lib/ai/verify";
import { SURVEY_CODES } from "@/lib/survey";
import type { SectionState } from "./actions";
import { DraftEditor } from "./DraftEditor";

export default async function TaslakPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await loadApplication(id);
  const { supabase } = await requireUser();
  const [{ data: rows }, { data: answers }] = await Promise.all([
    supabase
      .from("sections")
      .select("section_code, content_md, user_edited, checks, generated_by_prompt_version")
      .eq("application_id", id),
    supabase.from("survey_answers").select("question_code, answer").eq("application_id", id),
  ]);

  const answered = new Set((answers ?? []).filter((a) => a.answer.trim()).map((a) => a.question_code));
  const missingQuestions = SURVEY_CODES.filter((c) => !answered.has(c));

  const initial: Record<string, SectionState> = Object.fromEntries(
    (rows ?? []).map((r) => [
      r.section_code,
      {
        code: r.section_code,
        contentMd: r.content_md,
        userEdited: r.user_edited,
        checks: r.checks as Verification | null,
        promptVersion: r.generated_by_prompt_version,
      },
    ]),
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">AI taslak</h2>
        <p className="mt-1 text-gray-700">
          Her bölüm yalnızca anket ve bütçe verilerinizden üretilir. Üretilen metni düzenleyebilirsiniz; kaynakta
          olmayan rakamlar ve eksik bilgiler işaretlenir.
        </p>
      </div>
      {missingQuestions.length > 0 && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
          Cevaplanmamış sorular: {missingQuestions.join(", ")}. Bu bilgiler taslakta [EKSİK BİLGİ] olarak görünecek.
        </p>
      )}
      <DraftEditor
        applicationId={id}
        sections={SECTIONS.map((s) => ({ code: s.code, title: s.title, wordRange: s.deterministic ? null : s.wordRange }))}
        initial={initial}
      />
    </div>
  );
}
