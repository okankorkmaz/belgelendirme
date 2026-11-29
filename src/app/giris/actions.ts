"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin."),
  kvkk: z.literal("on", { errorMap: () => ({ message: "Aydınlatma metnini onaylamanız gerekiyor." }) }),
  next: z.string().startsWith("/").default("/panel"),
});

export async function signInWithEmail(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/giris?hata=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const origin = (await headers()).get("origin") ?? "http://127.0.0.1:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(parsed.data.next)}&kvkk=1`,
    },
  });

  if (error) redirect(`/giris?hata=${encodeURIComponent("Bağlantı gönderilemedi, tekrar deneyin.")}`);
  redirect("/giris?gonderildi=1");
}
