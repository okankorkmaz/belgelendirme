import Link from "next/link";
import { requireUser } from "@/lib/applications";
import { isProgramCode, getProgram } from "@/lib/programs";
import { signOut } from "@/app/giris/actions";

const STATUS_LABEL: Record<string, string> = {
  draft: "Taslak",
  generating: "Taslak üretiliyor",
  review: "İncelemede",
  exported: "Çıktı alındı",
};

export default async function PanelPage() {
  const { supabase, user } = await requireUser();
  const { data: applications } = await supabase
    .from("applications")
    .select("id, status, updated_at, companies!inner(trade_name), program_versions!inner(programs!inner(code))")
    .order("updated_at", { ascending: false });

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Başvurularım</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-gray-600">
            <span>{user.email}</span>
            <Link href="/panel/sifre" className="text-blue-700 hover:underline">
              Şifre belirle
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-blue-700 hover:underline">
                Çıkış yap
              </button>
            </form>
          </div>
        </div>
        <Link href="/panel/yeni" className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white">
          Yeni başvuru
        </Link>
      </div>

      {applications && applications.length > 0 ? (
        <ul className="mt-8 divide-y divide-gray-200 rounded-lg border border-gray-200">
          {applications.map((a) => {
            const company = a.companies as unknown as { trade_name: string };
            const code = (a.program_versions as unknown as { programs: { code: string } }).programs.code;
            const programName = isProgramCode(code) ? getProgram(code).shortName : code;
            return (
              <li key={a.id}>
                <Link href={`/panel/basvuru/${a.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-gray-50">
                  <span className="flex flex-col">
                    <span className="font-medium">{company.trade_name}</span>
                    <span className="text-sm text-gray-600">{programName}</span>
                  </span>
                  <span className="text-sm text-gray-600">
                    {STATUS_LABEL[a.status] ?? a.status} ·{" "}
                    {new Date(a.updated_at).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-8 rounded-md bg-gray-50 p-4">
          Henüz başvurunuz yok. &quot;Yeni başvuru&quot; ile uygunluk kontrolüne başlayın; yaklaşık 2 dakika sürer.
        </p>
      )}
    </main>
  );
}
