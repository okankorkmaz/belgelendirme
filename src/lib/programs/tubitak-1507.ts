import { COMMON_RULES, type SectionDef } from "@/lib/ai/prompts";
import type { SurveyQuestion } from "@/lib/survey";
import type { ProgramDefinition } from "./types";

/**
 * TÜBİTAK 1507 proje önerisi anketi. Sorular hakem değerlendirmesinin üç boyutunu besler:
 * (I) Ar-Ge içeriği ve yenilik, (II) proje planı ve kuruluş altyapısı, (III) ekonomik yarar ve ulusal kazanım.
 */
export const TUBITAK_1507_SURVEY: SurveyQuestion[] = [
  { code: "T1", text: "Projenin amacını ve sonunda ortaya çıkacak ürün/süreci bir iki cümleyle yazın.", minLength: 60 },
  {
    code: "T2",
    text: "Çözmeniz gereken teknik problem nedir? Neden mevcut bilgi ve teknolojiyle doğrudan çözülemiyor?",
    minLength: 150,
  },
  {
    code: "T3",
    text: "Bu konuda literatürde ve piyasada şu an ne var? Benzer çözümler ve eksikleri neler?",
    hint: "Yerli ve yabancı örnekleri, mümkünse kaynağıyla yazın.",
    minLength: 120,
  },
  {
    code: "T4",
    text: "Projenin yenilikçi yönü nedir? Hangi teknik belirsizlikleri ve zorlukları aşmanız gerekiyor?",
    hint: "Rutin mühendislik işi değil, Ar-Ge gerektiren kısmı anlatın.",
    minLength: 150,
  },
  {
    code: "T5",
    text: "Proje sonunda hangi ölçülebilir teknik hedeflere ulaşacaksınız?",
    hint: "Örn. enerji tüketiminde %20 azalma, ölçüm hassasiyeti ±0,1 mm. Her hedefi ayrı satıra yazın.",
    minLength: 80,
  },
  {
    code: "T6",
    text: "Hangi teknik yöntemi izleyeceksiniz? (tasarım, modelleme, analiz, prototip, test ve doğrulama)",
    minLength: 150,
  },
  {
    code: "T7",
    text: "Projenin ana adımları ve süresi nedir? (en fazla 18 ay)",
    hint: "Adımları sırayla, tahmini ay aralığıyla yazın.",
    minLength: 100,
  },
  {
    code: "T8",
    text: "Proje ekibinde kimler var? Eğitimleri, projedeki rolleri ve ilgili deneyimleri neler?",
    hint: "En az bir ekip üyesinin proje konusuyla ilgili lisans mezunu firma çalışanı olması gerekiyor.",
    minLength: 100,
  },
  {
    code: "T9",
    text: "Firmanızın Ar-Ge altyapısı nedir? (laboratuvar, ekipman, yazılım, test imkânları) Eksikler nasıl giderilecek?",
    minLength: 80,
  },
  { code: "T10", text: "Projedeki başlıca teknik riskler neler ve her biri için B planınız nedir?", minLength: 80 },
  {
    code: "T11",
    text: "Dışarıdan hangi hizmetleri alacaksınız (test, analiz, üniversite desteği vb.) ve neden?",
    hint: "Çekirdek Ar-Ge firmada kalmalı. Hizmet alımı yoksa \"yok\" yazın.",
    minLength: 20,
  },
  {
    code: "T12",
    text: "Proje çıktısını nasıl ticarileştireceksiniz? Hedef müşteri, pazar ve satış planınız nedir?",
    minLength: 120,
  },
  {
    code: "T13",
    text: "Projenin ekonomik ve ulusal kazanımı nedir? (ithal ikamesi, ihracat, istihdam, katma değer, verimlilik)",
    hint: "Rakam veriyorsanız kaynağını ya da hesabını da yazın.",
    minLength: 100,
  },
  {
    code: "T14",
    text: "Proje TÜBİTAK'ın 2026-2028 öncelikli Ar-Ge konularından biriyle (Endüstride Teknolojik Sıçrama, Dijital Liderlik) ilişkili mi? Nasıl?",
    hint: "İlişkili değilse \"hayır\" yazın; öncelikli konu ek puan getirir.",
    minLength: 10,
  },
  {
    code: "T15",
    text: "Bütçenizin gerekçesi nedir? Hangi kalem hangi Ar-Ge faaliyeti için gerekli?",
    hint: "Tutarları bütçe adımında ayrıca gireceksiniz; burada gerekçeyi anlatın.",
    minLength: 80,
  },
];

export const TUBITAK_1507_SECTIONS: SectionDef[] = [
  {
    code: "ozet",
    title: "Proje Özeti",
    questions: ["T1", "T2", "T4", "T5"],
    wordRange: { min: 200, max: 300 },
    instruction:
      "200-300 kelimelik proje özeti yaz. Sıra: çözülecek teknik problem (2 cümle) → yöntem ve yenilikçi yön (3 cümle) → ölçülebilir hedefler (2 cümle) → beklenen ekonomik yarar (1 cümle).",
  },
  {
    code: "ozgun_deger",
    title: "Özgün Değer ve Ar-Ge İçeriği",
    questions: ["T2", "T3", "T4", "T5", "T14"],
    wordRange: { min: 400, max: 900 },
    instruction:
      "Şu alt başlıklarla yaz: \"### Teknik Problem\", \"### Mevcut Durum ve Benzer Çözümler\" (yalnızca verideki örneklerle; varsa bir karşılaştırma tablosu), \"### Yenilikçi Yön ve Teknik Belirsizlikler\", \"### Başarı Ölçütleri\" (her hedef ölçülebilir bir madde). Öncelikli konu ile ilişki verideyse son paragrafta belirt. Çalışmanın neden rutin mühendislik değil Ar-Ge olduğunu açıkça göster.",
  },
  {
    code: "yontem",
    title: "Yöntem ve Proje Yönetimi",
    questions: ["T6", "T7", "T10", "T11", "T15"],
    includeBudget: true,
    wordRange: { min: 500, max: 1200 },
    instruction:
      "Önce \"### Yöntem\" altında teknik yaklaşımı anlat. Sonra \"### İş Paketleri\" altında projeyi 3-6 iş paketine böl; her biri için ad, amaç, ay aralığı (en fazla 18 ay), faaliyetler, sorumlu ve somut çıktı yaz. Ardından iş paketlerini aylara yerleştiren bir Markdown tablo ver (satır: iş paketi, sütunlar: Ay 1-3, 4-6, 7-9, 10-12, 13-15, 16-18; dolu hücre ■). \"### Riskler ve B Planları\" altında risk, olasılık, etki ve B planı sütunlu bir tablo ver. Hizmet alımı varsa neden gerektiğini ve çekirdek Ar-Ge'nin firmada kaldığını belirt.",
  },
  {
    code: "ekip_altyapi",
    title: "Proje Ekibi ve Kuruluş Altyapısı",
    questions: ["T8", "T9"],
    wordRange: { min: 200, max: 600 },
    instruction:
      "Her ekip üyesi için eğitimini, projedeki rolünü ve ilgili deneyimini 1-2 cümleyle yaz. Ardından firmanın Ar-Ge altyapısını ve eksiklerin proje süresince nasıl giderileceğini anlat. Ekipte konuyla ilgili lisans mezunu bir firma çalışanı olduğu verideyse bunu açıkça belirt; yoksa [EKSİK BİLGİ] bırak.",
  },
  {
    code: "yaygin_etki",
    title: "Yaygın Etki: Ticarileşme ve Ulusal Kazanım",
    questions: ["T12", "T13", "T14"],
    wordRange: { min: 300, max: 700 },
    instruction:
      "\"### Ticarileşme Planı\" altında hedef müşteri, pazar ve satış planını; \"### Ekonomik ve Ulusal Kazanım\" altında ithal ikamesi, ihracat, istihdam ve katma değer etkisini yalnızca verideki rakamlarla anlat. Rakam yoksa nitel yaz, rakam uydurma.",
  },
  {
    code: "butce",
    title: "Bütçe Tablosu",
    questions: ["T15"],
    includeBudget: true,
    wordRange: { min: 0, max: 10_000 },
    instruction: "",
    deterministic: true,
  },
];

export const TUBITAK_1507_SYSTEM_PROMPT = `Sen TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı proje önerilerinde deneyimli bir Ar-Ge proje danışmanısın. Hakemler öneriyi üç boyutta puanlar: (I) endüstriyel Ar-Ge içeriği, teknoloji düzeyi ve yenilikçi yön; (II) proje planı ve kuruluş altyapısının uygunluğu; (III) çıktının ekonomik yarara ve ulusal kazanıma dönüşebilirliği. Rutin mühendislik işi, başvurudan önce tamamlanmış Ar-Ge ve dışarıya yaptırılan Ar-Ge reddedilir; metin bunların hiçbirini çağrıştırmamalı.

${COMMON_RULES}
- "Jüri" yerine "hakem" bakış açısıyla, teknik ve ölçülebilir yaz.`;

export const TUBITAK_1507: ProgramDefinition = {
  code: "tubitak-1507",
  agency: "TÜBİTAK",
  name: "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı",
  shortName: "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç",
  summary:
    "KOBİ niteliğindeki sermaye şirketlerinin Ar-Ge projeleri için %75 hibe; 3.500.000 TL'ye kadar bütçe, en fazla 18 ay. Başvuru PRODİS üzerinden.",
  projectMonths: 18,
  survey: TUBITAK_1507_SURVEY,
  sections: TUBITAK_1507_SECTIONS,
  systemPrompt: TUBITAK_1507_SYSTEM_PROMPT,
  constantNumbers: [18, 75, 3_500_000, 2_625_000, 875_000, 60, 100, 5, 3, 6, 9, 12, 15],
  companyFields: { founderShare: false, technogirisimBadge: false, entrepreneurFlags: false, legalForm: true },
  export: {
    documentTitle: "1507 Proje Öneri Formu Taslağı",
    applyChannel: "PRODİS",
    formTarget: "PRODİS Proje Öneri Formu",
    includeFounderShare: false,
  },
};
