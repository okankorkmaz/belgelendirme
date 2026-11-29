import { describe, expect, it } from "vitest";
import { BLOCKED_SCORE_CAP, computeCompliance, type ComplianceInput } from "./compliance";
import type { Verification } from "./ai/verify";
import {
  KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST as checklist,
  KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS as documents,
} from "./rules/programs/kosgeb-gdp-isgelistirme";

const cleanChecks: Verification = {
  wordCount: 220,
  unverifiedNumbers: [],
  bannedPhrases: [],
  missingInfo: [],
  wordLimit: { min: 200, max: 250, ok: true },
};
const sections = [
  { code: "ozet", title: "Proje Özeti" },
  { code: "butce", title: "Bütçe Tablosu" },
];

function perfect(): ComplianceInput {
  return {
    eligibility: { overall: "UYGUN", checks: [] },
    answeredCodes: ["F1", "F2"],
    surveyCodes: ["F1", "F2"],
    expectedSections: sections,
    sections: {
      ozet: { contentMd: "metin", checks: cleanChecks },
      butce: { contentMd: "| tablo |", checks: { ...cleanChecks, wordLimit: null } },
    },
    budget: { ok: true, totalTry: 100, categories: [], issues: [] },
    budgetItemCount: 1,
    documents,
    documentsDone: Object.fromEntries(documents.map((d) => [d.code, true])),
  };
}

const item = (r: ReturnType<typeof computeCompliance>, code: string) => r.items.find((i) => i.code === code)!;

describe("computeCompliance", () => {
  it("her şey tamamsa 100", () => {
    const r = computeCompliance(checklist, perfect());
    expect(r.score).toBe(100);
    expect(r.blocked).toBe(false);
    expect(r.items.every((i) => i.status === "pass")).toBe(true);
  });

  it("uyarı maddesi ağırlığı kadar düşürür", () => {
    const input = perfect();
    input.answeredCodes = ["F1"];
    const r = computeCompliance(checklist, input);
    expect(r.score).toBe(90);
    expect(item(r, "ANKET").message).toContain("F2");
  });

  it("blocker maddesi skoru tavana çeker", () => {
    const input = perfect();
    input.eligibility = { overall: "UYGUN_DEGIL", checks: [] };
    const r = computeCompliance(checklist, input);
    expect(r.blocked).toBe(true);
    expect(r.score).toBe(BLOCKED_SCORE_CAP);
  });

  it("eksik bölüm ve bütçe yokluğu blocker", () => {
    const input = perfect();
    delete input.sections.ozet;
    input.budgetItemCount = 0;
    const r = computeCompliance(checklist, input);
    expect(item(r, "BOLUMLER").status).toBe("fail");
    expect(item(r, "BOLUMLER").message).toContain("Proje Özeti");
    expect(item(r, "BUTCE").message).toBe("Bütçe girilmedi.");
    expect(r.score).toBeLessThanOrEqual(BLOCKED_SCORE_CAP);
  });

  it("doğrulayıcı bulgularını ilgili maddelere taşır", () => {
    const input = perfect();
    input.sections.ozet.checks = {
      wordCount: 120,
      unverifiedNumbers: [700],
      bannedPhrases: ["rakipsiz"],
      missingInfo: ["pazar büyüklüğü"],
      wordLimit: { min: 200, max: 250, ok: false },
    };
    const r = computeCompliance(checklist, input);
    expect(["EKSIK_BILGI", "RAKAMLAR", "IDDIALAR", "UZUNLUK"].map((c) => item(r, c).status)).toEqual([
      "fail",
      "fail",
      "fail",
      "fail",
    ]);
    expect(item(r, "UZUNLUK").message).toContain("120; hedef 200-250");
    expect(r.score).toBe(70);
  });

  it("isteğe bağlı belgeler zorunlu değil", () => {
    const input = perfect();
    input.documentsDone = Object.fromEntries(documents.filter((d) => !d.optional).map((d) => [d.code, true]));
    expect(item(computeCompliance(checklist, input), "BELGELER").status).toBe("pass");
    input.documentsDone.video = false;
    expect(item(computeCompliance(checklist, input), "BELGELER").message).toContain("Proje videosu");
  });

  it("bütçede yalnızca uyarı varsa geçer", () => {
    const input = perfect();
    input.budget.issues = [{ code: "DESTEKLENMEYEN_KALEM", severity: "warning", itemIds: ["1"], message: "kira?" }];
    expect(item(computeCompliance(checklist, input), "BUTCE").status).toBe("pass");
  });
});
