"use client";

import { useOptimistic, useTransition } from "react";
import type { DocumentDef } from "@/lib/compliance";
import { setDocumentReady } from "./actions";

export function DocumentChecklist({
  applicationId,
  documents,
  done,
}: {
  applicationId: string;
  documents: DocumentDef[];
  done: Record<string, boolean>;
}) {
  const [state, setOptimistic] = useOptimistic(done, (s, p: { code: string; ready: boolean }) => ({ ...s, [p.code]: p.ready }));
  const [, startTransition] = useTransition();

  return (
    <ul className="flex flex-col gap-2">
      {documents.map((d) => (
        <li key={d.code}>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1"
              checked={!!state[d.code]}
              onChange={(e) => {
                const ready = e.target.checked;
                startTransition(async () => {
                  setOptimistic({ code: d.code, ready });
                  await setDocumentReady(applicationId, d.code, ready);
                });
              }}
            />
            <span>
              {d.title}
              {d.optional && <span className="text-sm text-gray-500"> (isteğe bağlı)</span>}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
