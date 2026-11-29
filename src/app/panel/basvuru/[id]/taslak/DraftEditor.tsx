"use client";

import { useState, useTransition } from "react";
import type { Verification } from "@/lib/ai/verify";
import { generateSectionAction, saveSectionEdit, type SectionState } from "./actions";

interface SectionMeta {
  code: string;
  title: string;
  wordRange: { min: number; max: number } | null;
}

function Checks({ checks, wordRange }: { checks: Verification; wordRange: SectionMeta["wordRange"] }) {
  const items: { tone: "red" | "amber" | "gray"; text: string }[] = [];
  if (checks.bannedPhrases.length)
    items.push({ tone: "red", text: `Kanıtlanamayan ifade: ${checks.bannedPhrases.join(", ")}. Çıkarın veya ölçülebilir farkla değiştirin.` });
  if (checks.unverifiedNumbers.length)
    items.push({
      tone: "red",
      text: `Verilerinizde geçmeyen rakamlar: ${checks.unverifiedNumbers.map((n) => n.toLocaleString("tr-TR")).join(", ")}. Doğruysa ankete ekleyin, değilse silin.`,
    });
  if (checks.missingInfo.length)
    items.push({ tone: "amber", text: `Eksik bilgi: ${checks.missingInfo.join("; ")}.` });
  if (wordRange && checks.wordLimit && !checks.wordLimit.ok)
    items.push({ tone: "amber", text: `${checks.wordCount} kelime; hedef ${wordRange.min}-${wordRange.max}.` });
  if (!items.length) items.push({ tone: "gray", text: `${checks.wordCount} kelime, sorun bulunmadı.` });

  const color = { red: "text-red-700", amber: "text-amber-800", gray: "text-gray-600" };
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {items.map((i) => (
        <li key={i.text} className={color[i.tone]}>
          {i.text}
        </li>
      ))}
    </ul>
  );
}

function SectionCard({
  applicationId,
  meta,
  state,
  onChange,
}: {
  applicationId: string;
  meta: SectionMeta;
  state: SectionState | undefined;
  onChange: (s: SectionState) => void;
}) {
  const [draft, setDraft] = useState(state?.contentMd ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [manual, setManual] = useState(false);
  const dirty = draft !== (state?.contentMd ?? "");

  function generate() {
    if (state?.userEdited && !window.confirm("Bu bölümde düzenlemeleriniz var. Yeniden üretirseniz kaybolacak. Devam edilsin mi?")) return;
    setError(null);
    startTransition(async () => {
      const res = await generateSectionAction(applicationId, meta.code);
      if (res.error) return setError(res.error);
      setDraft(res.section!.contentMd);
      onChange(res.section!);
    });
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const res = await saveSectionEdit(applicationId, meta.code, draft);
      if (res.error) return setError(res.error);
      onChange(res.section!);
    });
  }

  return (
    <section className="rounded-lg border border-gray-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{meta.title}</h3>
        <div className="flex gap-2">
        {!state && !manual && (
          <button
            type="button"
            onClick={() => setManual(true)}
            disabled={pending}
            className="rounded-md border border-blue-700 px-4 py-1.5 text-sm font-medium text-blue-700 disabled:opacity-60"
          >
            Elle yaz
          </button>
        )}
        <button
          type="button"
          onClick={generate}
          disabled={pending}
          className="rounded-md bg-blue-700 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "Çalışıyor…" : state ? "Yeniden üret" : "Üret"}
        </button>
        </div>
      </div>
      {(state || manual) && (
        <div className="mt-3 flex flex-col gap-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.min(24, Math.max(6, draft.split("\n").length + 1))}
            className="rounded-md border border-gray-300 px-3 py-2 font-mono text-sm"
            aria-label={`${meta.title} metni`}
          />
          {state?.checks && <Checks checks={state.checks} wordRange={meta.wordRange} />}
          {dirty && (
            <div>
              <button type="button" onClick={save} disabled={pending} className="rounded-md border border-blue-700 px-4 py-1.5 text-sm text-blue-700">
                Düzenlemeyi kaydet
              </button>
            </div>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

export function DraftEditor({
  applicationId,
  sections,
  initial,
}: {
  applicationId: string;
  sections: SectionMeta[];
  initial: Record<string, SectionState>;
}) {
  const [states, setStates] = useState(initial);
  return (
    <div className="flex flex-col gap-4">
      {sections.map((meta) => (
        <SectionCard
          key={meta.code}
          applicationId={applicationId}
          meta={meta}
          state={states[meta.code]}
          onChange={(s) => setStates((x) => ({ ...x, [meta.code]: s }))}
        />
      ))}
    </div>
  );
}
