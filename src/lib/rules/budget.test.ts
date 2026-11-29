import { describe, expect, it } from "vitest";
import { categoryLimit, validateBudget, type BudgetItemInput } from "./budget";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 as rules } from "./programs/kosgeb-gdp-isgelistirme";

const item = (id: string, category: string, amountTry: number, description = "Kalem"): BudgetItemInput => ({
  id,
  category,
  description,
  amountTry,
});

describe("categoryLimit", () => {
  it("varsayılan 2.250.000 TL", () => expect(categoryLimit(rules)).toBe(2_250_000));
  it("kadın veya genç girişimciye +250.000 TL", () => {
    expect(categoryLimit(rules, ["kadin"])).toBe(2_500_000);
    expect(categoryLimit(rules, ["genc", "kadin"])).toBe(2_500_000);
  });
});

describe("validateBudget", () => {
  it("geçerli bütçe kategorilere göre toplanır", () => {
    const r = validateBudget(
      [item("1", "personel", 1_000_000), item("2", "personel", 500_000), item("3", "yazilim", 200_000)],
      rules,
    );
    expect(r.ok).toBe(true);
    expect(r.totalTry).toBe(1_700_000);
    expect(r.categories).toEqual([
      { category: "personel", label: "Personel", totalTry: 1_500_000, limitTry: 2_250_000 },
      { category: "yazilim", label: "Yazılım", totalTry: 200_000, limitTry: 2_250_000 },
    ]);
  });

  it("limit tam sınırda geçer, 1 TL fazlası geçmez", () => {
    expect(validateBudget([item("1", "personel", 2_250_000)], rules).ok).toBe(true);
    const r = validateBudget([item("1", "personel", 2_000_000), item("2", "personel", 250_001)], rules);
    expect(r.ok).toBe(false);
    expect(r.issues[0]).toMatchObject({ code: "LIMIT_ASIMI", itemIds: ["1", "2"] });
  });

  it("ek limit yalnızca uygun profilde uygulanır", () => {
    const items = [item("1", "makine_techizat_kalip", 2_400_000)];
    expect(validateBudget(items, rules).ok).toBe(false);
    expect(validateBudget(items, rules, ["engelli"]).ok).toBe(true);
  });

  it("desteklenmeyen kategori engellenir ve toplama girmez", () => {
    const r = validateBudget([item("1", "kira", 100_000), item("2", "yazilim", 50_000)], rules);
    expect(r.ok).toBe(false);
    expect(r.issues).toHaveLength(1);
    expect(r.issues[0].code).toBe("DESTEKLENMEYEN_KATEGORI");
    expect(r.totalTry).toBe(50_000);
  });

  it.each([
    ["Ofis kirası", "kira"],
    ["Atölye tadilatı", "tadilat"],
    ["Şirket TAŞITI alımı", "taşıt"],
    ["Binek otomobil", "otomobil"],
  ])("'%s' açıklaması uyarı üretir ama engellemez", (description) => {
    const r = validateBudget([item("1", "hizmet_alimi", 10_000, description)], rules);
    expect(r.ok).toBe(true);
    expect(r.issues[0]).toMatchObject({ code: "DESTEKLENMEYEN_KALEM", severity: "warning" });
  });

  it("kelime ortasındaki eşleşme uyarı üretmez", () => {
    // "makira" gibi bir kelimenin içindeki "kira" eşleşmemeli
    const r = validateBudget([item("1", "yazilim", 10_000, "Tamakira lisansı")], rules);
    expect(r.issues).toEqual([]);
  });

  it.each([0, -5, Number.NaN])("geçersiz tutar %s engellenir", (amount) => {
    const r = validateBudget([item("1", "personel", amount)], rules);
    expect(r.ok).toBe(false);
    expect(r.issues[0].code).toBe("GECERSIZ_TUTAR");
  });
});
