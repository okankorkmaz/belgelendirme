import type { ProgramDefinition } from "@/lib/programs/types";
import type { ProgramRules } from "@/lib/rules/types";
import type { SectionDef } from "./prompts";

export interface ContextInput {
  company: { trade_name: string; founded_on: string | null; employee_count: number | null; nace_codes: string[] };
  answers: Record<string, string>;
  budget: { category: string; description: string; amount_try: number }[];
  rules: ProgramRules;
  program: ProgramDefinition;
}

const tl = (n: number) => `${n.toLocaleString("tr-TR")} TL`;

/** Kişisel ve vergi bilgisi içermeyen bölüm bağlamı. Doğrulayıcı aynı metni kaynak olarak kullanır. */
export function buildSectionContext(section: SectionDef, input: ContextInput): string {
  const lines: string[] = [];

  if (section.includeCompany !== false) {
    lines.push("## Şirket");
    lines.push(`Unvan: ${input.company.trade_name}`);
    if (input.company.founded_on) lines.push(`Kuruluş tarihi: ${input.company.founded_on}`);
    if (input.company.employee_count !== null) lines.push(`Çalışan sayısı: ${input.company.employee_count}`);
    if (input.company.nace_codes.length) lines.push(`NACE: ${input.company.nace_codes.join(", ")}`);
    lines.push("");
  }

  lines.push("## Anket cevapları");
  for (const code of section.questions) {
    const q = input.program.survey.find((x) => x.code === code);
    const a = (input.answers[code] ?? "").trim();
    lines.push(`### ${code}. ${q?.text ?? code}`);
    lines.push(a || "(cevaplanmadı)");
    lines.push("");
  }

  if (section.includeBudget) {
    lines.push("## Bütçe kalemleri");
    if (input.budget.length === 0) lines.push("(bütçe girilmedi)");
    for (const b of input.budget) {
      const label = input.rules.budget.supportedCategories.find((c) => c.code === b.category)?.label ?? b.category;
      lines.push(`- ${label}: ${b.description || "açıklama yok"} — ${tl(b.amount_try)}`);
    }
    // Toplamlar kalemlerden hesaplanır; bütçe tablosu bunları içerdiği için doğrulayıcı da kaynak olarak görmeli.
    if (input.budget.length > 0) {
      const { totals, grand } = budgetTotals(input);
      for (const t of totals) lines.push(`${t.label} toplamı: ${tl(t.sum)}`);
      lines.push(`Genel toplam: ${tl(grand)}`);
      for (const l of supportLines(input, grand)) lines.push(l.replace(/\*\*/g, ""));
    }
  }

  return lines.join("\n").trim();
}

function budgetTotals(input: ContextInput) {
  const totals = input.rules.budget.supportedCategories
    .map((c) => ({ label: c.label, sum: input.budget.filter((b) => b.category === c.code).reduce((s, b) => s + b.amount_try, 0) }))
    .filter((t) => t.sum > 0);
  return { totals, grand: totals.reduce((s, t) => s + t.sum, 0) };
}

/** Destek oranı tanımlıysa talep edilen destek ve firma katkısı (ör. 1507: %75). */
function supportLines(input: ContextInput, grand: number): string[] {
  const rate = input.rules.budget.supportRatePct;
  if (rate === undefined || grand <= 0) return [];
  const support = Math.round((grand * rate) / 100);
  return [`Talep edilen destek (%${rate}): ${tl(support)}`, `Firma katkısı (%${100 - rate}): ${tl(grand - support)}`];
}

/** Bütçe bölümü AI'sız, doğrudan kalemlerden üretilir. */
export function buildBudgetTable(input: ContextInput): string {
  if (input.budget.length === 0) return "[EKSİK BİLGİ: bütçe kalemleri girilmedi]";
  const cats = input.rules.budget.supportedCategories;
  const rows = input.budget.map((b) => {
    const label = cats.find((c) => c.code === b.category)?.label ?? b.category;
    return `| ${label} | ${b.description.replace(/\|/g, "/") || "-"} | ${tl(b.amount_try)} |`;
  });
  const { totals, grand } = budgetTotals(input);
  return [
    "| Gider türü | Açıklama | Tutar |",
    "| --- | --- | --- |",
    ...rows,
    "",
    "| Gider türü | Toplam |",
    "| --- | --- |",
    ...totals.map((t) => `| ${t.label} | ${tl(t.sum)} |`),
    `| **Genel toplam** | **${tl(grand)}** |`,
    ...supportLines(input, grand).map((l) => {
      const [k, v] = l.split(": ");
      return `| ${k} | ${v} |`;
    }),
  ].join("\n");
}
