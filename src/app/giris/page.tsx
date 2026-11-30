import Link from "next/link";
import { signInWithEmail, signInWithPassword, signUpWithPassword } from "./actions";

type Mod = "giris" | "kayit" | "baglanti";

const input = "rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const primary = "rounded-lg bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800";

function Kvkk() {
  return (
    <label className="flex items-start gap-2 text-sm text-gray-700">
      <input name="kvkk" type="checkbox" required className="mt-1" />
      <span>
        Kişisel verilerimin başvuru taslağı hazırlamak amacıyla işlenmesine ilişkin aydınlatma metnini okudum ve kabul
        ediyorum.
      </span>
    </label>
  );
}

export default async function GirisPage({
  searchParams,
}: {
  searchParams: Promise<{ gonderildi?: string; hata?: string; next?: string; mod?: string; email?: string }>;
}) {
  const sp = await searchParams;
  const mod: Mod = sp.mod === "kayit" || sp.mod === "baglanti" ? sp.mod : "giris";
  const next = sp.next ?? "/panel";
  const href = (m: Mod) => `/giris?${new URLSearchParams({ mod: m, next }).toString()}`;

  const tab = (m: Mod, label: string) => (
    <Link
      href={href(m)}
      className={`flex-1 rounded-md px-3 py-2 text-center text-sm font-medium ${
        mod === m ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="text-lg font-semibold text-blue-800">
            Hibe Başvuru Asistanı
          </Link>
          <p className="mt-1 text-sm text-gray-600">KOSGEB ve TÜBİTAK başvuru taslağı hazırlama</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {sp.gonderildi ? (
            <div className="flex flex-col gap-4">
              <h1 className="text-xl font-semibold">E-postanızı kontrol edin</h1>
              <p className="text-gray-700">Giriş bağlantısı e-posta adresinize gönderildi.</p>
              <Link href={href("giris")} className="text-sm text-blue-700 hover:underline">
                ← Şifreyle girişe dön
              </Link>
            </div>
          ) : (
            <>
              {mod !== "baglanti" && (
                <div className="mb-6 flex gap-1 rounded-lg bg-gray-100 p-1">
                  {tab("giris", "Giriş yap")}
                  {tab("kayit", "Hesap oluştur")}
                </div>
              )}

              {mod === "giris" && (
                <form action={signInWithPassword} className="flex flex-col gap-4">
                  <input type="hidden" name="next" value={next} />
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">E-posta</span>
                    <input name="email" type="email" required autoComplete="email" defaultValue={sp.email} className={input} />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Şifre</span>
                    <input name="password" type="password" required autoComplete="current-password" className={input} />
                  </label>
                  {sp.hata && <p className="text-sm text-red-700">{sp.hata}</p>}
                  <button type="submit" className={primary}>
                    Giriş yap
                  </button>
                </form>
              )}

              {mod === "kayit" && (
                <form action={signUpWithPassword} className="flex flex-col gap-4">
                  <input type="hidden" name="next" value={next} />
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">E-posta</span>
                    <input name="email" type="email" required autoComplete="email" defaultValue={sp.email} className={input} />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Şifre</span>
                    <input name="password" type="password" required minLength={8} autoComplete="new-password" className={input} />
                    <span className="text-xs text-gray-500">En az 8 karakter.</span>
                  </label>
                  <Kvkk />
                  {sp.hata && <p className="text-sm text-red-700">{sp.hata}</p>}
                  <button type="submit" className={primary}>
                    Hesap oluştur
                  </button>
                </form>
              )}

              {mod === "baglanti" && (
                <form action={signInWithEmail} className="flex flex-col gap-4">
                  <h1 className="text-xl font-semibold">Şifresiz giriş</h1>
                  <p className="text-sm text-gray-600">E-postanıza tek kullanımlık bir giriş bağlantısı gönderelim.</p>
                  <input type="hidden" name="next" value={next} />
                  <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">E-posta</span>
                    <input name="email" type="email" required autoComplete="email" defaultValue={sp.email} className={input} />
                  </label>
                  <Kvkk />
                  {sp.hata && <p className="text-sm text-red-700">{sp.hata}</p>}
                  <button type="submit" className={primary}>
                    Giriş bağlantısı gönder
                  </button>
                  <Link href={href("giris")} className="text-center text-sm text-blue-700 hover:underline">
                    ← Şifreyle giriş
                  </Link>
                </form>
              )}
            </>
          )}
        </div>

        {mod === "giris" && !sp.gonderildi && (
          <p className="mt-4 text-center text-sm text-gray-600">
            Şifreniz yok mu?{" "}
            <Link href={href("baglanti")} className="text-blue-700 hover:underline">
              E-postayla bağlantı alın
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
