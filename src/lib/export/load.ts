import "server-only";
import type { ApplicationContext } from "@/lib/applications";
import { LEGAL_FORM_LABELS } from "@/lib/rules/eligibility";
import type { ApplicationData } from "@/lib/readiness";
import type { ExportPackage } from "./types";

export function toExportPackage(ctx: ApplicationContext, data: ApplicationData, today = new Date()): ExportPackage {
  const c = ctx.company;
  const p = ctx.program;
  return {
    documentTitle: p.export.documentTitle,
    programTitle: `${p.name} (${ctx.programVersion})`,
    formTarget: p.export.formTarget,
    includeFounderShare: p.export.includeFounderShare,
    generatedOn: today.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }),
    company: {
      tradeName: c.trade_name,
      taxNo: c.tax_no,
      foundedOn: c.founded_on,
      naceCodes: c.nace_codes,
      employeeCount: c.employee_count,
      founderSharePct: c.founder_share_pct,
      legalForm: p.companyFields.legalForm ? (c.legal_form ? LEGAL_FORM_LABELS[c.legal_form] : null) : undefined,
    },
    sections: p.sections.map((s) => ({ code: s.code, title: s.title, contentMd: data.sections[s.code]?.contentMd ?? "" })),
  };
}
