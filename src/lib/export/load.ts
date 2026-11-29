import "server-only";
import type { ApplicationContext } from "@/lib/applications";
import { SECTIONS } from "@/lib/ai/prompts";
import type { ApplicationData } from "@/lib/readiness";
import type { ExportPackage } from "./types";

export function toExportPackage(ctx: ApplicationContext, data: ApplicationData, today = new Date()): ExportPackage {
  const c = ctx.company;
  return {
    documentTitle: "II. Bölüm Proje Bilgi Dokümanı",
    programTitle: `KOSGEB Girişimci Destek Programı – İş Geliştirme Desteği (${ctx.programVersion})`,
    generatedOn: today.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }),
    company: {
      tradeName: c.trade_name,
      taxNo: c.tax_no,
      foundedOn: c.founded_on,
      naceCodes: c.nace_codes,
      employeeCount: c.employee_count,
      founderSharePct: c.founder_share_pct,
    },
    sections: SECTIONS.map((s) => ({ code: s.code, title: s.title, contentMd: data.sections[s.code]?.contentMd ?? "" })),
  };
}
