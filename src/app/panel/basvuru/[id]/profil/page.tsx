import Link from "next/link";
import { CompanyFields } from "@/components/CompanyFields";
import { EligibilityResultView } from "@/components/EligibilityResultView";
import { SubmitForm } from "@/components/SubmitForm";
import { loadApplication } from "@/lib/applications";
import { updateCompanyProfile } from "../../../actions";

export default async function ProfilPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { company, application, program, rules } = await loadApplication(id);
  const minShare = rules.eligibility.minFounderSharePct;
  const share = company.founder_share_pct;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">Şirket profili</h2>
      {minShare !== undefined && share !== null && share < minShare && (
        <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
          Girişimcinin ortaklık payı %{share}. Program için en az %{minShare} olmalı.
        </p>
      )}
      <SubmitForm action={updateCompanyProfile.bind(null, id)} submitLabel="Kaydet ve uygunluğu yenile">
        <CompanyFields company={company} full program={program} rules={rules} declarations={application.declarations} />
      </SubmitForm>
      {application.eligibility && <EligibilityResultView result={application.eligibility} agency={program.agency} />}
      <div>
        <Link href={`/panel/basvuru/${id}/anket`} className="text-blue-700">
          Proje anketine geç →
        </Link>
      </div>
    </div>
  );
}
