import type { ChecklistItem, DocumentDef } from "@/lib/compliance";
import type { ProgramRules } from "../types";
import {
  KOSGEB_GDP_ISGELISTIRME_2026_1,
  KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST,
  KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS,
} from "./kosgeb-gdp-isgelistirme";
import { TUBITAK_1507_2026_2, TUBITAK_1507_2026_2_CHECKLIST, TUBITAK_1507_2026_2_DOCUMENTS } from "./tubitak-1507";

export interface SeedProgram {
  /** `programs.code`; kod tarafındaki ProgramDefinition ile aynı. */
  code: string;
  name: string;
  version: string;
  validFrom: string;
  sourceUrl: string;
  /** seed.sql içindeki dolar tırnak etiketinin soneki (rules_<tag>, checklist_<tag>). */
  tag: string;
  rules: ProgramRules;
  items: ChecklistItem[];
  documents: DocumentDef[];
}

/** Veritabanına tohumlanan program versiyonları. */
export const SEED_PROGRAMS: SeedProgram[] = [
  {
    code: "kosgeb-gdp-isgelistirme",
    name: "KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği",
    version: "2026.1",
    validFrom: "2026-01-01",
    sourceUrl:
      "https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Giri%C5%9Fimcilik/2026/2026.07.13/Giri%C5%9Fimci_Destek_Program%C4%B1_Y%C3%B6nergesi__(14).pdf",
    tag: "kosgeb",
    rules: KOSGEB_GDP_ISGELISTIRME_2026_1,
    items: KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST,
    documents: KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS,
  },
  {
    code: "tubitak-1507",
    name: "TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı",
    version: "2026.2",
    validFrom: "2026-07-13",
    sourceUrl:
      "https://tubitak.gov.tr/sites/default/files/2026-07/1507_KOBI_Ar-Ge_Baslangic_Destek_Programlari_2026-2_Proje_Cagri_Metni_13.07.2026_v2.pdf",
    tag: "t1507",
    rules: TUBITAK_1507_2026_2,
    items: TUBITAK_1507_2026_2_CHECKLIST,
    documents: TUBITAK_1507_2026_2_DOCUMENTS,
  },
];
