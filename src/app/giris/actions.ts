"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const nextPath = z
  .string()
  .default("/panel")
  .transform((v) => (v.startsWith("/") && !v.startsWith("//") ? v : "/panel"));
const email = z.string().trim().email("Geçerli bir e-posta adresi girin.");
const kvkk = z.literal("on", { errorMap: () => ({ message: "Aydınlatma metnini onaylamanız gerekiyor." }) });

const fail = (mod: string, message: string, next: string, emailValue?: string): never => {
  const q = new URLSearchParams({ mod, hata: message, next });
  if (emailValue) q.set("email", emailValue);
  redirect(`/giris?${q.toString()}`);
};

const loginSchema = z.object({ email, password: z.string().min(1, "Şifrenizi girin."), next: nextPath });

export async function signInWithPassword(formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const next = typeof formData.get("next") === "string" ? String(formData.get("next")) : "/panel";
  if (!parsed.success) return fail("giris", parsed.error.issues[0].message, next, String(formData.get("email") ?? ""));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) {
    const msg = /invalid login credentials/i.test(error.message)
      ? "E-posta veya şifre hatalı. Şifreniz yoksa aşağıdan e-postayla bağlantı alıp panelden şifre belirleyebilirsiniz."
      : "Giriş yapılamadı, tekrar deneyin.";
    return fail("giris", msg, parsed.data.next, parsed.data.email);
  }
  redirect(parsed.data.next);
}

const signUpSchema = z.object({
  email,
  password: z.string().min(8, "Şifre en az 8 karakter olmalı."),
  kvkk,
  next: nextPath,
});

export async function signUpWithPassword(formData: FormData) {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  const next = typeof formData.get("next") === "string" ? String(formData.get("next")) : "/panel";
  if (!parsed.success) return fail("kayit", parsed.error.issues[0].message, next, String(formData.get("email") ?? ""));

  const origin = (await headers()).get("origin") ?? "http://127.0.0.1:3000";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(parsed.data.next)}&kvkk=1` },
  });
  if (error) {
    const msg = /already registered|already exists/i.test(error.message)
      ? "Bu e-posta ile bir hesap zaten var. Giriş yapın."
      : /password/i.test(error.message)
        ? "Şifre yeterince güçlü değil; daha uzun bir şifre deneyin."
        : "Hesap oluşturulamadı, tekrar deneyin.";
    return fail("kayit", msg, parsed.data.next, parsed.data.email);
  }

  // E-posta doğrulaması kapalıysa (yerel pilot) oturum hemen açılır; doğrulama açıksa bağlantı e-postayla gider.
  if (!data.session || !data.user) redirect("/giris?gonderildi=1");
  await supabase
    .from("profiles")
    .update({ kvkk_consent_at: new Date().toISOString() })
    .eq("id", data.user.id)
    .is("kvkk_consent_at", null);
  redirect(parsed.data.next);
}

const linkSchema = z.object({ email, kvkk, next: nextPath });

/** Şifresiz giriş: e-postaya tek kullanımlık bağlantı gönderir. */
export async function signInWithEmail(formData: FormData) {
  const parsed = linkSchema.safeParse(Object.fromEntries(formData));
  const next = typeof formData.get("next") === "string" ? String(formData.get("next")) : "/panel";
  if (!parsed.success) return fail("baglanti", parsed.error.issues[0].message, next, String(formData.get("email") ?? ""));

  const origin = (await headers()).get("origin") ?? "http://127.0.0.1:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(parsed.data.next)}&kvkk=1`,
    },
  });

  if (error) return fail("baglanti", "Bağlantı gönderilemedi, tekrar deneyin.", parsed.data.next, parsed.data.email);
  redirect("/giris?gonderildi=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/giris");
}
