import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { EligibilityResult } from "@/lib/rules/eligibility";
import type { EntrepreneurFlag, LegalForm, ProgramRules } from "@/lib/rules/types";
import type { ChecklistItem, DocumentDef } from "@/lib/compliance";
import { DEFAULT_PROGRAM, getProgram, type ProgramDefinition } from "@/lib/programs";

export interface CompanyRow {
  id: string;
  trade_name: string;
  tax_no: string | null;
  founded_on: string | null;
  nace_codes: string[];
  employee_count: number | null;
  founder_share_pct: number | null;
  entrepreneur_flags: EntrepreneurFlag[];
  has_technogirisim_badge: boolean;
  legal_form: LegalForm | null;
}

export interface ApplicationContext {
  application: {
    id: string;
    status: string;
    eligibility: EligibilityResult | null;
    updated_at: string;
    documents: Record<string, boolean>;
    declarations: Record<string, boolean>;
  };
  company: CompanyRow;
  rules: ProgramRules;
  checklist: { items: ChecklistItem[]; documents: DocumentDef[] };
  programVersion: string;
  program: ProgramDefinition;
}

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/giris");
  return { supabase, user };
}

/** Yayınlanmış en güncel program versiyonu. */
export async function getActiveProgramVersion(programCode: string = DEFAULT_PROGRAM.code) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("program_versions")
    .select("id, version, rules, programs!inner(code)")
    .eq("programs.code", programCode)
    .not("published_at", "is", null)
    .order("valid_from", { ascending: false })
    .limit(1)
    .single();
  if (error || !data) throw new Error("Yayınlanmış program versiyonu bulunamadı. `npm run db:update` ile yeni migration ve tohumu yükleyin.");
  return { id: data.id as string, version: data.version as string, rules: data.rules as ProgramRules };
}

/** Başvuruyu, şirketini ve kural setini yükler. RLS başkasının başvurusunu döndürmez → 404. */
export async function loadApplication(id: string): Promise<ApplicationContext> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("applications")
    .select(
      "id, status, eligibility, updated_at, documents, declarations, companies!inner(id, trade_name, tax_no, founded_on, nace_codes, employee_count, founder_share_pct, entrepreneur_flags, has_technogirisim_badge, legal_form), program_versions!inner(version, rules, checklist, programs!inner(code))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error || !data) notFound();

  const company = data.companies as unknown as CompanyRow;
  const pv = data.program_versions as unknown as {
    version: string;
    rules: ProgramRules;
    checklist: { items?: ChecklistItem[]; documents?: DocumentDef[] } | null;
    programs: { code: string };
  };
  return {
    application: {
      id: data.id,
      status: data.status,
      eligibility: data.eligibility as EligibilityResult | null,
      updated_at: data.updated_at,
      documents: (data.documents ?? {}) as Record<string, boolean>,
      declarations: (data.declarations ?? {}) as Record<string, boolean>,
    },
    company: { ...company, founder_share_pct: company.founder_share_pct === null ? null : Number(company.founder_share_pct) },
    rules: pv.rules,
    checklist: { items: pv.checklist?.items ?? [], documents: pv.checklist?.documents ?? [] },
    programVersion: pv.version,
    program: getProgram(pv.programs.code),
  };
}
