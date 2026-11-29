"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const STEPS = [
  { slug: "", label: "0. Uygunluk" },
  { slug: "profil", label: "1. Şirket profili" },
  { slug: "anket", label: "2. Proje anketi" },
  { slug: "butce", label: "3. Bütçe" },
  { slug: "taslak", label: "4. AI taslak" },
  { slug: "kontrol", label: "5. Kontrol" },
  { slug: "cikti", label: "6. Çıktı paketi" },
];

export function StepNav({ applicationId }: { applicationId: string }) {
  const pathname = usePathname();
  const base = `/panel/basvuru/${applicationId}`;
  return (
    <nav aria-label="Başvuru adımları" className="overflow-x-auto print:hidden">
      <ol className="flex min-w-max gap-2">
        {STEPS.map((s) => {
          const href = s.slug ? `${base}/${s.slug}` : base;
          const active = pathname === href;
          return (
            <li key={s.slug}>
              <Link
                href={href}
                aria-current={active ? "step" : undefined}
                className={`block rounded-full px-4 py-1.5 text-sm ${
                  active ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {s.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
