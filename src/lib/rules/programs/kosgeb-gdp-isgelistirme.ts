import type { ProgramRules } from "../types";
import type { ChecklistItem, DocumentDef } from "@/lib/compliance";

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
  video: {
    maxDurationSec: 600,
    // "100 MB" sınırı ikili (MiB) değil ondalık okunarak güvenli tarafta kalınır.
    maxSizeBytes: 100_000_000,
    allowedExtensions: ["mp4", "avi", "mpeg", "mpg"],
  },
};

/** Başvuru Kontrol Formu maddeleri (program_versions.checklist). Ağırlıkların toplamı 100. */
export const KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST: ChecklistItem[] = [
  { code: "UYGUNLUK", title: "Uygunluk koşulları", rule: "eligibility_ok", weight: 20, severity: "blocker" },
  { code: "BUTCE", title: "Bütçe kurallara uygun", rule: "budget_valid", weight: 15, severity: "blocker" },
  { code: "BOLUMLER", title: "Proje Bilgi Dokümanı bölümleri", rule: "sections_present", weight: 15, severity: "blocker" },
  { code: "ANKET", title: "Proje anketi tamam", rule: "survey_complete", weight: 10, severity: "warning" },
  { code: "EKSIK_BILGI", title: "Eksik bilgi kalmadı", rule: "no_missing_info", weight: 10, severity: "warning" },
  { code: "RAKAMLAR", title: "Rakamlar verilerle uyumlu", rule: "no_unverified_numbers", weight: 10, severity: "warning" },
  { code: "IDDIALAR", title: "Kanıtsız iddia yok", rule: "no_banned_phrases", weight: 5, severity: "warning" },
  { code: "UZUNLUK", title: "Bölüm uzunlukları", rule: "word_limits", weight: 5, severity: "warning" },
  { code: "BELGELER", title: "Ek belgeler hazır", rule: "documents_ready", weight: 10, severity: "warning" },
];

/** Kullanıcıdan istenen belgeler (MVP spesifikasyonu Bölüm 7). */
export const KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS: DocumentDef[] = [
  { code: "sicil_gazetesi", title: "Ticaret sicil gazetesi ve imza sirküleri" },
  { code: "vergi_levhasi", title: "Vergi levhası (güncel yıl)" },
  { code: "isletme_beyani", title: "İşletme beyanı (KOSGEB veri tabanında güncel)" },
  { code: "kimlik_statu", title: "Girişimci kimliği ve varsa kadın/genç/engelli statü belgesi" },
  { code: "cv", title: "Ekip üyelerinin CV'leri" },
  { code: "idr", title: "İşletme Değerlendirme Raporu (sistemde oluşuyorsa)", optional: true },
  { code: "video", title: "Proje videosu (≤10 dk, ≤100 MB, mp4/avi/mpeg)" },
  { code: "teklifler", title: "Gider kalemlerine ait teklif/proforma faturalar (varsa)", optional: true },
];
