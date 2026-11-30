import type { BudgetCategory, EntrepreneurFlag, ProgramRules } from "./types";

export interface BudgetItemInput {
  id: string;
  category: string;
  description: string;
  amountTry: number;
}

export type BudgetIssueCode = "DESTEKLENMEYEN_KATEGORI" | "DESTEKLENMEYEN_KALEM" | "GECERSIZ_TUTAR" | "LIMIT_ASIMI";

export interface BudgetIssue {
  code: BudgetIssueCode;
  severity: "blocker" | "warning";
  itemIds: string[];
  message: string;
}

export interface CategoryTotal {
  category: BudgetCategory;
  label: string;
  totalTry: number;
  /** Kategori başına limit yoksa null. */
  limitTry: number | null;
}

export interface BudgetResult {
  ok: boolean;
  totalTry: number;
  categories: CategoryTotal[];
  issues: BudgetIssue[];
}

const tl = (n: number) => `${n.toLocaleString("tr-TR")} TL`;

/** Türkçe büyük/küçük harf ve kelime sınırına duyarlı arama ("kiralama" da yakalanır). */
function containsKeyword(text: string, keyword: string): boolean {
  const t = text.toLocaleLowerCase("tr-TR");
  const k = keyword.toLocaleLowerCase("tr-TR");
  return new RegExp(`(^|[^\\p{L}])${k}`, "u").test(t);
}

/** Kategori başına üst limit; program kategori limiti koymuyorsa null. */
export function categoryLimit(rules: ProgramRules, flags: EntrepreneurFlag[] = []): number | null {
  const b = rules.budget;
  if (b.maxPerCategoryTry === undefined) return null;
  const eligible = b.bonusEntrepreneurFlags ?? [];
  const bonus = flags.some((f) => eligible.includes(f)) ? (b.bonusPerCategoryTry ?? 0) : 0;
  return b.maxPerCategoryTry + bonus;
}

const DEFAULT_UNSUPPORTED_SUMMARY = "kira, tadilat, taşıt ve gayrimenkul";

export function validateBudget(
  items: BudgetItemInput[],
  rules: ProgramRules,
  flags: EntrepreneurFlag[] = [],
): BudgetResult {
  const b = rules.budget;
  const issues: BudgetIssue[] = [];
  const limit = categoryLimit(rules, flags);
  const supported = new Map(b.supportedCategories.map((c) => [c.code as string, c.label]));
  const totals = new Map<string, number>();

  for (const item of items) {
    if (!Number.isFinite(item.amountTry) || item.amountTry <= 0) {
      issues.push({
        code: "GECERSIZ_TUTAR",
        severity: "blocker",
        itemIds: [item.id],
        message: `"${item.description || "Adsız kalem"}" için sıfırdan büyük bir tutar girin.`,
      });
      continue;
    }

    if (!supported.has(item.category)) {
      issues.push({
        code: "DESTEKLENMEYEN_KATEGORI",
        severity: "blocker",
        itemIds: [item.id],
        message: `"${item.description || item.category}" desteklenen bir gider türü değil. Desteklenenler: ${[...supported.values()].join(", ")}.`,
      });
      continue;
    }

    const hit = b.unsupportedKeywords.find((k) => containsKeyword(item.description, k.keyword));
    if (hit) {
      issues.push({
        code: "DESTEKLENMEYEN_KALEM",
        severity: "warning",
        itemIds: [item.id],
        message: `"${item.description}" ${hit.label.toLocaleLowerCase("tr-TR")} gideri gibi görünüyor; ${b.unsupportedSummary ?? DEFAULT_UNSUPPORTED_SUMMARY} giderleri desteklenmez. Kalem bunlardan biriyse çıkarın.`,
      });
    }

    totals.set(item.category, (totals.get(item.category) ?? 0) + item.amountTry);
  }

  const categories: CategoryTotal[] = b.supportedCategories
    .filter((c) => totals.has(c.code))
    .map((c) => ({ category: c.code, label: c.label, totalTry: totals.get(c.code)!, limitTry: limit }));

  for (const c of categories) {
    if (c.limitTry !== null && c.totalTry > c.limitTry) {
      issues.push({
        code: "LIMIT_ASIMI",
        severity: "blocker",
        itemIds: items.filter((i) => i.category === c.category).map((i) => i.id),
        message: `${c.label} toplamı ${tl(c.totalTry)}; üst limit ${tl(c.limitTry)}. ${tl(c.totalTry - c.limitTry)} azaltın.`,
      });
    }
  }

  const totalTry = categories.reduce((s, c) => s + c.totalTry, 0);
  if (b.maxTotalTry !== undefined && totalTry > b.maxTotalTry) {
    issues.push({
      code: "LIMIT_ASIMI",
      severity: "blocker",
      itemIds: items.map((i) => i.id),
      message: `Proje bütçesi toplamı ${tl(totalTry)}; üst limit ${tl(b.maxTotalTry)}. ${tl(totalTry - b.maxTotalTry)} azaltın.`,
    });
  }
  return { ok: !issues.some((i) => i.severity === "blocker"), totalTry, categories, issues };
}
