import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildBudgetTable, buildSectionContext, type ContextInput } from "./context";
import { PROGRAM_CONSTANT_NUMBERS, PROMPT_VERSION, SYSTEM_PROMPT, type SectionDef } from "./prompts";
import { verifyOutput, type Verification } from "./verify";
import { buildDemoSection, DEMO_PROMPT_VERSION, isDemoMode } from "./demo";

export interface GeneratedSection {
  contentMd: string;
  verification: Verification;
  promptVersion: string;
}

export class AiConfigError extends Error {}

function aiConfig() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;
  if (!apiKey || !model) {
    throw new AiConfigError("AI yapılandırılmamış: .env.local içinde ANTHROPIC_API_KEY ve ANTHROPIC_MODEL tanımlayın.");
  }
  return { apiKey, model };
}

const OUTPUT_TOOL = {
  name: "bolum_yaz",
  description: "Başvuru bölümünün metnini döndürür.",
  input_schema: {
    type: "object" as const,
    properties: {
      content_md: { type: "string", description: "Bölüm metni, Markdown." },
    },
    required: ["content_md"],
  },
};

export async function generateSection(
  section: SectionDef,
  input: ContextInput,
  applicationId: string,
): Promise<GeneratedSection> {
  const context = buildSectionContext(section, input);

  if (section.deterministic) {
    const contentMd = buildBudgetTable(input);
    return { contentMd, verification: verifyOutput(contentMd, context), promptVersion: "deterministic" };
  }

  if (isDemoMode()) {
    const contentMd = buildDemoSection(section, input);
    return {
      contentMd,
      verification: verifyOutput(contentMd, context, { wordRange: section.wordRange }),
      promptVersion: DEMO_PROMPT_VERSION,
    };
  }

  const { apiKey, model } = aiConfig();
  const client = new Anthropic({ apiKey });
  const started = Date.now();
  let status = "ok";
  let usage: { input_tokens: number; output_tokens: number } | undefined;

  try {
    const res = await client.messages.create({
      model,
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      tools: [OUTPUT_TOOL],
      tool_choice: { type: "tool", name: OUTPUT_TOOL.name },
      messages: [
        {
          role: "user",
          content: `<basvuru_verisi>\n${context}\n</basvuru_verisi>\n\nBölüm: ${section.title}\n\nGörev: ${section.instruction}`,
        },
      ],
    });
    usage = res.usage;
    const block = res.content.find((c) => c.type === "tool_use");
    const contentMd =
      block && block.type === "tool_use" ? String((block.input as { content_md?: unknown }).content_md ?? "") : "";
    if (!contentMd.trim()) {
      status = "empty";
      throw new Error("AI boş yanıt döndürdü.");
    }
    return {
      contentMd: contentMd.trim(),
      verification: verifyOutput(contentMd, context, {
        allowedNumbers: PROGRAM_CONSTANT_NUMBERS,
        wordRange: section.wordRange,
      }),
      promptVersion: PROMPT_VERSION,
    };
  } catch (e) {
    if (status === "ok") status = "error";
    throw e;
  } finally {
    await createAdminClient()
      ?.from("ai_runs")
      .insert({
        application_id: applicationId,
        task: `section:${section.code}`,
        prompt_version: PROMPT_VERSION,
        input_tokens: usage?.input_tokens ?? null,
        output_tokens: usage?.output_tokens ?? null,
        latency_ms: Date.now() - started,
        status,
      });
  }
}
