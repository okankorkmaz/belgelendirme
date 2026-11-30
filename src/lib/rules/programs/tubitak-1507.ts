import type { ProgramRules } from "../types";
import type { ChecklistItem, DocumentDef } from "@/lib/compliance";

/**
 * TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı, kural seti 2026.2.
 * Kaynaklar: 1507-2026-2 çağrı metni (13.07.2026, v2) ve çağrıyı özetleyen danışmanlık yayınları.
 * `supabase/seed.sql` içindeki JSON bununla aynı olmalı (test kontrol eder).
 *
 * Yorum varsayımları (uygulama esaslarından teyit edilecek):
 * - KOBİ kontrolü yalnızca çalışan sayısıyla yapılır (250'den az); ciro/bilanço sınırı beyanla sorulur.
 * - Bütçe üst limiti 3.500.000 TL, destek oranı %75; kategori başına limit yok.
 * - "Firmanın ilk 5 projesi" kuralı ikincil kaynaklardan; beyanla sorulur.
 */
export const TUBITAK_1507_2026_2: ProgramRules = {
  eligibility: {
    maxEmployees: 249,
    allowedLegalForms: ["limited", "anonim"],
    declarations: [
      {
        code: "KOBI_BEYAN",
        title: "KOBİ statüsü",
        question: "Güncel KOBİ beyannameniz var mı ve yıllık net satış hasılatınız ya da mali bilançonuz KOBİ sınırının altında mı?",
        passWhen: true,
        failReason: "Program yalnızca KOBİ niteliğindeki sermaye şirketlerine açık; önce KOBİ beyannamenizi güncelleyin.",
      },
      {
        code: "LISANS_EKIP",
        title: "Proje ekibi",
        question: "Proje ekibinde, proje konusuyla ilgili en az lisans mezunu bir firma çalışanı var mı?",
        passWhen: true,
        failReason:
          "Ekipte proje konusuyla ilgili lisans mezunu bir firma çalışanı yoksa öneri hakem değerlendirmesine girmeden reddedilir.",
      },
      {
        code: "ONCEKI_1507",
        title: "Önceki 1507 destekleri",
        question: "Firmanız daha önce 5 veya daha fazla 1507 projesiyle desteklendi mi?",
        passWhen: false,
        failReason: "1507, firmanın ilk 5 projesini desteklemeyi amaçlar; 1501 Sanayi Ar-Ge programına bakın.",
      },
      {
        code: "ARGE_DISARIDA",
        title: "Ar-Ge'nin firmada yapılması",
        question: "Projedeki Ar-Ge çalışmalarının büyük bölümünü dışarıdan hizmet alımıyla yaptırmayı mı planlıyorsunuz?",
        passWhen: false,
        failReason:
          "Ar-Ge'nin hizmet alınan kuruma yaptırılması kritik ret nedenidir; çekirdek Ar-Ge işleri firma ekibinde kalmalı.",
      },
    ],
  },
  budget: {
    supportedCategories: [
      { code: "personel", label: "Personel", hint: "Projede çalışan mühendis, yazılımcı, tekniker; yeni alınacak personel dahil." },
      {
        code: "alet_techizat_yazilim",
        label: "Alet, teçhizat ve yazılım",
        hint: "Test, ölçüm, prototip ekipmanı ve teknik yazılımlar. Seri üretim yatırımı ve ofis yazılımı desteklenmez.",
      },
      { code: "malzeme", label: "Malzeme ve sarf", hint: "Prototip parçaları, sensör, elektronik kart, sarf malzemesi." },
      {
        code: "hizmet_alimi",
        label: "Hizmet alımı ve danışmanlık",
        hint: "Yalnızca Ar-Ge'ye teknik katkı: test, analiz, tasarım, üniversite hizmetleri.",
      },
      { code: "seyahat", label: "Seyahat", hint: "Ar-Ge ile ilgili şehirlerarası ve yurt dışı ulaşım (ekonomi sınıfı)." },
    ],
    unsupportedKeywords: [
      { keyword: "kira", label: "Kira" },
      { keyword: "tadilat", label: "Tadilat" },
      { keyword: "taşıt", label: "Taşıt" },
      { keyword: "otomobil", label: "Taşıt" },
      { keyword: "gayrimenkul", label: "Gayrimenkul" },
      { keyword: "muhasebe", label: "Muhasebe" },
      { keyword: "mali müşavir", label: "Mali müşavirlik" },
      { keyword: "pazarlama", label: "Pazarlama" },
      { keyword: "reklam", label: "Reklam" },
      { keyword: "proje yazım", label: "Proje yazım danışmanlığı" },
      { keyword: "hibe danışman", label: "Proje yazım danışmanlığı" },
      { keyword: "konaklama", label: "Konaklama" },
    ],
    unsupportedSummary:
      "kira, tadilat, taşıt, gayrimenkul, muhasebe, pazarlama, proje yazım danışmanlığı ve konaklama",
    maxTotalTry: 3_500_000,
    supportRatePct: 75,
  },
};

/** Hazırlık kontrol listesi. Ağırlıkların toplamı 100. */
export const TUBITAK_1507_2026_2_CHECKLIST: ChecklistItem[] = [
  { code: "UYGUNLUK", title: "Uygunluk koşulları", rule: "eligibility_ok", weight: 20, severity: "blocker" },
  { code: "BUTCE", title: "Bütçe kurallara uygun", rule: "budget_valid", weight: 15, severity: "blocker" },
  { code: "BOLUMLER", title: "Proje öneri bölümleri", rule: "sections_present", weight: 15, severity: "blocker" },
  { code: "ANKET", title: "Proje anketi tamam", rule: "survey_complete", weight: 10, severity: "warning" },
  { code: "EKSIK_BILGI", title: "Eksik bilgi kalmadı", rule: "no_missing_info", weight: 10, severity: "warning" },
  { code: "RAKAMLAR", title: "Rakamlar verilerle uyumlu", rule: "no_unverified_numbers", weight: 10, severity: "warning" },
  { code: "IDDIALAR", title: "Kanıtsız iddia yok", rule: "no_banned_phrases", weight: 5, severity: "warning" },
  { code: "UZUNLUK", title: "Bölüm uzunlukları", rule: "word_limits", weight: 5, severity: "warning" },
  { code: "BELGELER", title: "Başvuru öncesi hazırlıklar", rule: "documents_ready", weight: 10, severity: "warning" },
];

export const TUBITAK_1507_2026_2_DOCUMENTS: DocumentDef[] = [
  { code: "prodis_on_kayit", title: "PRODİS kuruluş ön kaydı onaylandı (çağrı kapanışından en az 1 iş günü önce)" },
  { code: "e_imza", title: "Kuruluş yetkilisinin e-imzası aktif ve çağrı kapanışına kadar geçerli" },
  { code: "kobi_beyannamesi", title: "Güncel KOBİ beyannamesi" },
  { code: "ekip_cv", title: "Proje ekibinin CV'leri ve diplomaları" },
  { code: "teklifler", title: "Alet, teçhizat ve hizmet alımı kalemleri için teklif/proforma", optional: true },
  { code: "hizmet_protokol", title: "Üniversite veya Ar-Ge kuruluşundan hizmet alımı varsa ön protokol", optional: true },
];
