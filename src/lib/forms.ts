import { z } from "zod";
import type { DeclarationRule, EntrepreneurFlag } from "@/lib/rules/types";

export const ENTREPRENEUR_FLAG_OPTIONS: { value: EntrepreneurFlag; label: string }[] = [
  { value: "kadin", label: "Kadın girişimci" },
  { value: "genc", label: "Genç girişimci" },
  { value: "engelli", label: "Engelli girişimci" },
  { value: "gazi", label: "Gazi" },
  { value: "sehit_yakini", label: "Şehit yakını" },
];

/** "62.01.01, 63.11" → ["62.01.01", "63.11"] */
export function parseNaceList(input: string): string[] {
  return input
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Türkçe tutar girişini sayıya çevirir: "1.250.000", "1.250.000,50", "1250000", "12,5".
 * Geçersizse NaN.
 */
export function parseTryAmount(input: string): number {
  const s = input.replace(/\s|TL|₺/gi, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(s)) return Number.NaN;
  return Number(s.replace(/\./g, "").replace(",", "."));
}

const optionalNumber = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(String(v).replace(",", "."))),
    z.number().min(min).max(max).nullable(),
  );

const optionalDate = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-AA-GG biçiminde olmalı.").nullable(),
);

/** Adım 0: uygunluk ön kontrolü. */
export const eligibilityFormSchema = z.object({
  tradeName: z.string().trim().min(2, "Ticaret unvanını girin."),
  naceCodes: z.string().default("").transform(parseNaceList),
  foundedOn: optionalDate,
  founderSharePct: optionalNumber(0, 100),
  hasTechnogirisimBadge: z.preprocess((v) => v === "on" || v === true, z.boolean()),
  entrepreneurFlags: z.array(z.enum(["kadin", "genc", "engelli", "gazi", "sehit_yakini"])).default([]),
  employeeCount: optionalNumber(0, 100000),
  legalForm: z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    z.enum(["sahis", "limited", "anonim", "kooperatif", "diger"]).nullable(),
  ),
  programCode: z.string().optional(),
});

/** Adım 1: şirket profili. */
export const companyProfileSchema = eligibilityFormSchema.extend({
  taxNo: z.preprocess(
    (v) => (v === "" ? null : v),
    z
      .string()
      .regex(/^\d{10,11}$/, "Vergi numarası 10, TC kimlik numarası 11 haneli olmalı.")
      .nullable(),
  ),
});

/** Beyan sorularının cevapları: `decl_<KOD>` alanı "evet" / "hayir"; boş bırakılan alınmaz. */
export function parseDeclarations(formData: FormData, rules: DeclarationRule[] = []): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const d of rules) {
    const v = formData.get(`decl_${d.code}`);
    if (v === "evet") out[d.code] = true;
    else if (v === "hayir") out[d.code] = false;
  }
  return out;
}

export function formDataToObject(formData: FormData, arrayKeys: string[] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (arrayKeys.includes(key)) {
      out[key] = [...((out[key] as unknown[]) ?? []), value];
    } else {
      out[key] = value;
    }
  }
  for (const k of arrayKeys) out[k] ??= [];
  return out;
}
