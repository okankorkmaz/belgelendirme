import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { parseMarkdown, type Block, type Run } from "./markdown";
import type { ExportPackage } from "./types";

const FONT = "Calibri";
const HEADINGS = { 1: HeadingLevel.HEADING_2, 2: HeadingLevel.HEADING_3, 3: HeadingLevel.HEADING_4 } as const;
const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: "999999" };

const runs = (rs: Run[], bold = false) => rs.map((r) => new TextRun({ text: r.text, bold: bold || r.bold }));

function blockToDocx(b: Block, listInstance: () => number): (Paragraph | Table)[] {
  switch (b.type) {
    case "heading":
      return [new Paragraph({ heading: HEADINGS[b.level], children: runs(b.runs) })];
    case "paragraph":
      return [new Paragraph({ children: runs(b.runs), spacing: { after: 120 } })];
    case "quote":
      return [
        new Paragraph({
          children: b.runs.map((r) => new TextRun({ text: r.text, bold: r.bold, italics: true, color: "555555" })),
          indent: { left: 360 },
          border: { left: { style: BorderStyle.SINGLE, size: 12, color: "BBBBBB", space: 8 } },
          spacing: { after: 120 },
        }),
      ];
    case "list": {
      const instance = listInstance();
      return b.items.map(
        (it) =>
          new Paragraph({
            children: runs(it),
            ...(b.ordered ? { numbering: { reference: "ordered", level: 0, instance } } : { bullet: { level: 0 } }),
          }),
      );
    }
    case "table": {
      const row = (cells: Run[][], header: boolean) =>
        new TableRow({
          tableHeader: header,
          children: cells.map(
            (c) =>
              new TableCell({
                borders: { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder },
                shading: header ? { fill: "E7EEF7" } : undefined,
                children: [new Paragraph({ children: runs(c, header) })],
              }),
          ),
        });
      return [
        new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [row(b.header, true), ...b.rows.map((r) => row(r, false))] }),
        new Paragraph({ children: [] }),
      ];
    }
  }
}

/** Programın başvuru dokümanını (ör. KOSGEB II. Bölüm, TÜBİTAK 1507 öneri formu) bölüm sırasıyla WORD dosyası olarak üretir. */
export function buildProposalDocument(pkg: ExportPackage): Document {
  let instance = 0;
  const nextInstance = () => ++instance;

  const children: (Paragraph | Table)[] = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(pkg.documentTitle)] }),
    new Paragraph({ children: [new TextRun({ text: pkg.company.tradeName, bold: true })] }),
    new Paragraph({
      spacing: { after: 240 },
      children: [new TextRun({ text: `${pkg.programTitle} · Taslak, ${pkg.generatedOn}`, color: "555555" })],
    }),
  ];

  pkg.sections.forEach((s, idx) => {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(`${idx + 1}. ${s.title}`)] }));
    if (!s.contentMd.trim()) {
      children.push(new Paragraph({ children: [new TextRun({ text: "[EKSİK BİLGİ: bu bölüm henüz yazılmadı]", italics: true })] }));
      return;
    }
    for (const b of parseMarkdown(s.contentMd)) children.push(...blockToDocx(b, nextInstance));
  });

  return new Document({
    creator: "Başvuru Asistanı",
    title: pkg.documentTitle,
    styles: { default: { document: { run: { font: FONT, size: 22 } } } },
    numbering: {
      config: [
        {
          reference: "ordered",
          levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.START }],
        },
      ],
    },
    sections: [
      {
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], color: "777777" })],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

export async function buildProposalDocx(pkg: ExportPackage): Promise<Buffer> {
  return Packer.toBuffer(buildProposalDocument(pkg));
}
