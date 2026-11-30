/**
 * Taslak bölümlerinde kullanılan küçük Markdown alt kümesini blok listesine çevirir.
 * Desteklenen: başlık (#..###), paragraf, alıntı (>), madde işareti (-, *), numaralı liste, tablo, **kalın**.
 * WORD ve yazdırma görünümü aynı blokları kullanır; böylece iki çıktı birbirinden ayrışmaz.
 */

export interface Run {
  text: string;
  bold?: boolean;
}

export type Block =
  | { type: "heading"; level: 1 | 2 | 3; runs: Run[] }
  | { type: "paragraph"; runs: Run[] }
  | { type: "quote"; runs: Run[] }
  | { type: "list"; ordered: boolean; items: Run[][] }
  | { type: "table"; header: Run[][]; rows: Run[][][] };

export function parseInline(text: string): Run[] {
  const runs: Run[] = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) runs.push({ text: text.slice(last, m.index) });
    runs.push({ text: m[1], bold: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs.length ? runs : [{ text: "" }];
}

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

const isSeparator = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
const bullet = /^\s*[-*]\s+(.*)$/;
const numbered = /^\s*\d+[.)]\s+(.*)$/;
const quote = /^\s*>\s?(.*)$/;

export function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length) blocks.push({ type: "paragraph", runs: parseInline(para.join(" ")) });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      flush();
      continue;
    }

    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      blocks.push({ type: "heading", level: Math.min(h[1].length, 3) as 1 | 2 | 3, runs: parseInline(h[2].trim()) });
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && isSeparator(lines[i + 1])) {
      flush();
      const header = splitRow(line).map(parseInline);
      const rows: Run[][][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = splitRow(lines[i]);
        while (cells.length < header.length) cells.push("");
        rows.push(cells.slice(0, header.length).map(parseInline));
        i++;
      }
      i--;
      blocks.push({ type: "table", header, rows });
      continue;
    }

    if (quote.test(line)) {
      flush();
      const parts: string[] = [];
      while (i < lines.length && quote.test(lines[i])) {
        const t = quote.exec(lines[i])![1].trim();
        if (t) parts.push(t);
        i++;
      }
      i--;
      blocks.push({ type: "quote", runs: parseInline(parts.join(" ")) });
      continue;
    }

    const b = bullet.exec(line);
    const n = b ? null : numbered.exec(line);
    if (b || n) {
      flush();
      const ordered = !!n;
      const re = ordered ? numbered : bullet;
      const items: Run[][] = [];
      while (i < lines.length && re.test(lines[i])) {
        items.push(parseInline(re.exec(lines[i])![1].trim()));
        i++;
      }
      i--;
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    para.push(line.trim());
  }
  flush();
  return blocks;
}

/** Kopyalama rehberi için Markdown işaretlerinden arındırılmış düz metin. */
export function toPlainText(md: string): string {
  const runsText = (runs: Run[]) => runs.map((r) => r.text).join("");
  return parseMarkdown(md)
    .map((b) => {
      switch (b.type) {
        case "heading":
        case "paragraph":
        case "quote":
          return runsText(b.runs);
        case "list":
          return b.items.map((it, k) => `${b.ordered ? `${k + 1}.` : "•"} ${runsText(it)}`).join("\n");
        case "table":
          return [b.header, ...b.rows].map((r) => r.map(runsText).join("\t")).join("\n");
      }
    })
    .join("\n\n");
}
