import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 } from "./programs/kosgeb-gdp-isgelistirme";

describe("supabase/seed.sql", () => {
  it("rules JSON'u TypeScript kural setiyle aynı", () => {
    const sql = readFileSync(join(process.cwd(), "supabase/seed.sql"), "utf8");
    const match = sql.match(/\$rules\$([\s\S]*?)\$rules\$/);
    expect(match, "seed.sql içinde $rules$ bloğu yok").not.toBeNull();
    expect(JSON.parse(match![1])).toEqual(KOSGEB_GDP_ISGELISTIRME_2026_1);
  });
});
