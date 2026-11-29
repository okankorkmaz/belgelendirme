import { describe, expect, it } from "vitest";
import { stepFromPath } from "./steps";

describe("stepFromPath", () => {
  const id = "11111111-1111-1111-1111-111111111111";
  it("adımı ve alt sayfayı tanır", () => {
    expect(stepFromPath(`/panel/basvuru/${id}`, id)).toBe("");
    expect(stepFromPath(`/panel/basvuru/${id}/anket`, id)).toBe("anket");
    expect(stepFromPath(`/panel/basvuru/${id}/cikti/yazdir`, id)).toBe("cikti");
  });
  it("başka başvuruyu ve bilinmeyen adımı yok sayar", () => {
    expect(stepFromPath(`/panel/basvuru/${id}x/anket`, id)).toBeNull();
    expect(stepFromPath(`/panel/basvuru/${id}/bilinmeyen`, id)).toBeNull();
  });
});
