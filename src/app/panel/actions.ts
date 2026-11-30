"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getActiveProgramVersion, loadApplication, requireUser } from "@/lib/applications";
import { companyProfileSchema, eligibilityFormSchema, formDataToObject, parseDeclarations } from "@/lib/forms";
import { isProgramCode } from "@/lib/programs";
import { checkEligibility } from "@/lib/rules/eligibility";

export interface FormState {
  error?: string;
  saved?: boolean;
}

/** Adım 0: şirketi ve başvuruyu oluşturur, uygunluğu hesaplar. */
export async function createApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = eligibilityFormSchema.safeParse(formDataToObject(formData, ["entrepreneurFlags"]));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;

  if (!v.programCode || !isProgramCode(v.programCode)) return { error: "Program seçilmedi." };

  const { supabase, user } = await requireUser();
  const program = await getActiveProgramVersion(v.programCode);
  const declarations = parseDeclarations(formData, program.rules.eligibility.declarations);
  const eligibility = checkEligibility(
    {
      naceCodes: v.naceCodes,
      foundedOn: v.foundedOn,
      founderSharePct: v.founderSharePct,
      hasTechnogirisimBadge: v.hasTechnogirisimBadge,
      entrepreneurFlags: v.entrepreneurFlags,
      employeeCount: v.employeeCount,
      legalForm: v.legalForm,
      declarations,
    },
    program.rules,
  );

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .insert({
      owner_id: user.id,
      trade_name: v.tradeName,
      nace_codes: v.naceCodes,
      founded_on: v.foundedOn,
      founder_share_pct: v.founderSharePct,
      has_technogirisim_badge: v.hasTechnogirisimBadge,
      entrepreneur_flags: v.entrepreneurFlags,
      employee_count: v.employeeCount,
      legal_form: v.legalForm,
    })
    .select("id")
    .single();
  if (companyError || !company) return { error: "Şirket kaydedilemedi, tekrar deneyin." };

  const { data: app, error: appError } = await supabase
    .from("applications")
    .insert({ company_id: company.id, program_version_id: program.id, eligibility, declarations })
    .select("id")
    .single();
  if (appError || !app) return { error: "Başvuru oluşturulamadı, tekrar deneyin." };

  redirect(`/panel/basvuru/${app.id}`);
}

/** Adım 1: şirket profilini günceller ve uygunluğu yeniden hesaplar. */
export async function updateCompanyProfile(
  applicationId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = companyProfileSchema.safeParse(formDataToObject(formData, ["entrepreneurFlags"]));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;

  const ctx = await loadApplication(applicationId);
  const { supabase } = await requireUser();

  const { error } = await supabase
    .from("companies")
    .update({
      trade_name: v.tradeName,
      tax_no: v.taxNo,
      employee_count: v.employeeCount,
      nace_codes: v.naceCodes,
      founded_on: v.foundedOn,
      founder_share_pct: v.founderSharePct,
      has_technogirisim_badge: v.hasTechnogirisimBadge,
      entrepreneur_flags: v.entrepreneurFlags,
      legal_form: v.legalForm,
    })
    .eq("id", ctx.company.id);
  if (error) return { error: "Profil kaydedilemedi, tekrar deneyin." };

  const declarations = parseDeclarations(formData, ctx.rules.eligibility.declarations);
  const eligibility = checkEligibility(
    {
      naceCodes: v.naceCodes,
      foundedOn: v.foundedOn,
      founderSharePct: v.founderSharePct,
      hasTechnogirisimBadge: v.hasTechnogirisimBadge,
      entrepreneurFlags: v.entrepreneurFlags,
      employeeCount: v.employeeCount,
      legalForm: v.legalForm,
      declarations,
    },
    ctx.rules,
  );
  await supabase.from("applications").update({ eligibility, declarations }).eq("id", applicationId);

  revalidatePath(`/panel/basvuru/${applicationId}`, "layout");
  return { saved: true };
}
