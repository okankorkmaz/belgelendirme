import Link from "next/link";
import { CompanyFields } from "@/components/CompanyFields";
import { SubmitForm } from "@/components/SubmitForm";
import { createApplication } from "../actions";

export default function YeniBasvuruPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/panel" className="text-sm text-blue-700">
        ← Başvurularım
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Uygunluk ön kontrolü</h1>
      <p className="mt-2 text-gray-700">
        KOSGEB İş Geliştirme Desteği için temel koşulları birkaç soruyla kontrol edelim. Bilmediğiniz alanları boş
        bırakabilirsiniz; sonra tamamlarsınız.
      </p>
      <div className="mt-8">
        <SubmitForm action={createApplication} submitLabel="Kontrol et ve başvuru oluştur">
          <CompanyFields />
        </SubmitForm>
      </div>
    </main>
  );
}
