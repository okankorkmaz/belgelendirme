import { describe, expect, it } from "vitest";
import { checkEligibility } from "./eligibility";
import { parseNace } from "./nace";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 as rules } from "./programs/kosgeb-gdp-isgelistirme";

const today = new Date("2026-11-29T10:00:00Z");
const base = { naceCodes: ["62.01.01"], foundedOn: "2025-03-01", founderSharePct: 60 };
const status = (r: ReturnType<typeof checkEligibility>, code: string) => r.checks.find((c) => c.code === code)!.status;

describe("parseNace", () => {
  it.each([
    ["62.01.01", "62", "J"],
    ["6201", "62", "J"],
    ["25.62", "25", "C"],
    ["72", "72", "M"],
  ])("%s → bölüm %s, kısım %s", (input, division, section) => {
    expect(parseNace(input)).toMatchObject({ division, section });
  });

  it.each(["", "6", "abc", "04.00"])("%s geçersiz", (input) => {
    expect(parseNace(input)).toBeNull();
  });
});

describe("checkEligibility", () => {
  it("tüm koşulları sağlayan işletme uygun", () => {
    const r = checkEligibility(base, rules, today);
    expect(r.overall).toBe("UYGUN");
    expect(r.checks.map((c) => c.status)).toEqual(["GECTI", "GECTI", "GECTI"]);
  });

  it.each([
    ["10.71", "GECTI"], // imalat (C)
    ["33.12", "GECTI"], // imalat son bölüm
    ["61.10", "GECTI"],
    ["63.11", "GECTI"],
    ["72.19", "GECTI"],
    ["58.29", "GECMEDI"], // J kısmı ama listede değil
    ["47.91", "GECMEDI"], // perakende
  ])("NACE %s → %s", (code, expected) => {
    expect(status(checkEligibility({ ...base, naceCodes: [code] }, rules, today), "NACE")).toBe(expected);
  });

  it("birden çok koddan biri uygunsa geçer", () => {
    expect(status(checkEligibility({ ...base, naceCodes: ["47.91", "62.02"] }, rules, today), "NACE")).toBe("GECTI");
  });

  it("NACE yoksa belirsiz ve genel sonuç eksik bilgi", () => {
    const r = checkEligibility({ ...base, naceCodes: [] }, rules, today);
    expect(status(r, "NACE")).toBe("BELIRSIZ");
    expect(r.overall).toBe("EKSIK_BILGI");
  });

  describe("işletme yaşı sınırları", () => {
    it("3 yılı dolmasına bir gün kala geçer", () => {
      expect(status(checkEligibility({ ...base, foundedOn: "2023-11-30" }, rules, today), "YAS")).toBe("GECTI");
    });
    it("3 yılı tam dolduğu gün geçmez", () => {
      expect(status(checkEligibility({ ...base, foundedOn: "2023-11-29" }, rules, today), "YAS")).toBe("GECMEDI");
    });
    it("teknogirişim rozeti yaş şartını kaldırır", () => {
      const r = checkEligibility({ ...base, foundedOn: "2015-01-01", hasTechnogirisimBadge: true }, rules, today);
      expect(status(r, "YAS")).toBe("GECTI");
    });
    it("29 Şubat kuruluşu 28 Şubat'ta 3 yaşını doldurur", () => {
      const r = checkEligibility({ ...base, foundedOn: "2024-02-29" }, rules, new Date("2027-02-28T00:00:00Z"));
      expect(status(r, "YAS")).toBe("GECMEDI");
    });
    it("gelecek tarih ve geçersiz tarih belirsiz", () => {
      expect(status(checkEligibility({ ...base, foundedOn: "2027-01-01" }, rules, today), "YAS")).toBe("BELIRSIZ");
      expect(status(checkEligibility({ ...base, foundedOn: "2025-02-30" }, rules, today), "YAS")).toBe("BELIRSIZ");
    });
  });

  describe("ortaklık payı", () => {
    it.each([
      [50, "GECTI"],
      [49.99, "GECMEDI"],
      [100, "GECTI"],
    ])("%%%s → %s", (pct, expected) => {
      expect(status(checkEligibility({ ...base, founderSharePct: pct }, rules, today), "ORTAKLIK")).toBe(expected);
    });
    it("girilmemişse belirsiz", () => {
      expect(status(checkEligibility({ ...base, founderSharePct: null }, rules, today), "ORTAKLIK")).toBe("BELIRSIZ");
    });
  });

  it("geçmeyen koşul belirsizden önceliklidir", () => {
    const r = checkEligibility({ naceCodes: ["47.91"], founderSharePct: null }, rules, today);
    expect(r.overall).toBe("UYGUN_DEGIL");
  });
});
