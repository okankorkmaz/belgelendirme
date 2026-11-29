import { SURVEY_QUESTIONS } from "@/lib/survey";
import type { ContextInput } from "./context";
import type { SectionDef } from "./prompts";

export const DEMO_PROMPT_VERSION = "demo";

/** AI_MODE=demo: API çağrısı yapmadan, kullanıcının kendi cevaplarından şablon taslak üretir. */
export function isDemoMode(): boolean {
  return process.env.AI_MODE === "demo";
}

export function buildDemoSection(section: SectionDef, input: ContextInput): string {
  const lines = [
    "> **Deneme modu:** Bu metni yapay zekâ yazmadı; cevaplarınız bölüm başlıkları altında toplandı. Gerçek taslak için AI anahtarı ve kredi gerekir.",
    "",
    `## ${section.title}`,
    "",
  ];
  for (const code of section.questions) {
    const q = SURVEY_QUESTIONS.find((x) => x.code === code);
    const a = (input.answers[code] ?? "").trim();
    lines.push(`**${q?.text ?? code}**`, "", a || `[EKSİK BİLGİ: ${code} cevaplanmadı]`, "");
  }
  return lines.join("\n").trim();
}
