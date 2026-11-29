/** Sihirbaz adımları, akış sırasıyla. Pilot ölçümü terk noktasını bu sıraya göre bulur. */
export const STEPS = [
  { slug: "", label: "0. Uygunluk" },
  { slug: "profil", label: "1. Şirket profili" },
  { slug: "anket", label: "2. Proje anketi" },
  { slug: "butce", label: "3. Bütçe" },
  { slug: "taslak", label: "4. AI taslak" },
  { slug: "kontrol", label: "5. Kontrol" },
  { slug: "cikti", label: "6. Çıktı paketi" },
  { slug: "video", label: "7. Video (isteğe bağlı)" },
] as const;

export type StepSlug = (typeof STEPS)[number]["slug"];

export const STEP_SLUGS: readonly string[] = STEPS.map((s) => s.slug);

/** /panel/basvuru/<id>/<adım>/... yolundan adımı çıkarır; alt sayfalar (ör. cikti/yazdir) üst adıma sayılır. */
export function stepFromPath(pathname: string, applicationId: string): StepSlug | null {
  const base = `/panel/basvuru/${applicationId}`;
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return null;
  const seg = pathname.slice(base.length).split("/").filter(Boolean)[0] ?? "";
  return (STEP_SLUGS.includes(seg) ? seg : null) as StepSlug | null;
}
