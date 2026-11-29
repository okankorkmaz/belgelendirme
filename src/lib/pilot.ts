import { STEPS } from "@/lib/steps";

/**
 * Pilot ölçümü (spesifikasyon Bölüm 8): ortalama tamamlama süresi ≤ 2 saat hedefi ve terk noktaları.
 * Tamamlama = başvuru oluşturulduktan sonra ilk WORD indirmesi.
 */

export interface PilotApplication {
  id: string;
  createdAt: string;
}

export interface PilotEvent {
  applicationId: string;
  step: string;
  kind: "view" | "export";
  createdAt: string;
}

export interface PilotSection {
  applicationId: string;
  sectionCode: string;
  userEdited: boolean;
  /** AI ile üretilmiş mi (prompt versiyonu "deterministic" değil ve boş değil). */
  aiGenerated: boolean;
}

export interface PilotSummary {
  applications: number;
  completed: number;
  /** Tamamlananların süreleri, dakika. */
  completionMinutes: { mean: number | null; median: number | null; within2h: number };
  /** Tamamlanmamış başvuruların en son ulaştığı adım → başvuru sayısı. */
  dropOff: { step: string; label: string; count: number }[];
  /** AI'nın ürettiği bölümlerden kullanıcının düzenlediklerinin oranı (0-1). */
  aiSectionsEditedShare: number | null;
}

const minutesBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 60_000;

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function summarizePilot(apps: PilotApplication[], events: PilotEvent[], sections: PilotSection[]): PilotSummary {
  const order = new Map<string, number>(STEPS.map((s, i) => [s.slug, i]));
  const byApp = new Map<string, PilotEvent[]>();
  for (const e of events) byApp.set(e.applicationId, [...(byApp.get(e.applicationId) ?? []), e]);

  const durations: number[] = [];
  const furthest = new Map<string, number>();

  for (const app of apps) {
    const evs = (byApp.get(app.id) ?? []).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    const firstExport = evs.find((e) => e.kind === "export");
    if (firstExport) {
      durations.push(Math.max(0, minutesBetween(app.createdAt, firstExport.createdAt)));
      continue;
    }
    // Hiç olay yoksa başvuru Adım 0'da kalmış sayılır.
    const max = evs.reduce((m, e) => Math.max(m, order.get(e.step) ?? 0), 0);
    furthest.set(app.id, max);
  }

  const dropOff = STEPS.map((s, i) => ({
    step: s.slug,
    label: s.label,
    count: [...furthest.values()].filter((v) => v === i).length,
  })).filter((d) => d.count > 0);

  const ai = sections.filter((s) => s.aiGenerated);
  const mean = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : null;

  return {
    applications: apps.length,
    completed: durations.length,
    completionMinutes: { mean, median: median(durations), within2h: durations.filter((d) => d <= 120).length },
    dropOff,
    aiSectionsEditedShare: ai.length ? ai.filter((s) => s.userEdited).length / ai.length : null,
  };
}

const fmtMin = (m: number | null) => (m === null ? "-" : m < 60 ? `${Math.round(m)} dk` : `${Math.floor(m / 60)} sa ${Math.round(m % 60)} dk`);

export function formatPilotReport(s: PilotSummary): string {
  const lines = [
    "# Pilot ölçüm raporu",
    "",
    `- Başvuru: ${s.applications}`,
    `- Tamamlanan (WORD indirildi): ${s.completed}`,
    `- Ortalama tamamlama süresi: ${fmtMin(s.completionMinutes.mean)} (hedef ≤ 2 sa)`,
    `- Medyan tamamlama süresi: ${fmtMin(s.completionMinutes.median)}`,
    `- 2 saat içinde tamamlayan: ${s.completionMinutes.within2h} / ${s.completed}`,
    `- AI bölümlerinden kullanıcının düzenlediği: ${s.aiSectionsEditedShare === null ? "-" : `%${Math.round(s.aiSectionsEditedShare * 100)}`}`,
    "",
    "## Terk noktaları (tamamlanmayan başvuruların son adımı)",
    "",
  ];
  if (!s.dropOff.length) lines.push("Tamamlanmayan başvuru yok.");
  for (const d of s.dropOff) lines.push(`- ${d.label}: ${d.count}`);
  lines.push(
    "",
    "Not: \"AI taslağı danışman düzeltmesi olmadan gönderilebilir\" ölçütü bu rapordan çıkmaz; pilot görüşmesinde kullanıcıya sorulur.",
  );
  return lines.join("\n");
}
