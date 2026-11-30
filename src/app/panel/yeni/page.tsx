import Link from "next/link";
import { CompanyFields } from "@/components/CompanyFields";
import { SubmitForm } from "@/components/SubmitForm";
import { getActiveProgramVersion } from "@/lib/applications";
import { PROGRAMS, getProgram, isProgramCode } from "@/lib/programs";
import { createApplication } from "../actions";

export default async function YeniBasvuruPage({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const { program: code } = await searchParams;

  if (!code || !isProgramCode(code)) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <Link href="/panel" className="text-sm text-blue-700">
          ← Başvurularım
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">Hangi programa başvuruyorsunuz?</h1>
        <ul className="mt-6 flex flex-col gap-4">
          {PROGRAMS.map((p) => (
            <li key={p.code}>
              <Link
                href={`/panel/yeni?program=${p.code}`}
                className="block rounded-lg border border-gray-200 p-4 hover:border-blue-700 hover:bg-blue-50"
              >
                <span className="text-xs font-semibold tracking-wide text-gray-600">{p.agency}</span>
                <span className="mt-1 block font-medium">{p.shortName}</span>
                <span className="mt-1 block text-sm text-gray-700">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  const program = getProgram(code);
  const { rules } = await getActiveProgramVersion(code);
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/panel/yeni" className="text-sm text-blue-700">
        ← Program seçimi
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Uygunluk ön kontrolü</h1>
      <p className="mt-2 text-gray-700">
        {program.shortName} için temel koşulları birkaç soruyla kontrol edelim. Bilmediğiniz alanları boş bırakabilirsiniz;
        sonra tamamlarsınız.
      </p>
      <div className="mt-8">
        <SubmitForm action={createApplication} submitLabel="Kontrol et ve başvuru oluştur">
          <CompanyFields program={program} rules={rules} />
        </SubmitForm>
      </div>
    </main>
  );
}
