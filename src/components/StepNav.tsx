"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackStepView } from "@/app/panel/basvuru/[id]/actions";
import { STEPS, stepFromPath } from "@/lib/steps";

export function StepNav({ applicationId, hideSlugs = [] }: { applicationId: string; hideSlugs?: string[] }) {
  const pathname = usePathname();
  const base = `/panel/basvuru/${applicationId}`;
  const current = stepFromPath(pathname, applicationId);

  // Pilot ölçümü: hangi adıma ne zaman gelindi (terk noktası ve tamamlama süresi için).
  useEffect(() => {
    if (current !== null) void trackStepView(applicationId, current).catch(() => undefined);
  }, [applicationId, current]);

  return (
    <nav aria-label="Başvuru adımları" className="overflow-x-auto print:hidden">
      <ol className="flex min-w-max gap-2">
        {STEPS.filter((s) => !hideSlugs.includes(s.slug)).map((s) => {
          const href = s.slug ? `${base}/${s.slug}` : base;
          const active = current === s.slug;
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
