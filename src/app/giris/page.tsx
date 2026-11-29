import { signInWithEmail } from "./actions";

export default async function GirisPage({
  searchParams,
}: {
  searchParams: Promise<{ gonderildi?: string; hata?: string; next?: string }>;
}) {
  const { gonderildi, hata, next } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4">
      <h1 className="text-2xl font-semibold">Giriş yap</h1>
      {gonderildi ? (
        <p className="rounded-md bg-green-50 p-4 text-green-900">
          Giriş bağlantısı e-posta adresinize gönderildi. Gelen kutunuzu kontrol edin.
        </p>
      ) : (
        <form action={signInWithEmail} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next ?? "/panel"} />
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">E-posta</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded-md border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input name="kvkk" type="checkbox" required className="mt-1" />
            <span>
              Kişisel verilerimin başvuru taslağı hazırlamak amacıyla işlenmesine ilişkin aydınlatma metnini
              okudum ve kabul ediyorum.
            </span>
          </label>
          {hata && <p className="text-sm text-red-700">{hata}</p>}
          <button type="submit" className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white">
            Giriş bağlantısı gönder
          </button>
        </form>
      )}
    </main>
  );
}
