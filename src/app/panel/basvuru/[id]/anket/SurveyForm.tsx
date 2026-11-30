"use client";

import { useEffect, useRef, useState } from "react";
import { surveyProgress, type SurveyQuestion } from "@/lib/survey";
import { saveAnswer } from "../actions";

type SaveState = "idle" | "saving" | "saved" | "error";
const DEBOUNCE_MS = 800;

export function SurveyForm({
  applicationId,
  initialAnswers,
  questions,
}: {
  applicationId: string;
  initialAnswers: Record<string, string>;
  questions: SurveyQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [status, setStatus] = useState<Record<string, SaveState>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    const pending = timers.current;
    return () => Object.values(pending).forEach(clearTimeout);
  }, []);

  function onChange(code: string, value: string) {
    setAnswers((a) => ({ ...a, [code]: value }));
    setStatus((s) => ({ ...s, [code]: "idle" }));
    clearTimeout(timers.current[code]);
    timers.current[code] = setTimeout(async () => {
      setStatus((s) => ({ ...s, [code]: "saving" }));
      const res = await saveAnswer(applicationId, code, value);
      setStatus((s) => ({ ...s, [code]: res.error ? "error" : "saved" }));
    }, DEBOUNCE_MS);
  }

  const { answered, total } = surveyProgress(answers, questions);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex justify-between text-sm">
          <span>
            {answered} / {total} soru cevaplandı
          </span>
        </div>
        <div className="mt-1 h-2 rounded bg-gray-200" role="progressbar" aria-valuenow={answered} aria-valuemax={total}>
          <div className="h-2 rounded bg-blue-700" style={{ width: `${(answered / total) * 100}%` }} />
        </div>
      </div>

      {questions.map((q) => {
        const value = answers[q.code] ?? "";
        const len = value.trim().length;
        const st = status[q.code] ?? "idle";
        return (
          <div key={q.code} className="flex flex-col gap-1">
            <label htmlFor={q.code} className="font-medium">
              <span className="text-gray-500">{q.code}.</span> {q.text}
            </label>
            {q.hint && <p className="text-sm text-gray-600">{q.hint}</p>}
            <textarea
              id={q.code}
              rows={4}
              value={value}
              onChange={(e) => onChange(q.code, e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2"
            />
            <div className="flex justify-between text-xs">
              <span className="text-amber-800">
                {len > 0 && len < q.minLength ? "Kısa görünüyor; jüri somut ayrıntı arar." : ""}
              </span>
              <span className={st === "error" ? "text-red-700" : "text-gray-500"} aria-live="polite">
                {st === "saving" ? "Kaydediliyor…" : st === "saved" ? "Kaydedildi" : st === "error" ? "Kaydedilemedi" : ""}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
