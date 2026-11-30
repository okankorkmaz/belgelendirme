"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const next = z
  .string()
  .default("/panel")
  .transform((v) => (v.startsWith("/") && !v.startsWith("//") ? v : "/panel"));

const signInSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin."),
  password: z.string().min(1, "Şifrenizi girin."),
  next,
});

const signUpSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi girin."),
  password: z.string().min(8, "Şifre en az 8 karakter olmalı."),
  kvkk: z.literal("on", { errorMap: () => ({ message: "Aydınlatma metnini onaylamanız gerekiyor." }) }),
  next,
});

const fail = (mode: "giris" | "kayit", message: string): never =>
  redirect(`/giris?${mode === "kayit" ? "kayit=1&" : ""}hata=${encodeURIComponent(message)}`);

/** E-posta ve şifreyle giriş. */
export async function signInWithPassword(formData: FormData) {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("giris", parsed.error.issues[0].message);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return fail("giris", "E-posta ya da şifre hatalı.");
  redirect(parsed.data.next);
}

/** Yeni hesap: e-posta onayı kapalıysa oturum hemen açılır. */
export async function signUpWithPassword(formData: FormData) {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("kayit", parsed.error.issues[0].message);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return fail("kayit", "Hesap oluşturulamadı, tekrar deneyin.");
  // Adres zaten kayıtlıysa Supabase oturum açmadan boş kimlikli bir kullanıcı döndürür.
  if (!data.session || !data.user || (data.user.identities?.length ?? 0) === 0) {
    return fail("kayit", "Bu e-posta ile bir hesap zaten var. Giriş yapın ya da \"Şifremi unuttum\" ile şifre belirleyin.");
  }

  await supabase
    .from("profiles")
    .update({ kvkk_consent_at: new Date().toISOString() })
    .eq("id", data.user.id)
    .is("kvkk_consent_at", null);
  redirect(parsed.data.next);
}

/** Şifresi olmayan ya da unutan kullanıcıya tek seferlik giriş bağlantısı; ardından şifre belirleme sayfası açılır. */
export async function sendLoginLink(formData: FormData) {
  const email = z.string().trim().email().safeParse(formData.get("email"));
  if (!email.success) redirect(`/giris?unuttum=1&hata=${encodeURIComponent("Geçerli bir e-posta adresi girin.")}`);

  const origin = (await headers()).get("origin") ?? "http://127.0.0.1:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data!,
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback?next=/panel/sifre` },
  });
  if (error) redirect(`/giris?unuttum=1&hata=${encodeURIComponent("Bağlantı gönderilemedi, adresi kontrol edin.")}`);
  redirect("/giris?gonderildi=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/giris");
}
