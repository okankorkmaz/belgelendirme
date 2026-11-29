"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/panel/actions";

/** Sunucu eylemine bağlı form: hata ve "kaydedildi" mesajını gösterir. */
export function SubmitForm({
  action,
  submitLabel,
  children,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="flex flex-col gap-6">
      {children}
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.saved && !pending && <p className="text-sm text-green-800">Kaydedildi.</p>}
      <div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-700 px-5 py-2.5 font-medium text-white disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
