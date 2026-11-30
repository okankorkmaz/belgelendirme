import Link from "next/link";
import { sendLoginLink, signInWithPassword, signUpWithPassword } from "./actions";

const input = "rounded-md border border-gray-300 px-3 py-2 focus:border-blue-700 focus:outline-none";
const button = "rounded-md bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800";

export default async function GirisPage({
  searchParams,
}: {
  searchParams: Promise<{ gonderildi?: string; hata?: string; next?: string; kayit?: string; unuttum?: string }>;
}) {
  const { gonderildi, hata, next, kayit, unuttum } = await searchParams;
  const mode = unuttum ? "unuttum" : kayit ? "kayit" : "giris";
  const nextField = <input type="hidden" name="next" value={next ?? "/panel"} />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold tracking-wide text-blue-700">Hibe Başvuru Asistanı</p>
        <h1 className="mt-1 text-2xl font-semibold">
          {mode === "kayit" ? "Hesap oluştur" : mode === "unuttum" ? "Şifre belirle" : "Giriş yap"}
        </h1>

        {gonderildi ? (
          <p className="mt-6 rounded-md bg-green-50 p-4 text-green-900">
            Şifre belirleme bağlantısı e-posta adresinize gönderildi. Bağlantıyı açınca yeni şifrenizi
            belirleyeceksiniz.
          </p>
        ) : (
          <>
            {hata && (
              <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
                {hata}
              </p>
            )}

            {mode === "giris" && (
              <form action={signInWithPassword} className="mt-6 flex flex-col gap-4">
                {nextField}
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">E-posta</span>
                  <input name="email" type="email" required autoComplete="email" className={input} />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Şifre</span>
                  <input name="password" type="password" required autoComplete="current-password" className={input} />
                </label>
                <button type="submit" className={button}>
                  Giriş yap
                </button>
                <div className="flex justify-between text-sm">
                  <Link href="/giris?kayit=1" className="text-blue-700">
                    Hesap oluştur
                  </Link>
                  <Link href="/giris?unuttum=1" className="text-gray-600">
                    Şifremi unuttum
                  </Link>
                </div>
              </form>
            )}

            {mode === "kayit" && (
              <form action={signUpWithPassword} className="mt-6 flex flex-col gap-4">
                {nextField}
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">E-posta</span>
                  <input name="email" type="email" required autoComplete="email" className={input} />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Şifre (en az 8 karakter)</span>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className={input}
                  />
                </label>
                <label className="flex items-start gap-2 text-sm">
                  <input name="kvkk" type="checkbox" required className="mt-1" />
                  <span>
                    Kişisel verilerimin başvuru taslağı hazırlamak amacıyla işlenmesine ilişkin aydınlatma metnini
                    okudum ve kabul ediyorum.
                  </span>
                </label>
                <button type="submit" className={button}>
                  Hesap oluştur
                </button>
                <Link href="/giris" className="text-sm text-blue-700">
                  Zaten hesabım var
                </Link>
              </form>
            )}

            {mode === "unuttum" && (
              <form action={sendLoginLink} className="mt-6 flex flex-col gap-4">
                <p className="text-sm text-gray-700">
                  E-posta adresinize bir bağlantı gönderelim; açınca yeni şifrenizi belirlersiniz. Bunu yalnızca bir kez
                  yapmanız yeterli.
                </p>
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">E-posta</span>
                  <input name="email" type="email" required autoComplete="email" className={input} />
                </label>
                <button type="submit" className={button}>
                  Bağlantı gönder
                </button>
                <Link href="/giris" className="text-sm text-blue-700">
                  Girişe dön
                </Link>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
