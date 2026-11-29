import type { Verification } from "@/lib/ai/verify";
import type { BudgetResult } from "@/lib/rules/budget";
import type { EligibilityResult } from "@/lib/rules/eligibility";

/**
 * Başvuru Kontrol Formu maddeleri ve hazırlık skoru (teknik tasarım Bölüm 7).
 * Tüm maddeler kural tabanlıdır; AI ile metin kalitesi değerlendirmesi sonraki sürümde eklenecek.
 */

export type ChecklistRule =
  | "eligibility_ok"
  | "survey_complete"
  | "sections_present"
  | "no_missing_info"
  | "no_unverified_numbers"
  | "no_banned_phrases"
  | "word_limits"
  | "budget_valid"
  | "documents_ready";

export interface ChecklistItem {
  code: string;
  title: string;
  rule: ChecklistRule;
  weight: number;
  severity: "blocker" | "warning";
}

export interface DocumentDef {
  code: string;
  title: string;
  optional?: boolean;
}

export interface ComplianceInput {
  eligibility: EligibilityResult | null;
  answeredCodes: string[];
  surveyCodes: string[];
  /** Beklenen bölüm kodları ve mevcut bölümlerin içerik/kontrolleri. */
  expectedSections: { code: string; title: string }[];
  sections: Record<string, { contentMd: string; checks: Verification | null }>;
  budget: BudgetResult;
  budgetItemCount: number;
  documents: DocumentDef[];
  documentsDone: Record<string, boolean>;
}

export interface ComplianceItemResult {
  code: string;
  title: string;
  severity: ChecklistItem["severity"];
  weight: number;
  status: "pass" | "fail";
  message: string;
}

export interface ComplianceResult {
  score: number;
  blocked: boolean;
  items: ComplianceItemResult[];
}

/** Blocker maddesi kalan başvurunun alabileceği en yüksek skor. */
export const BLOCKED_SCORE_CAP = 49;

const list = (xs: string[]) => xs.join(", ");

function evaluate(rule: ChecklistRule, input: ComplianceInput): { ok: boolean; message: string } {
  const present = input.expectedSections.filter((s) => input.sections[s.code]?.contentMd.trim());
  const checks = present.map((s) => ({ s, c: input.sections[s.code].checks }));

  switch (rule) {
    case "eligibility_ok": {
      const o = input.eligibility?.overall;
      if (o === "UYGUN") return { ok: true, message: "Uygunluk koşulları sağlanıyor." };
      if (o === "UYGUN_DEGIL") return { ok: false, message: "En az bir uygunluk koşulu sağlanmıyor; Adım 0'a bakın." };
      return { ok: false, message: "Uygunluk için eksik bilgi var; şirket profilini tamamlayın." };
    }
    case "survey_complete": {
      const answered = new Set(input.answeredCodes);
      const missing = input.surveyCodes.filter((c) => !answered.has(c));
      return missing.length
        ? { ok: false, message: `Cevaplanmamış sorular: ${list(missing)}.` }
        : { ok: true, message: "Tüm anket soruları cevaplandı." };
    }
    case "sections_present": {
      const missing = input.expectedSections.filter((s) => !input.sections[s.code]?.contentMd.trim());
      return missing.length
        ? { ok: false, message: `Üretilmemiş bölümler: ${list(missing.map((s) => s.title))}.` }
        : { ok: true, message: "Tüm bölümler hazır." };
    }
    case "no_missing_info": {
      const bad = checks.filter(({ c }) => c && c.missingInfo.length > 0);
      return bad.length
        ? {
            ok: false,
            message: `Eksik bilgi etiketi olan bölümler: ${list(bad.map(({ s, c }) => `${s.title} (${c!.missingInfo.length})`))}.`,
          }
        : { ok: true, message: "Eksik bilgi etiketi yok." };
    }
    case "no_unverified_numbers": {
      const bad = checks.filter(({ c }) => c && c.unverifiedNumbers.length > 0);
      return bad.length
        ? { ok: false, message: `Verilerinizde geçmeyen rakam içeren bölümler: ${list(bad.map(({ s }) => s.title))}.` }
        : { ok: true, message: "Tüm rakamlar verilerinizle uyumlu." };
    }
    case "no_banned_phrases": {
      const bad = checks.filter(({ c }) => c && c.bannedPhrases.length > 0);
      return bad.length
        ? { ok: false, message: `Kanıtlanamayan ifade içeren bölümler: ${list(bad.map(({ s }) => s.title))}.` }
        : { ok: true, message: "Kanıtsız iddia kalıbı yok." };
    }
    case "word_limits": {
      const bad = checks.filter(({ c }) => c?.wordLimit && !c.wordLimit.ok);
      return bad.length
        ? {
            ok: false,
            message: `Kelime aralığı dışında: ${list(bad.map(({ s, c }) => `${s.title} (${c!.wordCount}; hedef ${c!.wordLimit!.min}-${c!.wordLimit!.max})`))}.`,
          }
        : { ok: true, message: "Bölüm uzunlukları hedef aralıkta." };
    }
    case "budget_valid": {
      if (input.budgetItemCount === 0) return { ok: false, message: "Bütçe girilmedi." };
      const blockers = input.budget.issues.filter((i) => i.severity === "blocker");
      return blockers.length
        ? { ok: false, message: blockers.map((b) => b.message).join(" ") }
        : { ok: true, message: "Bütçe kurallara uygun." };
    }
    case "documents_ready": {
      const missing = input.documents.filter((d) => !d.optional && !input.documentsDone[d.code]);
      return missing.length
        ? { ok: false, message: `Hazır işaretlenmeyen belgeler: ${list(missing.map((d) => d.title))}.` }
        : { ok: true, message: "Zorunlu belgeler hazır." };
    }
  }
}

export function computeCompliance(checklist: ChecklistItem[], input: ComplianceInput): ComplianceResult {
  const items: ComplianceItemResult[] = checklist.map((item) => {
    const { ok, message } = evaluate(item.rule, input);
    return {
      code: item.code,
      title: item.title,
      severity: item.severity,
      weight: item.weight,
      status: ok ? "pass" : "fail",
      message,
    };
  });

  const total = items.reduce((s, i) => s + i.weight, 0);
  const passed = items.filter((i) => i.status === "pass").reduce((s, i) => s + i.weight, 0);
  const raw = total === 0 ? 0 : Math.round((passed / total) * 100);
  const blocked = items.some((i) => i.status === "fail" && i.severity === "blocker");
  return { score: blocked ? Math.min(raw, BLOCKED_SCORE_CAP) : raw, blocked, items };
}
