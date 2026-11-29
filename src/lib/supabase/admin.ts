import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Servis rolü istemcisi: RLS'i atlar. Yalnızca kullanıcıya ait olmayan kayıtlar (ai_runs) için kullanın.
 * Anahtar yoksa null döner; çağıran taraf kaydı atlar.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
