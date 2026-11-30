import Link from "next/link";
import { requireUser } from "@/lib/applications";
import { setPassword } from "./actions";

const input = "rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

export default async function SifrePage({ searchParams }: { searchParams: Promise<{ hata?: string; tamam?: string }> }) {
  const { user } = await requireUser();
  const { hata, tamam } = await searchParams;

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/panel" className="text-sm text-blue-700 hover:underline">
        ← Başvurularım
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Şifre belirle</h1>
      <p className="mt-1 text-sm text-gray-600">
        {user.email} hesabı için şifre belirleyin; sonraki girişlerde e-posta bağlantısına gerek kalmaz.
      </p>
      {tamam ? (
        <p className="mt-6 rounded-lg bg-green-50 p-4 text-green-900">Şifreniz kaydedildi. Artık e-posta ve şifrenizle giriş yapabilirsiniz.</p>
      ) : (
        <form action={setPassword} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Yeni şifre</span>
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className={input} />
            <span className="text-xs text-gray-500">En az 8 karakter.</span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Yeni şifre (tekrar)</span>
            <input name="password2" type="password" required minLength={8} autoComplete="new-password" className={input} />
          </label>
          {hata && <p className="text-sm text-red-700">{hata}</p>}
          <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800">
            Şifreyi kaydet
          </button>
        </form>
      )}
    </main>
  );
}
