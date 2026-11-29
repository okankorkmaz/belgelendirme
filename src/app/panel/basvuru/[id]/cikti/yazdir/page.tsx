import { MarkdownBlocks } from "@/components/MarkdownBlocks";
import { loadApplication } from "@/lib/applications";
import { toExportPackage } from "@/lib/export/load";
import { loadApplicationData } from "@/lib/readiness";
import { PrintButton } from "./PrintButton";

/** WORD ile aynı içeriğin yazdırılabilir görünümü. PDF, tarayıcının "PDF olarak kaydet" seçeneğiyle alınır. */
export default async function YazdirPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = toExportPackage(await loadApplication(id), await loadApplicationData(id));

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm print:hidden sm:flex-row sm:items-center sm:justify-between">
        <p>Yazdırma penceresinde hedef olarak &quot;PDF olarak kaydet&quot;i seçin.</p>
        <PrintButton />
      </div>
      <header>
        <h2 className="text-2xl font-bold">{pkg.documentTitle}</h2>
        <p className="mt-1 font-semibold">{pkg.company.tradeName}</p>
        <p className="text-sm text-gray-600">
          {pkg.programTitle} · Taslak, {pkg.generatedOn}
        </p>
      </header>
      {pkg.sections.map((s, i) => (
        <section key={s.code} className="break-inside-avoid-page">
          <h3 className="mb-2 text-lg font-semibold">
            {i + 1}. {s.title}
          </h3>
          {s.contentMd.trim() ? (
            <MarkdownBlocks markdown={s.contentMd} />
          ) : (
            <p className="italic">[EKSİK BİLGİ: bu bölüm henüz yazılmadı]</p>
          )}
        </section>
      ))}
    </article>
  );
}
