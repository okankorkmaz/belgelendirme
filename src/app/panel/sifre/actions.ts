"use server";

import { requireUser } from "@/lib/applications";
import type { FormState } from "../actions";

export async function setPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "Şifre en az 8 karakter olmalı." };
  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Şifre kaydedilemedi, tekrar deneyin." };
  return { saved: true };
}
