import Link from "next/link";
import { SubmitForm } from "@/components/SubmitForm";
import { requireUser } from "@/lib/applications";
import { setPassword } from "./actions";

export default async function SifrePage() {
  const { user } = await requireUser();
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <Link href="/panel" className="text-sm text-blue-700">
        ← Başvurularım
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Şifre belirle</h1>
      <p className="mt-2 text-gray-700">
        {user.email} hesabı için bir şifre belirleyin. Bundan sonra e-posta ve şifrenizle doğrudan giriş yaparsınız.
      </p>
      <div className="mt-6">
        <SubmitForm action={setPassword} submitLabel="Şifreyi kaydet">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Yeni şifre (en az 8 karakter)</span>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
        </SubmitForm>
      </div>
    </main>
  );
}
