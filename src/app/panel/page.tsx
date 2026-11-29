import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function PanelPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/giris");

  const { data: companies } = await supabase.from("companies").select("id, trade_name").order("created_at");

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Başvurularım</h1>
      <p className="mt-2 text-gray-600">{user.email}</p>
      {companies && companies.length > 0 ? (
        <ul className="mt-6 list-disc pl-6">
          {companies.map((c) => (
            <li key={c.id}>{c.trade_name}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-md bg-gray-50 p-4">
          Henüz başvurunuz yok. Uygunluk kontrolü ve başvuru sihirbazı sonraki sürümde burada olacak.
        </p>
      )}
    </main>
  );
}
