import { describe, expect, it } from "vitest";
import { buildBudgetTable, buildSectionContext, type ContextInput } from "@/lib/ai/context";
import { findSurveyQuestion, getProgram, isProgramCode, PROGRAMS, allSections } from "@/lib/programs";
import { TUBITAK_1507 } from "@/lib/programs/tubitak-1507";
import { validateBudget } from "./budget";
import { checkEligibility } from "./eligibility";
import { TUBITAK_1507_2026_2 as rules } from "./programs/tubitak-1507";

const status = (r: ReturnType<typeof checkEligibility>, code: string) => r.checks.find((c) => c.code === code)?.status;

const okDeclarations = { KOBI_BEYAN: true, LISANS_EKIP: true, ONCEKI_1507: false, ARGE_DISARIDA: false };
const ok = { naceCodes: [], legalForm: "limited" as const, employeeCount: 12, declarations: okDeclarations };

describe("TÜBİTAK 1507 uygunluk", () => {
  it("KOBİ limited şirket, beyanlar uygun → UYGUN; KOSGEB'e özgü kontroller yok", () => {
    const r = checkEligibility(ok, rules);
    expect(r.overall).toBe("UYGUN");
    expect(r.checks.map((c) => c.code)).not.toContain("NACE");
    expect(r.checks.map((c) => c.code)).not.toContain("YAS");
    expect(r.checks.map((c) => c.code)).not.toContain("ORTAKLIK");
  });

  it("şahıs işletmesi başvuramaz", () => {
    const r = checkEligibility({ ...ok, legalForm: "sahis" }, rules);
    expect(status(r, "SIRKET_TURU")).toBe("GECMEDI");
    expect(r.overall).toBe("UYGUN_DEGIL");
  });

  it("250 ve üzeri çalışan KOBİ değil", () => {
    expect(status(checkEligibility({ ...ok, employeeCount: 249 }, rules), "CALISAN")).toBe("GECTI");
    expect(status(checkEligibility({ ...ok, employeeCount: 250 }, rules), "CALISAN")).toBe("GECMEDI");
  });

  it("ekipte lisans mezunu yoksa ve Ar-Ge dışarıda yapılacaksa geçmez", () => {
    const r = checkEligibility(
      { ...ok, declarations: { ...okDeclarations, LISANS_EKIP: false, ARGE_DISARIDA: true } },
      rules,
    );
    expect(status(r, "LISANS_EKIP")).toBe("GECMEDI");
    expect(status(r, "ARGE_DISARIDA")).toBe("GECMEDI");
  });

  it("cevaplanmamış beyan ve eksik şirket türü → EKSIK_BILGI", () => {
    const r = checkEligibility({ naceCodes: [], employeeCount: 5, declarations: { KOBI_BEYAN: true } }, rules);
    expect(status(r, "SIRKET_TURU")).toBe("BELIRSIZ");
    expect(status(r, "LISANS_EKIP")).toBe("BELIRSIZ");
    expect(r.overall).toBe("EKSIK_BILGI");
  });
});

describe("TÜBİTAK 1507 bütçe", () => {
  const item = (id: string, category: string, amountTry: number, description = "Kalem") => ({
    id,
    category,
    description,
    amountTry,
  });

  it("kategori limiti yok, toplam 3.500.000 TL'yi geçemez", () => {
    const ok = validateBudget([item("1", "personel", 2_000_000), item("2", "malzeme", 1_500_000)], rules);
    expect(ok.ok).toBe(true);
    expect(ok.categories.every((c) => c.limitTry === null)).toBe(true);

    const over = validateBudget([item("1", "personel", 3_000_000), item("2", "malzeme", 500_001)], rules);
    expect(over.ok).toBe(false);
    expect(over.issues.map((i) => i.code)).toContain("LIMIT_ASIMI");
  });

  it("proje yazım danışmanlığı ve reklam desteklenmez", () => {
    const r = validateBudget(
      [
        item("1", "hizmet_alimi", 100_000, "Proje yazım danışmanlığı"),
        item("2", "hizmet_alimi", 50_000, "Reklam ajansı"),
      ],
      rules,
    );
    expect(r.issues.filter((i) => i.itemIds.length > 0).length).toBeGreaterThanOrEqual(2);
  });
});

describe("program kayıt defteri", () => {
  it("iki program tanımlı ve kodla bulunur", () => {
    expect(PROGRAMS.map((p) => p.code)).toEqual(["kosgeb-gdp-isgelistirme", "tubitak-1507"]);
    expect(getProgram("tubitak-1507")).toBe(TUBITAK_1507);
    expect(isProgramCode("yok")).toBe(false);
    expect(() => getProgram("yok")).toThrow();
  });

  it("soru kodları programlar arasında benzersiz", () => {
    const codes = PROGRAMS.flatMap((p) => p.survey.map((q) => q.code));
    expect(new Set(codes).size).toBe(codes.length);
    expect(findSurveyQuestion("T4")?.text).toMatch(/yenilikçi/);
  });

  it("her bölüm yalnızca kendi programının sorularını kullanır", () => {
    for (const p of PROGRAMS) {
      const own = new Set(p.survey.map((q) => q.code));
      for (const s of allSections(p))
        for (const q of s.questions) expect(own.has(q), `${p.code}/${s.code}/${q}`).toBe(true);
    }
  });

  it("1507'de video adımı yok, bütçe bölümü AI'sız", () => {
    expect(TUBITAK_1507.videoSection).toBeUndefined();
    expect(rules.video).toBeUndefined();
    expect(TUBITAK_1507.sections.find((s) => s.code === "butce")?.deterministic).toBe(true);
  });
});

describe("TÜBİTAK 1507 bütçe tablosu", () => {
  const input: ContextInput = {
    company: { trade_name: "Örnek Ar-Ge Ltd. Şti.", founded_on: null, employee_count: 12, nace_codes: [] },
    answers: { T15: "Personel giderleri prototip geliştirme için." },
    budget: [
      { category: "personel", description: "2 mühendis, 18 ay", amount_try: 1_200_000 },
      { category: "malzeme", description: "Sensör ve kart", amount_try: 300_000 },
    ],
    rules,
    program: TUBITAK_1507,
  };

  it("destek oranına göre talep edilen destek ve firma katkısını gösterir", () => {
    const table = buildBudgetTable(input);
    expect(table).toContain("| Talep edilen destek (%75) | 1.125.000 TL |");
    expect(table).toContain("| Firma katkısı (%25) | 375.000 TL |");
  });

  it("bağlam bu rakamları içerir, doğrulayıcı işaretlemez", () => {
    const section = TUBITAK_1507.sections.find((s) => s.code === "yontem")!;
    const ctx = buildSectionContext(section, input);
    expect(ctx).toContain("Talep edilen destek (%75): 1.125.000 TL");
    expect(ctx).toContain("### T6. Hangi teknik yöntemi");
  });
});
