import { describe, expect, it } from "vitest";
import { formatPilotReport, summarizePilot, type PilotEvent } from "./pilot";

const t = (min: number) => new Date(Date.UTC(2026, 11, 1, 9, 0) + min * 60_000).toISOString();
const ev = (applicationId: string, step: string, min: number, kind: PilotEvent["kind"] = "view"): PilotEvent => ({
  applicationId,
  step,
  kind,
  createdAt: t(min),
});

describe("summarizePilot", () => {
  const apps = [
    { id: "a", createdAt: t(0) },
    { id: "b", createdAt: t(0) },
    { id: "c", createdAt: t(0) },
    { id: "d", createdAt: t(0) },
    { id: "e", createdAt: t(0) },
  ];
  const events = [
    ev("a", "", 1),
    ev("a", "cikti", 90, "export"),
    ev("a", "cikti", 200, "export"), // ilk indirme sayılır
    ev("b", "cikti", 150, "export"),
    ev("c", "anket", 5),
    ev("c", "butce", 20),
    ev("c", "anket", 30), // geri dönse de en ileri adım bütçe
    ev("d", "taslak", 40),
  ];
  const sections = [
    { applicationId: "a", sectionCode: "ozet", userEdited: true, aiGenerated: true },
    { applicationId: "a", sectionCode: "pazar", userEdited: false, aiGenerated: true },
    { applicationId: "a", sectionCode: "butce", userEdited: true, aiGenerated: false },
  ];
  const s = summarizePilot(apps, events, sections);

  it("tamamlama süresini ilk indirmeye göre hesaplar", () => {
    expect(s.completed).toBe(2);
    expect(s.completionMinutes.mean).toBe(120);
    expect(s.completionMinutes.median).toBe(120);
    expect(s.completionMinutes.within2h).toBe(1);
  });

  it("terk noktasını en ileri adıma göre bulur; olayı olmayanı Adım 0'a sayar", () => {
    expect(s.dropOff.map((d) => [d.step, d.count])).toEqual([
      ["", 1],
      ["butce", 1],
      ["taslak", 1],
    ]);
  });

  it("yalnızca AI bölümlerinin düzenlenme oranını verir", () => {
    expect(s.aiSectionsEditedShare).toBe(0.5);
  });

  it("raporu Türkçe biçimler", () => {
    const r = formatPilotReport(s);
    expect(r).toContain("Ortalama tamamlama süresi: 2 sa 0 dk");
    expect(r).toContain("- 3. Bütçe: 1");
  });

  it("boş veride çökmez", () => {
    const e = summarizePilot([], [], []);
    expect(e.completionMinutes.mean).toBeNull();
    expect(formatPilotReport(e)).toContain("Tamamlanmayan başvuru yok.");
  });
});
