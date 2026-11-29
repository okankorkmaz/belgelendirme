import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/panel";
  const next = nextParam.startsWith("/") ? nextParam : "/panel";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      if (searchParams.get("kvkk") === "1") {
        await supabase
          .from("profiles")
          .update({ kvkk_consent_at: new Date().toISOString() })
          .eq("id", data.user.id)
          .is("kvkk_consent_at", null);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/giris?hata=${encodeURIComponent("Giriş bağlantısı geçersiz.")}`);
}
