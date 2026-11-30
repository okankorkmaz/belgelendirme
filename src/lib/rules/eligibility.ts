import { parseNace } from "./nace";
import type { CheckResult, EntrepreneurFlag, LegalForm, ProgramRules } from "./types";

export const LEGAL_FORM_LABELS: Record<LegalForm, string> = {
  sahis: "Şahıs işletmesi",
  limited: "Limited şirket",
  anonim: "Anonim şirket",
  kooperatif: "Kooperatif",
  diger: "Diğer",
};

export interface EligibilityInput {
  naceCodes: string[];
  employeeCount?: number | null;
  legalForm?: LegalForm | null;
  /** Beyan kodu → evet/hayır; cevaplanmamışsa yok ya da null. */
  declarations?: Record<string, boolean | null | undefined>;
  /** ISO tarih (YYYY-MM-DD) veya boş. */
  foundedOn?: string | null;
  founderSharePct?: number | null;
  hasTechnogirisimBadge?: boolean;
  entrepreneurFlags?: EntrepreneurFlag[];
}

export interface EligibilityResult {
  overall: "UYGUN" | "UYGUN_DEGIL" | "EKSIK_BILGI";
  checks: CheckResult[];
}

/** Kuruluştan `years` yıl sonraki tarih; 29 Şubat 28 Şubat'a yuvarlanır. */
function addYears(dateIso: string, years: number): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  const target = new Date(Date.UTC(y + years, m - 1, d));
  if (target.getUTCMonth() !== m - 1) target.setUTCDate(0);
  return target;
}

function isValidIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function formatTr(date: Date): string {
  return date.toLocaleDateString("tr-TR", { timeZone: "UTC" });
}

function naceSummary(n: { sections: string[]; divisions: string[] }): string {
  const sections = n.sections.map((x) => (x === "C" ? "İmalat" : `${x} bölümü`));
  return [...sections, ...n.divisions].join(", ");
}

export function checkEligibility(
  input: EligibilityInput,
  rules: ProgramRules,
  today: Date = new Date(),
): EligibilityResult {
  const r = rules.eligibility;
  const checks: CheckResult[] = [];

  // 1. NACE
  if (r.allowedNace) {
    const allowedNace = r.allowedNace;
    const parsed = input.naceCodes.map((c) => ({ c, p: parseNace(c) }));
    const valid = parsed.filter((x) => x.p !== null);
    if (valid.length === 0) {
      checks.push({
        code: "NACE",
        title: "Faaliyet alanı (NACE kodu)",
        status: "BELIRSIZ",
        reason:
          input.naceCodes.length === 0
            ? "NACE kodu girilmedi."
            : `Girilen kod(lar) tanınmadı: ${input.naceCodes.join(", ")}.`,
      });
    } else {
      const match = valid.find(
        (x) => allowedNace.sections.includes(x.p!.section) || allowedNace.divisions.includes(x.p!.division),
      );
      checks.push(
        match
          ? {
              code: "NACE",
              title: "Faaliyet alanı (NACE kodu)",
              status: "GECTI",
              reason: `${match.c} kodu desteklenen alanlar arasında.`,
            }
          : {
              code: "NACE",
              title: "Faaliyet alanı (NACE kodu)",
              status: "GECMEDI",
              reason: `Girilen kodlar desteklenen alanlarda değil (${naceSummary(allowedNace)}).`,
            },
      );
    }
  }

  // 2. Kuruluş yaşı
  if (r.maxCompanyAgeYears !== undefined) {
    const maxAge = r.maxCompanyAgeYears;
    if (input.hasTechnogirisimBadge && r.technogirisimBadgeWaivesAge) {
      checks.push({
        code: "YAS",
        title: "İşletme yaşı",
        status: "GECTI",
        reason: "Teknogirişim rozeti olduğu için yaş şartı aranmaz.",
      });
    } else if (!input.foundedOn || !isValidIsoDate(input.foundedOn)) {
      checks.push({
        code: "YAS",
        title: "İşletme yaşı",
        status: "BELIRSIZ",
        reason: "Kuruluş tarihi girilmedi.",
      });
    } else {
      const limit = addYears(input.foundedOn, maxAge);
      const founded = new Date(`${input.foundedOn}T00:00:00Z`);
      const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      if (founded > todayUtc) {
        checks.push({
          code: "YAS",
          title: "İşletme yaşı",
          status: "BELIRSIZ",
          reason: "Kuruluş tarihi bugünden sonra görünüyor; tarihi kontrol edin.",
        });
      } else if (todayUtc < limit) {
        checks.push({
          code: "YAS",
          title: "İşletme yaşı",
          status: "GECTI",
          reason: `İşletme ${maxAge} yaşını ${formatTr(limit)} tarihinde dolduracak.`,
        });
      } else {
        checks.push({
          code: "YAS",
          title: "İşletme yaşı",
          status: "GECMEDI",
          reason: `İşletme ${formatTr(limit)} tarihinde ${maxAge} yaşını doldurdu.${r.technogirisimBadgeWaivesAge ? " Teknogirişim rozeti varsa yaş şartı aranmaz." : ""}`,
        });
      }
    }
  }

  // 3. Ortaklık payı
  if (r.minFounderSharePct !== undefined) {
    const minShare = r.minFounderSharePct;
    const share = input.founderSharePct;
    if (share === null || share === undefined || Number.isNaN(share)) {
      checks.push({
        code: "ORTAKLIK",
        title: "Girişimcinin ortaklık payı",
        status: "BELIRSIZ",
        reason: "Ortaklık payı girilmedi.",
      });
    } else if (share >= minShare) {
      checks.push({
        code: "ORTAKLIK",
        title: "Girişimcinin ortaklık payı",
        status: "GECTI",
        reason: `Pay %${share}, asgari %${minShare}.`,
      });
    } else {
      checks.push({
        code: "ORTAKLIK",
        title: "Girişimcinin ortaklık payı",
        status: "GECMEDI",
        reason: `Pay %${share}; en az %${minShare} olmalı.`,
      });
    }
  }

  // 4. Şirket türü
  if (r.allowedLegalForms) {
    const allowed = r.allowedLegalForms.map((f) => LEGAL_FORM_LABELS[f]).join(", ");
    const title = "Şirket türü";
    if (!input.legalForm) {
      checks.push({
        code: "SIRKET_TURU",
        title,
        status: "BELIRSIZ",
        reason: "Şirket türü seçilmedi.",
      });
    } else if (r.allowedLegalForms.includes(input.legalForm)) {
      checks.push({
        code: "SIRKET_TURU",
        title,
        status: "GECTI",
        reason: `${LEGAL_FORM_LABELS[input.legalForm]} başvurabilir.`,
      });
    } else {
      checks.push({
        code: "SIRKET_TURU",
        title,
        status: "GECMEDI",
        reason: `${LEGAL_FORM_LABELS[input.legalForm]} başvuramaz; başvurabilenler: ${allowed}.`,
      });
    }
  }

  // 5. Çalışan sayısı (KOBİ)
  if (r.maxEmployees !== undefined) {
    const title = "Çalışan sayısı (KOBİ)";
    const n = input.employeeCount;
    if (n === null || n === undefined || Number.isNaN(n)) {
      checks.push({
        code: "CALISAN",
        title,
        status: "BELIRSIZ",
        reason: "Çalışan sayısı girilmedi.",
      });
    } else if (n <= r.maxEmployees) {
      checks.push({
        code: "CALISAN",
        title,
        status: "GECTI",
        reason: `${n} çalışan; en fazla ${r.maxEmployees}.`,
      });
    } else {
      checks.push({
        code: "CALISAN",
        title,
        status: "GECMEDI",
        reason: `${n} çalışan; KOBİ sınırı ${r.maxEmployees}.`,
      });
    }
  }

  // 6. Beyanlar
  for (const d of r.declarations ?? []) {
    const answer = input.declarations?.[d.code];
    if (answer === null || answer === undefined) {
      checks.push({
        code: d.code,
        title: d.title,
        status: "BELIRSIZ",
        reason: `Cevaplanmadı: ${d.question}`,
      });
    } else if (answer === d.passWhen) {
      checks.push({
        code: d.code,
        title: d.title,
        status: "GECTI",
        reason: "Beyanınıza göre koşul sağlanıyor.",
      });
    } else {
      checks.push({
        code: d.code,
        title: d.title,
        status: "GECMEDI",
        reason: d.failReason,
      });
    }
  }

  const overall = checks.some((c) => c.status === "GECMEDI")
    ? "UYGUN_DEGIL"
    : checks.some((c) => c.status === "BELIRSIZ")
      ? "EKSIK_BILGI"
      : "UYGUN";

  return { overall, checks };
}
