/** Proje fikri anketi (MVP spesifikasyonu Bölüm 4). `minLength` zayıf cevap uyarısı içindir, engel değildir. */
export interface SurveyQuestion {
  code: string;
  text: string;
  hint?: string;
  minLength: number;
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  { code: "F1", text: "Ürün/hizmeti bir cümleyle tanımlayın (ne yapıyor, kimin için?).", minLength: 40 },
  { code: "F2", text: "Çözdüğü problem nedir? Problem ne kadar sık ve acı verici yaşanıyor?", minLength: 120 },
  { code: "F3", text: "Hedef müşteri segmenti kimdir (B2B/B2C, sektör, ölçek)?", minLength: 60 },
  { code: "F4", text: "Bu problemi şu an nasıl çözüyorlar? Mevcut alternatifler neler?", minLength: 80 },
  { code: "F5", text: "Sizin çözümünüzün yenilikçi yanı nedir? (teknoloji, iş modeli, süreç)", minLength: 120 },
  {
    code: "F6",
    text: "Rakiplerden/alternatiflerden farkınızı sağlayan 3 somut özellik nedir?",
    hint: "Her özelliği ayrı satıra yazın; mümkünse ölçülebilir bir fark ekleyin.",
    minLength: 80,
  },
  {
    code: "F7",
    text: "Yenilikte teknik olgunluk seviyeniz nedir? (fikir / prototip / ilk müşteri / satış)",
    minLength: 20,
  },
  { code: "F8", text: "Hedef pazar büyüklüğü tahmini (Türkiye + ihracat potansiyeli)?", hint: "Rakamların kaynağını da yazın.", minLength: 60 },
  { code: "F9", text: "İlk 24 ayda gelir/gelir modeli planınız nedir?", minLength: 80 },
  {
    code: "F10",
    text: "Proje ekibinde kimler var, hangi yetkinlikleri taşıyorlar?",
    hint: "CV yükleme sonraki sürümde eklenecek.",
    minLength: 80,
  },
  { code: "F11", text: "Proje hangi somut çıktıları üretecek? (ürün, prototip, sertifikasyon, patent)", minLength: 60 },
  {
    code: "F12",
    text: "Proje süresince hangi gider kalemlerine ne kadar bütçe ayırıyorsunuz?",
    hint: "Tutarları bir sonraki adımdaki bütçe sihirbazında ayrıca gireceksiniz; burada gerekçeyi anlatın.",
    minLength: 60,
  },
  { code: "F13", text: "Projeyi neden şimdi hayata geçirmeniz gerekiyor? (zamanlama gerekçesi)", minLength: 60 },
  { code: "F14", text: "İkiz dönüşüm (yeşil/dijital) veya ihracat katkınız var mı?", minLength: 20 },
  { code: "F15", text: "Projeyi tanıtan 10 dakikalık video için 5 maddelik konuşma iskeletiniz nedir?", minLength: 60 },
];

export const SURVEY_CODES = SURVEY_QUESTIONS.map((q) => q.code);

export function surveyProgress(
  answers: Record<string, string>,
  questions: SurveyQuestion[] = SURVEY_QUESTIONS,
): { answered: number; total: number } {
  const answered = questions.filter((q) => (answers[q.code] ?? "").trim().length > 0).length;
  return { answered, total: questions.length };
}
