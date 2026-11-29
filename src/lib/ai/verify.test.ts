import { describe, expect, it } from "vitest";
import { countWords, extractNumbers, verifyOutput } from "./verify";

describe("extractNumbers", () => {
  it("Türkçe binlik ve ondalık ayraçlarını çözer", () => {
    expect(extractNumbers("Bütçe 1.250.000 TL, büyüme %40, oran 2,5 kat, 24 ay.")).toEqual([1_250_000, 40, 2.5, 24]);
  });
  it("binlik ayracı olmayan büyük sayıları da çözer", () => {
    expect(extractNumbers("1250000 TL")).toEqual([1_250_000]);
  });
});

describe("countWords", () => {
  it("markdown işaretlerini ve eksik bilgi etiketlerini saymaz", () => {
    expect(countWords("## Başlık\n\n- **Bir** iki [EKSİK BİLGİ: pazar büyüklüğü] üç")).toBe(4);
  });
  it("boş metin 0", () => expect(countWords("  ")).toBe(0));
});

describe("verifyOutput", () => {
  const source = "Hedef pazar 3.928.000 KOBİ. İlk yıl 150 müşteri hedefliyoruz. Fiyat 10.000 TL.";

  it("kaynakta olan sayılar doğrulanır, olmayanlar işaretlenir", () => {
    const v = verifyOutput("3.928.000 KOBİ içinde 150 müşteri ve 500 bayi hedefleniyor.", source);
    expect(v.unverifiedNumbers).toEqual([500]);
  });

  it("izin verilen program sabitleri ve küçük sayılar işaretlenmez", () => {
    const v = verifyOutput("Proje 24 ay sürer ve 3 iş paketinden oluşur.", source, { allowedNumbers: [24] });
    expect(v.unverifiedNumbers).toEqual([]);
  });

  it("kanıtsız iddiaları yakalar", () => {
    const v = verifyOutput("Dünyada ilk ve rakipsiz bir çözüm; Türkiye'de ilk kez sunuluyor.", source);
    expect(v.bannedPhrases).toEqual(["dünyada ilk", "Türkiye'de ilk", "rakipsiz"]);
  });

  it("eksik bilgi etiketlerini listeler", () => {
    const v = verifyOutput("Pazar [EKSİK BİLGİ: ihracat hedefi] ve [EKSİK BİLGİ: rakip fiyatları].", source);
    expect(v.missingInfo).toEqual(["ihracat hedefi", "rakip fiyatları"]);
  });

  it("kelime aralığını kontrol eder", () => {
    const v = verifyOutput("bir iki üç", source, { wordRange: { min: 5, max: 10 } });
    expect(v.wordLimit).toEqual({ min: 5, max: 10, ok: false });
  });
});
