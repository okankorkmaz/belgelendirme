import Link from "next/link";
import { loadApplication } from "@/lib/applications";
import { buildFieldMap } from "@/lib/export/fieldMap";
import { toExportPackage } from "@/lib/export/load";
import { computeReadiness, loadApplicationData } from "@/lib/readiness";
import { CopyButton } from "./CopyButton";

export default async function CiktiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await loadApplication(id);
  const data = await loadApplicationData(id);
  const [result, pkg] = [await computeReadiness(ctx, data), toExportPackage(ctx, data)];
  const fields = buildFieldMap(pkg);
  const targets = [...new Set(fields.map((f) => f.target))];
  const docs = ctx.checklist.documents;
  const base = `/panel/basvuru/${id}`;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Çıktı paketi</h2>
        <p className={`rounded-md border p-3 text-sm ${result.blocked ? "border-red-300 bg-red-50" : "border-gray-200"}`}>
          Hazırlık skoru: <strong>{result.score} / 100</strong>.{" "}
          {result.blocked ? (
            <>
              Engel maddeler var; dosyayı taslak olarak indirebilirsiniz ama göndermeden önce{" "}
              <Link href={`${base}/kontrol`} className="text-blue-700 underline">
                kontrol listesini
              </Link>{" "}
              tamamlayın.
            </>
          ) : (
            "Dosya biçimsel olarak gönderilebilir durumda."
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={`${base}/cikti/word`} className="rounded-md bg-blue-700 px-4 py-2 text-white hover:bg-blue-800">
            WORD indir (.docx)
          </a>
          <Link href={`${base}/cikti/yazdir`} className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100">
            PDF için yazdırma görünümü
          </Link>
        </div>
        <p className="text-xs text-gray-500">
          Dosya &quot;{pkg.documentTitle}&quot; başlık sırasındadır. Göndermeden önce her bölümü okuyup doğrulayın;
          başvuruyu {ctx.program.export.applyChannel} üzerinden siz gönderirsiniz.
        </p>
      </section>

      <section>
        <h3 className="font-semibold">{ctx.program.export.applyChannel} alan eşleme rehberi</h3>
        <p className="mt-1 text-sm text-gray-700">
          {ctx.program.export.formTarget} içinde ilgili alanı açın, buradaki metni kopyalayıp yapıştırın.
        </p>
        {targets.map((t) => (
          <div key={t} className="mt-4">
            <h4 className="text-sm font-semibold text-gray-800">{t}</h4>
            <ul className="mt-2 flex flex-col divide-y divide-gray-200 rounded-lg border border-gray-200">
              {fields
                .filter((f) => f.target === t)
                .map((f) => (
                  <li key={f.field} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-start sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {f.field} <span className="text-xs font-normal text-gray-500">({f.source})</span>
                      </p>
                      {f.value ? (
                        <p className="mt-1 line-clamp-3 whitespace-pre-line break-words text-sm text-gray-700">{f.value}</p>
                      ) : (
                        <p className="mt-1 text-sm text-amber-800">Boş. Önce ilgili adımı doldurun.</p>
                      )}
                    </div>
                    <CopyButton value={f.value} label={f.field} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h3 className="font-semibold">Ek belge kontrol listesi</h3>
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {docs.map((d) => {
            const ok = !!ctx.application.documents[d.code];
            return (
              <li key={d.code} className="flex gap-2">
                <span aria-hidden>{ok ? "☑" : "☐"}</span>
                <span>
                  {d.title}
                  {d.optional && <span className="text-gray-500"> (isteğe bağlı)</span>}
                  <span className="sr-only">{ok ? " hazır" : " hazır değil"}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <Link href={`${base}/kontrol`} className="mt-2 inline-block text-sm text-blue-700">
          Belgeleri kontrol adımında işaretleyin →
        </Link>
      </section>
    </div>
  );
}
