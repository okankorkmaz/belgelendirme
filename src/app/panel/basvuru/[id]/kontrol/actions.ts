"use server";

import { revalidatePath } from "next/cache";
import { loadApplication, requireUser } from "@/lib/applications";

export async function setDocumentReady(applicationId: string, code: string, ready: boolean): Promise<{ error?: string }> {
  const ctx = await loadApplication(applicationId);
  if (!ctx.checklist.documents.some((d) => d.code === code)) return { error: "Bilinmeyen belge." };

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("applications")
    .update({ documents: { ...ctx.application.documents, [code]: ready } })
    .eq("id", applicationId);
  if (error) return { error: "Kaydedilemedi." };

  revalidatePath(`/panel/basvuru/${applicationId}/kontrol`);
  return {};
}
