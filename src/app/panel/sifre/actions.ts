"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/applications";

const schema = z
  .object({ password: z.string().min(8, "Şifre en az 8 karakter olmalı."), password2: z.string() })
  .refine((v) => v.password === v.password2, { message: "Şifreler aynı değil." });

export async function setPassword(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/panel/sifre?hata=${encodeURIComponent(parsed.error.issues[0].message)}`);

  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    const msg = /different from the old/i.test(error.message)
      ? "Yeni şifre eskisinden farklı olmalı."
      : "Şifre kaydedilemedi, tekrar deneyin.";
    redirect(`/panel/sifre?hata=${encodeURIComponent(msg)}`);
  }
  redirect("/panel/sifre?tamam=1");
}
