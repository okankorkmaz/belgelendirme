export interface ExportSection {
  code: string;
  title: string;
  contentMd: string;
}

export interface ExportPackage {
  documentTitle: string;
  programTitle: string;
  /** Türkçe biçimli tarih, ör. 29.11.2026 */
  generatedOn: string;
  company: {
    tradeName: string;
    taxNo: string | null;
    foundedOn: string | null;
    naceCodes: string[];
    employeeCount: number | null;
    founderSharePct: number | null;
  };
  sections: ExportSection[];
}
