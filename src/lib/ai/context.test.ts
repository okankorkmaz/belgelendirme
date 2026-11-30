import { describe, expect, it } from "vitest";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 as rules } from "@/lib/rules/programs/kosgeb-gdp-isgelistirme";
import { KOSGEB_GDP_ISGELISTIRME as program } from "@/lib/programs/kosgeb";
import { buildBudgetTable, buildSectionContext, type ContextInput } from "./context";
import { SECTIONS } from "./prompts";
import { verifyOutput } from "./verify";

const input: ContextInput = {
  company: { trade_name: "Örnek A.Ş.", founded_on: "2025-03-01", employee_count: 4, nace_codes: ["62.01"] },
  answers: { F1: "KOBİ'ler için hibe asistanı.", F2: "Danışman maliyeti 50.000 TL.", F11: "" },
  budget: [
    { category: "personel", description: "Yazılımcı | 24 ay", amount_try: 1_200_000 },
    { category: "yazilim", description: "Bulut", amount_try: 150_000 },
    { category: "personel", description: "Tasarımcı", amount_try: 300_000 },
  ],
  rules,
  program,
};
const ozet = SECTIONS.find((s) => s.code === "ozet")!;

describe("buildSectionContext", () => {
  it("yalnızca bölümün sorularını içerir, boş cevabı işaretler", () => {
    const ctx = buildSectionContext(ozet, input);
    expect(ctx).toContain("### F1.");
    expect(ctx).toContain("### F11.");
    expect(ctx).toContain("(cevaplanmadı)");
    expect(ctx).not.toContain("### F3.");
    expect(ctx).not.toContain("Bütçe kalemleri");
  });

  it("bütçe istenen bölümde kalemleri listeler", () => {
    const ctx = buildSectionContext(SECTIONS.find((s) => s.code === "is_paketleri")!, input);
    expect(ctx).toContain("Personel: Yazılımcı | 24 ay — 1.200.000 TL");
  });

  it("bağlamdaki rakamlar doğrulayıcıda kaynak sayılır", () => {
    const ctx = buildSectionContext(ozet, input);
    expect(verifyOutput("Danışmanlık 50.000 TL tutuyor; ekip 4 kişi.", ctx).unverifiedNumbers).toEqual([]);
  });
});

describe("buildBudgetTable", () => {
  it("kalemleri ve kategori toplamlarını yazar, tablo ayracını kaçırır", () => {
    const t = buildBudgetTable(input);
    expect(t).toContain("| Personel | Yazılımcı / 24 ay | 1.200.000 TL |");
    expect(t).toContain("| Personel | 1.500.000 TL |");
    expect(t).toContain("| **Genel toplam** | **1.650.000 TL** |");
  });
  it("tablodaki toplamlar bütçe bölümünün bağlamına göre doğrulanmış sayılır", () => {
    const butce = SECTIONS.find((s) => s.deterministic)!;
    const ctx = buildSectionContext(butce, input);
    expect(verifyOutput(buildBudgetTable(input), ctx).unverifiedNumbers).toEqual([]);
  });
  it("bütçe yoksa eksik bilgi etiketi", () => {
    expect(buildBudgetTable({ ...input, budget: [] })).toContain("[EKSİK BİLGİ");
  });
});
