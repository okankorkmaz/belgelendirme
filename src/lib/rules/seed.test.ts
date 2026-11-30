import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROGRAMS } from "@/lib/programs";
import { SEED_PROGRAMS } from "./programs";

const sql = readFileSync(join(process.cwd(), "supabase/seed.sql"), "utf8");
const block = (tag: string) => {
  const m = sql.match(new RegExp(`\\$${tag}\\$([\\s\\S]*?)\\$${tag}\\$`));
  expect(m, `seed.sql içinde ${tag} bloğu yok; npm run seed:generate çalıştırın`).not.toBeNull();
  return JSON.parse(m![1]);
};

describe("supabase/seed.sql", () => {
  for (const p of SEED_PROGRAMS) {
    describe(p.code, () => {
      it("rules JSON'u TypeScript kural setiyle aynı", () => {
        expect(block(`rules_${p.tag}`)).toEqual(p.rules);
      });
      it("checklist JSON'u TypeScript kontrol listesiyle aynı", () => {
        expect(block(`checklist_${p.tag}`)).toEqual({ items: p.items, documents: p.documents });
      });
      it("kontrol listesi ağırlıklarının toplamı 100", () => {
        expect(p.items.reduce((s, i) => s + i.weight, 0)).toBe(100);
      });
    });
  }

  it("kodda tanımlı her programın tohumda bir kural seti var", () => {
    expect(PROGRAMS.map((p) => p.code).sort()).toEqual(SEED_PROGRAMS.map((p) => p.code).sort());
  });
});
