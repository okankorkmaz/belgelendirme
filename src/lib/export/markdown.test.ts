import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown, toPlainText } from "./markdown";

describe("parseInline", () => {
  it("kalın metni ayırır", () => {
    expect(parseInline("Bu **önemli** bir cümle")).toEqual([
      { text: "Bu " },
      { text: "önemli", bold: true },
      { text: " bir cümle" },
    ]);
  });
});

describe("parseMarkdown", () => {
  it("başlık, paragraf, liste ve tabloyu ayrıştırır", () => {
    const md = [
      "### Yenilikçi Yön",
      "Birinci satır",
      "devamı.",
      "",
      "- madde bir",
      "- madde **iki**",
      "",
      "1. ilk",
      "2. ikinci",
      "",
      "| Alternatif | Fiyat |",
      "|---|---:|",
      "| Rakip A | 100 TL |",
      "| Biz |",
    ].join("\n");
    const blocks = parseMarkdown(md);
    expect(blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "list", "list", "table"]);
    expect(blocks[1]).toEqual({ type: "paragraph", runs: [{ text: "Birinci satır devamı." }] });
    expect(blocks[2]).toMatchObject({ ordered: false, items: [[{ text: "madde bir" }], [{ text: "madde " }, { text: "iki", bold: true }]] });
    expect(blocks[3]).toMatchObject({ ordered: true });
    const table = blocks[4];
    if (table.type !== "table") throw new Error("tablo bekleniyordu");
    expect(table.header.map((c) => c[0].text)).toEqual(["Alternatif", "Fiyat"]);
    // Eksik hücre boş hücreyle tamamlanır.
    expect(table.rows[1].map((c) => c[0].text)).toEqual(["Biz", ""]);
  });

  it("> ile başlayan satırları işaretsiz alıntı bloğu yapar", () => {
    const blocks = parseMarkdown("> **Deneme modu:** birinci\n> ikinci\n\nNormal paragraf");
    expect(blocks).toEqual([
      { type: "quote", runs: [{ text: "Deneme modu:", bold: true }, { text: " birinci ikinci" }] },
      { type: "paragraph", runs: [{ text: "Normal paragraf" }] },
    ]);
    expect(toPlainText("> not")).toBe("not");
  });

  it("ayırıcı satırı olmayan | ile başlayan satırı paragraf sayar", () => {
    expect(parseMarkdown("| sadece metin")[0].type).toBe("paragraph");
  });
});

describe("toPlainText", () => {
  it("işaretleri kaldırır, tabloyu sekmeyle ayırır", () => {
    expect(toPlainText("**Kalın** metin\n\n- a\n- b\n\n| x | y |\n|---|---|\n| 1 | 2 |")).toBe("Kalın metin\n\n• a\n• b\n\nx\ty\n1\t2");
  });
});
