import type { SurveyQuestion } from "@/lib/survey";
import { KOSGEB_GDP_ISGELISTIRME } from "./kosgeb";
import { TUBITAK_1507 } from "./tubitak-1507";
import type { ProgramDefinition } from "./types";

export type { ProgramDefinition } from "./types";

/** Program seçim ekranındaki sırayla. */
export const PROGRAMS: ProgramDefinition[] = [KOSGEB_GDP_ISGELISTIRME, TUBITAK_1507];

export const DEFAULT_PROGRAM = KOSGEB_GDP_ISGELISTIRME;

export function getProgram(code: string): ProgramDefinition {
  const p = PROGRAMS.find((x) => x.code === code);
  if (!p) throw new Error(`Tanımsız program: ${code}`);
  return p;
}

export function isProgramCode(code: string): boolean {
  return PROGRAMS.some((p) => p.code === code);
}

const ALL_QUESTIONS = new Map<string, SurveyQuestion>(PROGRAMS.flatMap((p) => p.survey.map((q) => [q.code, q] as const)));

/** Soru kodları programlar arasında benzersizdir (KOSGEB F1.., TÜBİTAK 1507 T1..). */
export function findSurveyQuestion(code: string): SurveyQuestion | undefined {
  return ALL_QUESTIONS.get(code);
}

/** Bir programın tüm AI bölümleri (doküman bölümleri ve varsa video). */
export function allSections(p: ProgramDefinition) {
  return p.videoSection ? [...p.sections, p.videoSection] : p.sections;
}
