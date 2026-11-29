import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  KOSGEB_GDP_ISGELISTIRME_2026_1,
  KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST,
  KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS,
} from "./programs/kosgeb-gdp-isgelistirme";

const sql = readFileSync(join(process.cwd(), "supabase/seed.sql"), "utf8");
const block = (tag: string) => {
  const m = sql.match(new RegExp(`\\$${tag}\\$([\\s\\S]*?)\\$${tag}\\$`));
  expect(m, `seed.sql içinde $${tag}$ bloğu yok; npm run seed:generate çalıştırın`).not.toBeNull();
  return JSON.parse(m![1]);
};

describe("supabase/seed.sql", () => {
  it("rules JSON'u TypeScript kural setiyle aynı", () => {
    expect(block("rules")).toEqual(KOSGEB_GDP_ISGELISTIRME_2026_1);
  });
  it("checklist JSON'u TypeScript kontrol listesiyle aynı", () => {
    expect(block("checklist")).toEqual({
      items: KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST,
      documents: KOSGEB_GDP_ISGELISTIRME_2026_1_DOCUMENTS,
    });
  });
  it("kontrol listesi ağırlıklarının toplamı 100", () => {
    expect(KOSGEB_GDP_ISGELISTIRME_2026_1_CHECKLIST.reduce((s, i) => s + i.weight, 0)).toBe(100);
  });
});
