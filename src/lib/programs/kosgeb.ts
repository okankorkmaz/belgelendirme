import { PROGRAM_CONSTANT_NUMBERS, SECTIONS, SYSTEM_PROMPT, VIDEO_SECTION } from "@/lib/ai/prompts";
import { SURVEY_QUESTIONS } from "@/lib/survey";
import type { ProgramDefinition } from "./types";

export const KOSGEB_GDP_ISGELISTIRME: ProgramDefinition = {
  code: "kosgeb-gdp-isgelistirme",
  agency: "KOSGEB",
  name: "KOSGEB Girişimci Destek Programı – İş Geliştirme Desteği",
  shortName: "KOSGEB İş Geliştirme Desteği",
  summary:
    "0-3 yaşındaki işletmeler için hibe. Gider kalemi başına 2.250.000 TL'ye kadar destek; başvuru e-Devlet üzerinden.",
  projectMonths: 24,
  survey: SURVEY_QUESTIONS,
  sections: SECTIONS,
  videoSection: VIDEO_SECTION,
  systemPrompt: SYSTEM_PROMPT,
  constantNumbers: PROGRAM_CONSTANT_NUMBERS,
  companyFields: { founderShare: true, technogirisimBadge: true, entrepreneurFlags: true, legalForm: false },
  export: {
    documentTitle: "II. Bölüm Proje Bilgi Dokümanı",
    applyChannel: "e-Devlet",
    formTarget: "Proje Başvuru Formu (e-Devlet)",
    includeFounderShare: true,
  },
};
