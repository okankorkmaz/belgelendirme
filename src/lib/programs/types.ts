import type { SectionDef } from "@/lib/ai/prompts";
import type { SurveyQuestion } from "@/lib/survey";

/**
 * Bir destek programının kodda tanımlı içeriği: anket, taslak bölümleri, AI talimatı ve çıktı başlıkları.
 * Sayısal kurallar (uygunluk, bütçe) versiyonlu olarak veritabanında `program_versions.rules` içinde durur;
 * iki taraf `programs.code` ile eşleşir.
 */
export interface ProgramDefinition {
  code: string;
  agency: "KOSGEB" | "TÜBİTAK";
  /** Resmî tam ad. */
  name: string;
  /** Ekranlarda kullanılan kısa ad. */
  shortName: string;
  /** Program seçim kartındaki bir iki cümlelik açıklama. */
  summary: string;
  /** Proje süresi üst sınırı (ay); arayüz metinlerinde kullanılır. */
  projectMonths: number;
  survey: SurveyQuestion[];
  /** Başvuru dokümanının bölümleri, çıktıdaki sırasıyla. */
  sections: SectionDef[];
  /** Varsa isteğe bağlı video senaryosu adımı. */
  videoSection?: SectionDef;
  systemPrompt: string;
  /** Program sabitleri: AI metninde geçebilir, rakam doğrulayıcı işaretlemez. */
  constantNumbers: number[];
  /** Uygunluk ve profil formunda gösterilecek şirket alanları. */
  companyFields: {
    founderShare: boolean;
    technogirisimBadge: boolean;
    entrepreneurFlags: boolean;
    legalForm: boolean;
  };
  export: {
    /** WORD dosyasının başlığı. */
    documentTitle: string;
    /** Başvurunun yapıldığı sistem, ör. "e-Devlet" veya "PRODİS". */
    applyChannel: string;
    /** Kopyalama rehberinde şirket bilgilerinin girildiği form. */
    formTarget: string;
    includeFounderShare: boolean;
  };
}
