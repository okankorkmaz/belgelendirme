/** Bir program versiyonunun deterministik kuralları. `program_versions.rules` kolonunda aynı şekliyle saklanır. */
export interface ProgramRules {
  /** Tanımlanmayan kontrol bu programda aranmaz. */
  eligibility: {
    /** Uygun NACE kodları: bölüm harfi ("C") veya iki haneli bölüm kodu ("62"). */
    allowedNace?: { sections: string[]; divisions: string[] };
    /** Kuruluştan itibaren dolmamış olması gereken yıl sayısı. */
    maxCompanyAgeYears?: number;
    /** Teknogirişim rozeti varsa yaş şartı aranmaz. */
    technogirisimBadgeWaivesAge?: boolean;
    /** Girişimcinin işletmedeki asgari ortaklık payı (yüzde). */
    minFounderSharePct?: number;
    /** Azami çalışan sayısı (KOBİ tanımı için 249). */
    maxEmployees?: number;
    /** Başvurabilecek şirket türleri. */
    allowedLegalForms?: LegalForm[];
    /** Kullanıcının evet/hayır beyanıyla kontrol edilen koşullar. */
    declarations?: DeclarationRule[];
  };
  budget: {
    supportedCategories: BudgetCategoryRule[];
    /** Desteklenmeyen kalemler: açıklamada bu anahtar kelimeler geçerse uyarı verilir. */
    unsupportedKeywords: { keyword: string; label: string }[];
    /** Uyarı metninde sayılan desteklenmeyen gider türleri. */
    unsupportedSummary?: string;
    /** Gider kalemi (kategori) başına üst limit, TL. */
    maxPerCategoryTry?: number;
    /** Kadın/genç/engelli/gazi/şehit yakını girişimci için kategori başına ek limit, TL. */
    bonusPerCategoryTry?: number;
    bonusEntrepreneurFlags?: EntrepreneurFlag[];
    /** Proje bütçesinin toplam üst limiti, TL. */
    maxTotalTry?: number;
    /** Hibe oranı (yüzde); bütçe tablosunda talep edilen destek ve firma katkısı gösterilir. */
    supportRatePct?: number;
  };
  /** Proje tanıtım videosu yükleme şartları (yalnızca video isteyen programlar). */
  video?: {
    maxDurationSec: number;
    maxSizeBytes: number;
    /** Küçük harf, noktasız uzantılar. */
    allowedExtensions: string[];
  };
}

export interface BudgetCategoryRule {
  code: BudgetCategory;
  label: string;
  /** Bu kategoriye neyin girdiğini anlatan kısa not. */
  hint?: string;
}

/** Programa göre değişir; ör. KOSGEB: personel, makine_techizat_kalip, yazilim, hizmet_alimi. */
export type BudgetCategory = string;

export type LegalForm = "sahis" | "limited" | "anonim" | "kooperatif" | "diger";

export interface DeclarationRule {
  code: string;
  /** Kontrol başlığı, ör. "Proje ekibi". */
  title: string;
  /** Kullanıcıya sorulan evet/hayır sorusu. */
  question: string;
  /** Koşulu sağlayan cevap. */
  passWhen: boolean;
  /** Koşul sağlanmadığında gösterilecek açıklama. */
  failReason: string;
}

export type EntrepreneurFlag = "kadin" | "genc" | "engelli" | "gazi" | "sehit_yakini";

export type CheckStatus = "GECTI" | "GECMEDI" | "BELIRSIZ";

export interface CheckResult {
  code: string;
  title: string;
  status: CheckStatus;
  reason: string;
}
