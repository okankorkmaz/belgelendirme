import { parseNace } from "./nace";
import type { CheckResult, EntrepreneurFlag, ProgramRules } from "./types";

export interface EligibilityInput {
  naceCodes: string[];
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

export function checkEligibility(
  input: EligibilityInput,
  rules: ProgramRules,
  today: Date = new Date(),
): EligibilityResult {
  const r = rules.eligibility;
  const checks: CheckResult[] = [];

  // 1. NACE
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
      (x) => r.allowedNace.sections.includes(x.p!.section) || r.allowedNace.divisions.includes(x.p!.division),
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
            reason: `Girilen kodlar desteklenen alanlarda değil (İmalat, 61, 62, 63, 72).`,
          },
    );
  }

  // 2. Kuruluş yaşı
  if (input.hasTechnogirisimBadge && r.technogirisimBadgeWaivesAge) {
    checks.push({
      code: "YAS",
      title: "İşletme yaşı",
      status: "GECTI",
      reason: "Teknogirişim rozeti olduğu için yaş şartı aranmaz.",
    });
  } else if (!input.foundedOn || !isValidIsoDate(input.foundedOn)) {
    checks.push({ code: "YAS", title: "İşletme yaşı", status: "BELIRSIZ", reason: "Kuruluş tarihi girilmedi." });
  } else {
    const limit = addYears(input.foundedOn, r.maxCompanyAgeYears);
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
        reason: `İşletme ${r.maxCompanyAgeYears} yaşını ${formatTr(limit)} tarihinde dolduracak.`,
      });
    } else {
      checks.push({
        code: "YAS",
        title: "İşletme yaşı",
        status: "GECMEDI",
        reason: `İşletme ${formatTr(limit)} tarihinde ${r.maxCompanyAgeYears} yaşını doldurdu. Teknogirişim rozeti varsa yaş şartı aranmaz.`,
      });
    }
  }

  // 3. Ortaklık payı
  const share = input.founderSharePct;
  if (share === null || share === undefined || Number.isNaN(share)) {
    checks.push({
      code: "ORTAKLIK",
      title: "Girişimcinin ortaklık payı",
      status: "BELIRSIZ",
      reason: "Ortaklık payı girilmedi.",
    });
  } else if (share >= r.minFounderSharePct) {
    checks.push({
      code: "ORTAKLIK",
      title: "Girişimcinin ortaklık payı",
      status: "GECTI",
      reason: `Pay %${share}, asgari %${r.minFounderSharePct}.`,
    });
  } else {
    checks.push({
      code: "ORTAKLIK",
      title: "Girişimcinin ortaklık payı",
      status: "GECMEDI",
      reason: `Pay %${share}; en az %${r.minFounderSharePct} olmalı.`,
    });
  }

  const overall = checks.some((c) => c.status === "GECMEDI")
    ? "UYGUN_DEGIL"
    : checks.some((c) => c.status === "BELIRSIZ")
      ? "EKSIK_BILGI"
      : "UYGUN";

  return { overall, checks };
}
