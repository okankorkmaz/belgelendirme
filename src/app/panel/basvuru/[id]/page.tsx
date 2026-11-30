import Link from "next/link";
import { EligibilityResultView } from "@/components/EligibilityResultView";
import { loadApplication } from "@/lib/applications";

export default async function UygunlukPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { application, program } = await loadApplication(id);

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">Uygunluk ön kontrolü</h2>
      {application.eligibility ? (
        <EligibilityResultView result={application.eligibility} agency={program.agency} />
      ) : (
        <p>Uygunluk henüz hesaplanmadı.</p>
      )}
      <p className="text-sm text-gray-700">
        Bilgileri değiştirmek için şirket profilini güncelleyin; kontrol otomatik yenilenir.
      </p>
      <div>
        <Link href={`/panel/basvuru/${id}/profil`} className="rounded-md bg-blue-700 px-5 py-2.5 font-medium text-white">
          Şirket profiline geç
        </Link>
      </div>
    </div>
  );
}
