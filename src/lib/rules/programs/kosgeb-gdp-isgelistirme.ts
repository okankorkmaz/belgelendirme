import type { ProgramRules } from "../types";

/**
 * KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği, kural seti 2026.1.
 * Kaynak: MVP spesifikasyonu Sürüm 1.0 (Kasım 2026), Bölüm 2 ve 3.
 * `supabase/seed.sql` içindeki JSON bununla aynı olmalı (test kontrol eder).
 *
 * Yorum varsayımları (yönergeden teyit edilecek):
 * - "0-3 yaş": kuruluş tarihinden itibaren 3 yıl dolmamış olması.
 * - Üst limit ve ek limit her gider kalemi (kategori) için ayrı uygulanır.
 * - Anahtar kelime eşleşmesi tahmindir ("sunucu kiralama" gibi meşru hizmetler de eşleşebilir),
 *   bu yüzden uyarı üretir; engelleme desteklenen kategori listesiyle yapılır.
 */
export const KOSGEB_GDP_ISGELISTIRME_2026_1: ProgramRules = {
  eligibility: {
    allowedNace: { sections: ["C"], divisions: ["61", "62", "63", "72"] },
    maxCompanyAgeYears: 3,
    technogirisimBadgeWaivesAge: true,
    minFounderSharePct: 50,
  },
  budget: {
    supportedCategories: [
      { code: "personel", label: "Personel" },
      { code: "makine_techizat_kalip", label: "Makine-teçhizat-kalıp" },
      { code: "yazilim", label: "Yazılım" },
      { code: "hizmet_alimi", label: "Hizmet alımı" },
    ],
    unsupportedKeywords: [
      { keyword: "kira", label: "Kira" },
      { keyword: "tadilat", label: "Tadilat" },
      { keyword: "taşıt", label: "Taşıt" },
      { keyword: "otomobil", label: "Taşıt" },
      { keyword: "gayrimenkul", label: "Gayrimenkul" },
    ],
    maxPerCategoryTry: 2_250_000,
    bonusPerCategoryTry: 250_000,
    bonusEntrepreneurFlags: ["kadin", "genc", "engelli", "gazi", "sehit_yakini"],
  },
};
