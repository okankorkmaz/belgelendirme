"use client";

import { useMemo, useState, useTransition } from "react";
import { parseTryAmount } from "@/lib/forms";
import { categoryLimit, validateBudget } from "@/lib/rules/budget";
import type { EntrepreneurFlag, ProgramRules } from "@/lib/rules/types";
import { saveBudget } from "../actions";

export interface EditorItem {
  id: string;
  category: string;
  description: string;
  amountText: string;
}

const tl = (n: number) => `${n.toLocaleString("tr-TR")} TL`;
const input = "rounded-md border border-gray-300 px-3 py-2";

export function BudgetEditor({
  applicationId,
  rules,
  flags,
  initialItems,
  projectMonths,
}: {
  projectMonths: number;
  applicationId: string;
  rules: ProgramRules;
  flags: EntrepreneurFlag[];
  initialItems: EditorItem[];
}) {
  const [items, setItems] = useState<EditorItem[]>(initialItems);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const parsedItems = useMemo(
    () => items.map((i) => ({ id: i.id, category: i.category, description: i.description, amountTry: parseTryAmount(i.amountText) })),
    [items],
  );
  const result = useMemo(() => validateBudget(parsedItems, rules, flags), [parsedItems, rules, flags]);
  const limit = categoryLimit(rules, flags);

  function update(id: string, patch: Partial<EditorItem>) {
    setSaveMsg(null);
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  function add() {
    setSaveMsg(null);
    setItems((xs) => [
      ...xs,
      { id: crypto.randomUUID(), category: rules.budget.supportedCategories[0].code, description: "", amountText: "" },
    ]);
  }

  function remove(id: string) {
    setSaveMsg(null);
    setItems((xs) => xs.filter((x) => x.id !== id));
  }

  function save() {
    startTransition(async () => {
      const res = await saveBudget(applicationId, parsedItems);
      setSaveMsg(res.error ?? "Bütçe kaydedildi.");
    });
  }

  const issuesFor = (id: string) => result.issues.filter((iss) => iss.itemIds.includes(id) && iss.code !== "LIMIT_ASIMI");

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-gray-700">
        {limit !== null && (
          <>
            Gider kalemi başına üst limit: <strong>{tl(limit)}</strong>
            {limit > (rules.budget.maxPerCategoryTry ?? limit) && " (girişimci profilinize göre ek limit dahil)"}.{" "}
          </>
        )}
        {rules.budget.maxTotalTry !== undefined && (
          <>
            Proje bütçesi üst limiti: <strong>{tl(rules.budget.maxTotalTry)}</strong>.{" "}
          </>
        )}
        {rules.budget.supportRatePct !== undefined && <>Destek oranı: %{rules.budget.supportRatePct}.</>}
      </p>

      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-gray-200 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Gider türü</span>
                <select
                  value={item.category}
                  onChange={(e) => update(item.id, { category: e.target.value })}
                  className={input}
                >
                  {rules.budget.supportedCategories.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {rules.budget.supportedCategories.find((c) => c.code === item.category)?.hint && (
                  <span className="text-xs text-gray-600">
                    {rules.budget.supportedCategories.find((c) => c.code === item.category)?.hint}
                  </span>
                )}
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Açıklama</span>
                <input
                  value={item.description}
                  onChange={(e) => update(item.id, { description: e.target.value })}
                  placeholder={`Örn. 1 yazılım geliştirici, ${projectMonths} ay`}
                  className={input}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Tutar (TL)</span>
                <input
                  value={item.amountText}
                  onChange={(e) => update(item.id, { amountText: e.target.value })}
                  inputMode="decimal"
                  placeholder="1.250.000"
                  className={input}
                />
              </label>
              <button type="button" onClick={() => remove(item.id)} className="text-sm text-red-700 sm:pb-2.5">
                Sil
              </button>
            </div>
            {issuesFor(item.id).map((iss) => (
              <p
                key={iss.code}
                className={`mt-2 text-sm ${iss.severity === "blocker" ? "text-red-700" : "text-amber-800"}`}
              >
                {iss.message}
              </p>
            ))}
          </li>
        ))}
      </ul>

      <div>
        <button type="button" onClick={add} className="rounded-md border border-blue-700 px-4 py-2 text-blue-700">
          + Kalem ekle
        </button>
      </div>

      {result.categories.length > 0 && (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Gider türü</th>
              <th className="py-2 text-right">Toplam</th>
              <th className="py-2 text-right">Limit</th>
            </tr>
          </thead>
          <tbody>
            {result.categories.map((c) => (
              <tr key={c.category} className={`border-b ${c.limitTry !== null && c.totalTry > c.limitTry ? "text-red-700" : ""}`}>
                <td className="py-2">{c.label}</td>
                <td className="py-2 text-right">{tl(c.totalTry)}</td>
                <td className="py-2 text-right">{c.limitTry === null ? "–" : tl(c.limitTry)}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="py-2">Toplam</td>
              <td className="py-2 text-right">{tl(result.totalTry)}</td>
              <td className="py-2 text-right">
                {rules.budget.maxTotalTry === undefined ? "" : tl(rules.budget.maxTotalTry)}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {result.issues
        .filter((i) => i.code === "LIMIT_ASIMI")
        .map((i) => (
          <p key={i.itemIds.join()} role="alert" className="text-sm text-red-700">
            {i.message}
          </p>
        ))}

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="rounded-md bg-blue-700 px-5 py-2.5 font-medium text-white disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : "Bütçeyi kaydet"}
        </button>
        {saveMsg && <span className="text-sm" aria-live="polite">{saveMsg}</span>}
        {!result.ok && <span className="text-sm text-red-700">Kırmızı uyarılar düzeltilmeden başvuru hazır sayılmaz.</span>}
      </div>
    </div>
  );
}
