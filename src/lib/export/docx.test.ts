import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { buildProposalDocx } from "./docx";
import type { ExportPackage } from "./types";

const pkg: ExportPackage = {
  documentTitle: "II. Bölüm Proje Bilgi Dokümanı",
  programTitle: "KOSGEB Girişimci Destek Programı",
  generatedOn: "29.11.2026",
  company: { tradeName: "Çağlar Yazılım", taxNo: null, foundedOn: null, naceCodes: [], employeeCount: null, founderSharePct: null },
  sections: [
    { code: "ozet", title: "Proje Özeti", contentMd: "Şirketimiz **ölçülebilir** fark sağlar.\n\n1. bir\n2. iki" },
    { code: "butce", title: "Bütçe Tablosu", contentMd: "| Kategori | Tutar |\n|---|---|\n| Makine | 100.000 TL |" },
    { code: "ekip", title: "Ekip Yeterliliği", contentMd: "" },
  ],
};

describe("buildProposalDocx", () => {
  it("geçerli bir .docx üretir ve bölümleri sırasıyla içerir", async () => {
    const buf = await buildProposalDocx(pkg);
    const zip = await JSZip.loadAsync(buf);
    const xml = await zip.file("word/document.xml")!.async("string");
    const order = ["1. Proje Özeti", "2. Bütçe Tablosu", "3. Ekip Yeterliliği"].map((t) => xml.indexOf(t));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(xml).toContain("Çağlar Yazılım");
    expect(xml).toContain("<w:tbl>");
    expect(xml).toContain("100.000 TL");
    expect(xml).toContain("[EKSİK BİLGİ: bu bölüm henüz yazılmadı]");
  });
});

describe("buildProposalDocx alıntı", () => {
  it("alıntıyı > işareti olmadan girintili paragraf olarak yazar", async () => {
    const buf = await buildProposalDocx({
      ...pkg,
      sections: [{ code: "ozet", title: "Proje Özeti", contentMd: "> **Deneme modu:** açıklama" }],
    });
    const xml = await (await JSZip.loadAsync(buf)).file("word/document.xml")!.async("string");
    expect(xml).toContain("Deneme modu:");
    expect(xml).not.toContain("&gt;");
    expect(xml).toContain("<w:ind");
  });
});
