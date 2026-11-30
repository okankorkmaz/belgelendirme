import { describe, expect, it } from "vitest";
import { buildFieldMap } from "./fieldMap";
import type { ExportPackage } from "./types";

const pkg: ExportPackage = {
  documentTitle: "II. Bölüm Proje Bilgi Dokümanı",
  programTitle: "KOSGEB",
  formTarget: "Proje Başvuru Formu (e-Devlet)",
  includeFounderShare: true,
  generatedOn: "29.11.2026",
  company: {
    tradeName: "Örnek Yazılım Ltd. Şti.",
    taxNo: "1234567890",
    foundedOn: "2025-03-14",
    naceCodes: ["62.01", "62.02"],
    employeeCount: 4,
    founderSharePct: 60.5,
  },
  sections: [
    { code: "ozet", title: "Proje Özeti", contentMd: "**Problem** şu." },
    { code: "ekip", title: "Ekip Yeterliliği", contentMd: "" },
  ],
};

describe("buildFieldMap", () => {
  it("şirket alanlarını e-Devlet biçiminde verir", () => {
    const m = Object.fromEntries(buildFieldMap(pkg).map((f) => [f.field, f.value]));
    expect(m["Kuruluş tarihi"]).toBe("14.03.2025");
    expect(m["NACE kodları"]).toBe("62.01, 62.02");
    expect(m["Girişimcinin ortaklık payı (%)"]).toBe("60,5");
    expect(m["Vergi kimlik numarası"]).toBe("1234567890");
  });

  it("bölüm metnini düz metne çevirir, boş bölümü boş bırakır", () => {
    const m = Object.fromEntries(buildFieldMap(pkg).map((f) => [f.field, f.value]));
    expect(m["Proje Özeti"]).toBe("Problem şu.");
    expect(m["Ekip Yeterliliği"]).toBe("");
  });

  it("eksik şirket bilgisini boş değer olarak bırakır", () => {
    const m = buildFieldMap({ ...pkg, company: { ...pkg.company, taxNo: null, foundedOn: null, employeeCount: null, founderSharePct: null } });
    expect(m.filter((f) => f.source === "Şirket profili" && !f.value).map((f) => f.field)).toHaveLength(4);
  });
});
