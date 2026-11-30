export interface ExportSection {
  code: string;
  title: string;
  contentMd: string;
}

export interface ExportPackage {
  documentTitle: string;
  programTitle: string;
  /** Kopyalama rehberinde şirket bilgilerinin girildiği form, ör. "PRODİS Proje Öneri Formu". */
  formTarget: string;
  /** Girişimci ortaklık payı satırı rehberde gösterilsin mi (yalnızca KOSGEB). */
  includeFounderShare: boolean;
  /** Türkçe biçimli tarih, ör. 29.11.2026 */
  generatedOn: string;
  company: {
    tradeName: string;
    taxNo: string | null;
    foundedOn: string | null;
    naceCodes: string[];
    employeeCount: number | null;
    founderSharePct: number | null;
    /** Şirket türü etiketi; program sormuyorsa undefined. */
    legalForm?: string | null;
  };
  sections: ExportSection[];
}
