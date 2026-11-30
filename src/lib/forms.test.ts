import { describe, expect, it } from "vitest";
import {
  companyProfileSchema,
  parseDeclarations,
  eligibilityFormSchema,
  formDataToObject,
  parseNaceList,
  parseTryAmount,
} from "./forms";
import { surveyProgress, SURVEY_QUESTIONS } from "./survey";

describe("parseTryAmount", () => {
  it.each([
    ["1.250.000", 1_250_000],
    ["1.250.000,50", 1_250_000.5],
    ["1250000", 1_250_000],
    ["12,5", 12.5],
    ["  2.250.000 TL ", 2_250_000],
    ["₺500", 500],
  ])("%s → %s", (input, expected) => expect(parseTryAmount(input)).toBe(expected));

  it.each(["", "abc", "1,250,000", "12.5", "1.25.000", "-5"])("%s geçersiz", (input) =>
    expect(parseTryAmount(input)).toBeNaN(),
  );
});

describe("parseNaceList", () => {
  it("virgül, noktalı virgül ve satır sonuyla ayırır", () => {
    expect(parseNaceList("62.01.01, 63.11;\n72.19 ,")).toEqual(["62.01.01", "63.11", "72.19"]);
  });
});

describe("eligibilityFormSchema", () => {
  it("form verisini çözer, boş alanları null yapar", () => {
    const fd = new FormData();
    fd.set("tradeName", "Örnek Yazılım A.Ş.");
    fd.set("naceCodes", "62.01");
    fd.set("foundedOn", "");
    fd.set("founderSharePct", "60,5");
    fd.append("entrepreneurFlags", "kadin");
    const r = eligibilityFormSchema.parse(formDataToObject(fd, ["entrepreneurFlags"]));
    expect(r).toEqual({
      tradeName: "Örnek Yazılım A.Ş.",
      naceCodes: ["62.01"],
      foundedOn: null,
      founderSharePct: 60.5,
      hasTechnogirisimBadge: false,
      entrepreneurFlags: ["kadin"],
      employeeCount: null,
      legalForm: null,
    });
  });

  it("TÜBİTAK formu: NACE alanı olmadan şirket türü ve çalışan sayısı okunur", () => {
    const fd = new FormData();
    fd.set("tradeName", "Örnek Ar-Ge Ltd. Şti.");
    fd.set("legalForm", "limited");
    fd.set("employeeCount", "12");
    fd.set("programCode", "tubitak-1507");
    const r = eligibilityFormSchema.parse(formDataToObject(fd, ["entrepreneurFlags"]));
    expect(r).toMatchObject({ naceCodes: [], legalForm: "limited", employeeCount: 12, programCode: "tubitak-1507" });
    expect(eligibilityFormSchema.safeParse({ tradeName: "AB", legalForm: "vakif" }).success).toBe(false);
  });

  it("beyan cevapları evet/hayır olarak okunur, boş bırakılan alınmaz", () => {
    const fd = new FormData();
    fd.set("decl_A", "evet");
    fd.set("decl_B", "hayir");
    fd.set("decl_X", "evet");
    const rules = ["A", "B", "C"].map((code) => ({
      code,
      title: code,
      question: code,
      passWhen: true,
      failReason: "",
    }));
    expect(parseDeclarations(fd, rules)).toEqual({ A: true, B: false });
  });

  it("geçersiz bayrak ve yüzde reddedilir", () => {
    expect(eligibilityFormSchema.safeParse({ tradeName: "AB", naceCodes: "", founderSharePct: "120" }).success).toBe(
      false,
    );
    expect(
      eligibilityFormSchema.safeParse({ tradeName: "AB", naceCodes: "", entrepreneurFlags: ["yok"] }).success,
    ).toBe(false);
  });
});

describe("companyProfileSchema", () => {
  it.each([
    ["1234567890", true],
    ["12345678901", true],
    ["", true],
    ["123", false],
    ["12345abcde", false],
  ])("vergi no %s → %s", (taxNo, ok) => {
    expect(companyProfileSchema.safeParse({ tradeName: "AB", naceCodes: "", taxNo }).success).toBe(ok);
  });
});

describe("surveyProgress", () => {
  it("yalnızca boş olmayan cevapları sayar", () => {
    expect(surveyProgress({ F1: "x", F2: "  ", F3: "y" })).toEqual({ answered: 2, total: SURVEY_QUESTIONS.length });
  });
  it("15 soru var ve kodlar benzersiz", () => {
    expect(new Set(SURVEY_QUESTIONS.map((q) => q.code)).size).toBe(15);
  });
});
