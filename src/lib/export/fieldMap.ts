import { toPlainText } from "./markdown";
import type { ExportPackage } from "./types";

export interface FieldMapping {
  /** Rehberde gruplama: hangi form ya da belge. */
  target: string;
  /** Formdaki alan ya da belge bölümü. */
  field: string;
  /** Kopyalanacak düz metin; boşsa kullanıcı önce ilgili adımı doldurmalı. */
  value: string;
  /** Verinin uygulamada nereden geldiği. */
  source: string;
}

const trDate = (iso: string | null) => {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
};

/**
 * Başvuru sisteminde (KOSGEB: e-Devlet, TÜBİTAK: PRODİS) elle doldurulacak alanlar için kopyalama rehberi.
 * Alan adları formdaki karşılıklarına göre yazılmıştır; form değişirse burası güncellenir.
 */
export function buildFieldMap(pkg: ExportPackage): FieldMapping[] {
  const c = pkg.company;
  const form = pkg.formTarget;
  const doc = pkg.documentTitle;
  const rows: FieldMapping[] = [
    { target: form, field: "İşletme unvanı", value: c.tradeName, source: "Şirket profili" },
    { target: form, field: "Vergi kimlik numarası", value: c.taxNo ?? "", source: "Şirket profili" },
    { target: form, field: "Kuruluş tarihi", value: trDate(c.foundedOn), source: "Şirket profili" },
    ...(c.legalForm !== undefined
      ? [{ target: form, field: "Şirket türü", value: c.legalForm ?? "", source: "Şirket profili" }]
      : []),
    { target: form, field: "NACE kodları", value: c.naceCodes.join(", "), source: "Şirket profili" },
    {
      target: form,
      field: "Çalışan sayısı",
      value: c.employeeCount === null ? "" : String(c.employeeCount),
      source: "Şirket profili",
    },
    ...(pkg.includeFounderShare
      ? [
          {
            target: form,
            field: "Girişimcinin ortaklık payı (%)",
            value: c.founderSharePct === null ? "" : String(c.founderSharePct).replace(".", ","),
            source: "Şirket profili",
          },
        ]
      : []),
    ...pkg.sections.map((s) => ({ target: doc, field: s.title, value: toPlainText(s.contentMd), source: "AI taslak" })),
  ];
  return rows;
}
