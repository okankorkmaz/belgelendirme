import Link from "next/link";
import { StepNav } from "@/components/StepNav";
import { loadApplication } from "@/lib/applications";

export default async function BasvuruLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { company, programVersion } = await loadApplication(id);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/panel" className="text-sm text-blue-700">
        ← Başvurularım
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">{company.trade_name}</h1>
      <p className="mt-1 text-sm text-gray-600">
        KOSGEB İş Geliştirme Desteği · kural seti {programVersion}
      </p>
      <div className="mt-6">
        <StepNav applicationId={id} />
      </div>
      <div className="mt-8">{children}</div>
    </main>
  );
}
