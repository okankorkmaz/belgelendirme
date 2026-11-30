"use client";

import { useState } from "react";
import { checkVideoFile } from "@/lib/rules/video";
import type { CheckResult, ProgramRules } from "@/lib/rules/types";

/** Tarayıcının okuyabildiği biçimlerde süreyi meta veriden alır; okuyamazsa null döner. */
function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      resolve(d);
    };
    const timer = setTimeout(() => done(null), 8000);
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      clearTimeout(timer);
      done(Number.isFinite(video.duration) ? video.duration : null);
    };
    video.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
    video.src = url;
  });
}

const TONE: Record<CheckResult["status"], string> = {
  GECTI: "bg-green-100 text-green-900",
  GECMEDI: "bg-red-100 text-red-900",
  BELIRSIZ: "bg-amber-100 text-amber-900",
};
const LABEL: Record<CheckResult["status"], string> = { GECTI: "Uygun", GECMEDI: "Uygun değil", BELIRSIZ: "Kontrol edin" };

export function VideoFileCheck({ rules }: { rules: NonNullable<ProgramRules["video"]> }) {
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Video dosyası</span>
        <input
          type="file"
          accept={rules.allowedExtensions.map((e) => `.${e}`).join(",") + ",video/*"}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return setResults(null);
            setBusy(true);
            const durationSec = await readDuration(file);
            setResults(checkVideoFile({ name: file.name, sizeBytes: file.size, durationSec }, rules));
            setBusy(false);
          }}
        />
      </label>
      <div aria-live="polite">
        {busy && <p className="text-sm text-gray-600">Dosya okunuyor…</p>}
        {results && !busy && (
          <ul className="flex flex-col gap-2">
            {results.map((r) => (
              <li key={r.code} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-3">
                <span className={`w-fit shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${TONE[r.status]}`}>{LABEL[r.status]}</span>
                <span className="text-sm">
                  <strong>{r.title}:</strong> {r.reason}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
