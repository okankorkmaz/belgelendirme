import { loadApplication, requireUser } from "@/lib/applications";
import { buildProposalDocx } from "@/lib/export/docx";
import { toExportPackage } from "@/lib/export/load";
import { loadApplicationData } from "@/lib/readiness";

export const runtime = "nodejs";

const asciiName = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/İ/g, "I")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "basvuru";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await loadApplication(id);
  const pkg = toExportPackage(ctx, await loadApplicationData(id));
  const buf = await buildProposalDocx(pkg);

  const { supabase } = await requireUser();
  await supabase.from("applications").update({ status: "exported" }).eq("id", id);
  await supabase.from("application_events").insert({ application_id: id, step: "cikti", kind: "export" });

  const base = `${pkg.company.tradeName} - Proje Bilgi Dokumani`;
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${asciiName(base)}.docx"; filename*=UTF-8''${encodeURIComponent(base)}.docx`,
      "Cache-Control": "no-store",
    },
  });
}
