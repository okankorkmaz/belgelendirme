import Link from "next/link";
import { notFound } from "next/navigation";
import { loadApplication, requireUser } from "@/lib/applications";
import type { Verification } from "@/lib/ai/verify";
import { DraftEditor } from "../taslak/DraftEditor";
import type { SectionState } from "../taslak/actions";
import { VideoFileCheck } from "./VideoFileCheck";

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await loadApplication(id);
  const VIDEO_SECTION = ctx.program.videoSection;
  const v = ctx.rules.video;
  if (!VIDEO_SECTION || !v) notFound();
  const { supabase } = await requireUser();
  const [{ data: row }, { data: f15 }] = await Promise.all([
    supabase
      .from("sections")
      .select("section_code, content_md, user_edited, checks, generated_by_prompt_version")
      .eq("application_id", id)
      .eq("section_code", VIDEO_SECTION.code)
      .maybeSingle(),
    supabase.from("survey_answers").select("answer").eq("application_id", id).eq("question_code", "F15").maybeSingle(),
  ]);

  const initial: Record<string, SectionState> = row
    ? {
        [row.section_code]: {
          code: row.section_code,
          contentMd: row.content_md,
          userEdited: row.user_edited,
          checks: row.checks as Verification | null,
          promptVersion: row.generated_by_prompt_version,
        },
      }
    : {};

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="text-lg font-semibold">Video pitch (isteğe bağlı)</h2>
        <p className="mt-1 text-gray-700">
          KOSGEB proje tanıtım videosu en fazla {v.maxDurationSec / 60} dakika ve {v.maxSizeBytes / 1_000_000} MB olmalı;
          biçim {v.allowedExtensions.join(", ")}. Senaryo, anketteki 5 maddelik konuşma iskeletinizden (F15) üretilir.
        </p>
        {!f15?.answer?.trim() && (
          <p className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
            F15 cevaplanmamış.{" "}
            <Link href={`/panel/basvuru/${id}/anket`} className="text-blue-700 underline">
              Ankette 5 maddelik iskeleti yazın
            </Link>
            ; yoksa senaryoda [EKSİK BİLGİ] görünür.
          </p>
        )}
      </section>

      <DraftEditor
        applicationId={id}
        sections={[{ code: VIDEO_SECTION.code, title: VIDEO_SECTION.title, wordRange: VIDEO_SECTION.wordRange }]}
        initial={initial}
      />

      <section>
        <h3 className="font-semibold">Video dosyanızı kontrol edin</h3>
        <p className="mt-1 text-sm text-gray-700">
          Dosya bilgisayarınızdan çıkmaz; yalnızca biçim, boyut ve süre tarayıcıda okunur. Videoyu e-Devlet&apos;te siz
          yükleyeceksiniz.
        </p>
        <div className="mt-3">
          <VideoFileCheck rules={v} />
        </div>
      </section>
    </div>
  );
}
