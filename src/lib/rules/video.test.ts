import { describe, expect, it } from "vitest";
import { KOSGEB_GDP_ISGELISTIRME_2026_1 as rules } from "./programs/kosgeb-gdp-isgelistirme";
import { checkVideoFile } from "./video";

const status = (r: ReturnType<typeof checkVideoFile>) => Object.fromEntries(r.map((c) => [c.code, c.status]));

describe("checkVideoFile", () => {
  it("sınırdaki dosyayı kabul eder (tam 10 dk, tam 100 MB)", () => {
    expect(status(checkVideoFile({ name: "Tanitim.MP4", sizeBytes: 100_000_000, durationSec: 600 }, rules.video!))).toEqual({
      VIDEO_FORMAT: "GECTI",
      VIDEO_BOYUT: "GECTI",
      VIDEO_SURE: "GECTI",
    });
  });

  it("sınırı aşan dosyayı reddeder", () => {
    expect(status(checkVideoFile({ name: "tanitim.mov", sizeBytes: 100_000_001, durationSec: 601 }, rules.video!))).toEqual({
      VIDEO_FORMAT: "GECMEDI",
      VIDEO_BOYUT: "GECMEDI",
      VIDEO_SURE: "GECMEDI",
    });
  });

  it("süre okunamazsa belirsiz der", () => {
    const r = checkVideoFile({ name: "tanitim.avi", sizeBytes: 5_000_000, durationSec: null }, rules.video!);
    expect(status(r).VIDEO_SURE).toBe("BELIRSIZ");
  });

  it("uzantısız dosyayı reddeder", () => {
    expect(status(checkVideoFile({ name: "mp4", sizeBytes: 1, durationSec: 1 }, rules.video!)).VIDEO_FORMAT).toBe("GECMEDI");
  });
});
