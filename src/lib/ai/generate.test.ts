import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 as rules } from "@/lib/rules/programs/kosgeb-gdp-isgelistirme";
import { KOSGEB_GDP_ISGELISTIRME as program } from "@/lib/programs/kosgeb";
import type { ContextInput } from "./context";
import { SECTIONS } from "./prompts";

vi.mock("server-only", () => ({}));

const create = vi.fn();
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { create };
  },
}));

const insert = vi.fn().mockResolvedValue({ error: null });
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: () => ({ insert }) }),
}));

const { generateSection, AiConfigError } = await import("./generate");

const input: ContextInput = {
  company: { trade_name: "Örnek A.Ş.", founded_on: null, employee_count: null, nace_codes: [] },
  answers: { F1: "Hibe asistanı", F2: "Danışman maliyeti 50.000 TL", F11: "Prototip" },
  budget: [{ category: "personel", description: "Geliştirici", amount_try: 900_000 }],
  rules,
  program,
};
const ozet = SECTIONS.find((s) => s.code === "ozet")!;
const butce = SECTIONS.find((s) => s.code === "butce")!;

describe("generateSection", () => {
  beforeEach(() => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    process.env.ANTHROPIC_MODEL = "test-model";
  });
  afterEach(() => {
    vi.clearAllMocks();
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_MODEL;
  });

  it("araç çağrısından metni alır, doğrular ve çalışmayı kaydeder", async () => {
    create.mockResolvedValue({
      content: [{ type: "tool_use", name: "bolum_yaz", input: { content_md: "Maliyet 50.000 TL; 700 müşteri." } }],
      usage: { input_tokens: 1200, output_tokens: 300 },
    });
    const r = await generateSection(ozet, input, "app-1");

    expect(r.contentMd).toBe("Maliyet 50.000 TL; 700 müşteri.");
    expect(r.verification.unverifiedNumbers).toEqual([700]);
    expect(r.verification.wordLimit?.ok).toBe(false);

    const req = create.mock.calls[0][0];
    expect(req.model).toBe("test-model");
    expect(req.tool_choice).toEqual({ type: "tool", name: "bolum_yaz" });
    expect(req.messages[0].content).toContain("<basvuru_verisi>");
    expect(req.messages[0].content).toContain("Danışman maliyeti 50.000 TL");

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ application_id: "app-1", task: "section:ozet", input_tokens: 1200, status: "ok" }),
    );
  });

  it("boş yanıtta hata verir ve 'empty' kaydeder", async () => {
    create.mockResolvedValue({ content: [{ type: "text", text: "" }], usage: { input_tokens: 1, output_tokens: 0 } });
    await expect(generateSection(ozet, input, "app-1")).rejects.toThrow("boş");
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ status: "empty" }));
  });

  it("API hatasında 'error' kaydeder", async () => {
    create.mockRejectedValue(new Error("rate limit"));
    await expect(generateSection(ozet, input, "app-1")).rejects.toThrow("rate limit");
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ status: "error" }));
  });

  it("anahtar yoksa yapılandırma hatası verir", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    await expect(generateSection(ozet, input, "app-1")).rejects.toBeInstanceOf(AiConfigError);
    expect(create).not.toHaveBeenCalled();
  });

  it("bütçe bölümü AI çağırmadan üretilir", async () => {
    const r = await generateSection(butce, input, "app-1");
    expect(r.contentMd).toContain("900.000 TL");
    expect(r.promptVersion).toBe("deterministic");
    expect(create).not.toHaveBeenCalled();
  });
});

describe("generateSection deneme modu", () => {
  afterEach(() => {
    vi.clearAllMocks();
    delete process.env.AI_MODE;
  });

  it("AI_MODE=demo iken API çağırmadan cevaplardan şablon üretir", async () => {
    process.env.AI_MODE = "demo";
    const r = await generateSection(ozet, input, "app-1");

    expect(create).not.toHaveBeenCalled();
    expect(r.promptVersion).toBe("demo");
    expect(r.contentMd).toContain("Deneme modu");
    expect(r.contentMd).toContain("Hibe asistanı");
    const yenilik = SECTIONS.find((s) => s.code === "yenilik")!;
    expect((await generateSection(yenilik, input, "app-1")).contentMd).toContain("[EKSİK BİLGİ: F4");
  });

  it("anahtar olmasa da deneme modunda hata vermez", async () => {
    process.env.AI_MODE = "demo";
    await expect(generateSection(ozet, input, "app-1")).resolves.toBeTruthy();
  });
});
