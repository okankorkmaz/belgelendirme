import Link from "next/link";
import { loadApplication, requireUser } from "@/lib/applications";
import { SurveyForm } from "./SurveyForm";

export default async function AnketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { program } = await loadApplication(id);
  const { supabase } = await requireUser();
  const { data } = await supabase.from("survey_answers").select("question_code, answer").eq("application_id", id);
  const answers = Object.fromEntries((data ?? []).map((r) => [r.question_code, r.answer]));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Proje anketi</h2>
        <p className="mt-1 text-gray-700">
          Cevaplar yazdıkça kaydedilir. Yapay zekâ taslağı yalnızca buraya yazdıklarınızdan üretecek; rakam ve iddiaları
          somut yazın.
        </p>
      </div>
      <SurveyForm applicationId={id} initialAnswers={answers} questions={program.survey} />
      <div>
        <Link href={`/panel/basvuru/${id}/butce`} className="rounded-md bg-blue-700 px-5 py-2.5 font-medium text-white">
          Bütçe sihirbazına geç
        </Link>
      </div>
    </div>
  );
}
