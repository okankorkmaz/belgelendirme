import type { EligibilityResult } from "@/lib/rules/eligibility";

const STATUS_STYLE = {
  GECTI: { label: "Geçti", className: "bg-green-100 text-green-900" },
  GECMEDI: { label: "Geçmedi", className: "bg-red-100 text-red-900" },
  BELIRSIZ: { label: "Belirsiz", className: "bg-amber-100 text-amber-900" },
} as const;

const OVERALL = {
  UYGUN: { text: "Ön kontrole göre programa uygun görünüyorsunuz.", className: "border-green-300 bg-green-50" },
  UYGUN_DEGIL: { text: "Ön kontrole göre en az bir koşul sağlanmıyor.", className: "border-red-300 bg-red-50" },
  EKSIK_BILGI: { text: "Bazı bilgiler eksik; tamamlayınca sonuç netleşecek.", className: "border-amber-300 bg-amber-50" },
} as const;

export function EligibilityResultView({ result, agency }: { result: EligibilityResult; agency: string }) {
  const overall = OVERALL[result.overall];
  return (
    <section className={`rounded-lg border p-4 ${overall.className}`}>
      <p className="font-medium">{overall.text}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {result.checks.map((c) => {
          const s = STATUS_STYLE[c.status];
          return (
            <li key={c.code} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
              <span className={`w-fit rounded px-2 py-0.5 text-xs font-semibold ${s.className}`}>{s.label}</span>
              <span>
                <span className="font-medium">{c.title}:</span> {c.reason}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-gray-600">
        Bu bir ön kontroldür; kesin uygunluk kararını {agency} verir.
      </p>
    </section>
  );
}
