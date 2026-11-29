/** Bir program versiyonunun deterministik kuralları. `program_versions.rules` kolonunda aynı şekliyle saklanır. */
export interface ProgramRules {
  eligibility: {
    /** Uygun NACE kodları: bölüm harfi ("C") veya iki haneli bölüm kodu ("62"). */
    allowedNace: { sections: string[]; divisions: string[] };
    /** Kuruluştan itibaren dolmamış olması gereken yıl sayısı. */
    maxCompanyAgeYears: number;
    /** Teknogirişim rozeti varsa yaş şartı aranmaz. */
    technogirisimBadgeWaivesAge: boolean;
    /** Girişimcinin işletmedeki asgari ortaklık payı (yüzde). */
    minFounderSharePct: number;
  };
  budget: {
    supportedCategories: BudgetCategoryRule[];
    /** Desteklenmeyen kalemler: açıklamada bu anahtar kelimeler geçerse engellenir. */
    unsupportedKeywords: { keyword: string; label: string }[];
    /** Gider kalemi (kategori) başına üst limit, TL. */
    maxPerCategoryTry: number;
    /** Kadın/genç/engelli/gazi/şehit yakını girişimci için kategori başına ek limit, TL. */
    bonusPerCategoryTry: number;
    bonusEntrepreneurFlags: EntrepreneurFlag[];
  };
  /** Proje tanıtım videosu yükleme şartları. */
  video: {
    maxDurationSec: number;
    maxSizeBytes: number;
    /** Küçük harf, noktasız uzantılar. */
    allowedExtensions: string[];
  };
}

export interface BudgetCategoryRule {
  code: BudgetCategory;
  label: string;
}

export type BudgetCategory = "personel" | "makine_techizat_kalip" | "yazilim" | "hizmet_alimi";

export type EntrepreneurFlag = "kadin" | "genc" | "engelli" | "gazi" | "sehit_yakini";

export type CheckStatus = "GECTI" | "GECMEDI" | "BELIRSIZ";

export interface CheckResult {
  code: string;
  title: string;
  status: CheckStatus;
  reason: string;
}
