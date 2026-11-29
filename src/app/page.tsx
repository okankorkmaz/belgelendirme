import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-4">
      <h1 className="text-3xl font-semibold leading-tight">
        KOSGEB başvurunuzu danışman maliyetinin küçük bir kısmına, 2 saatten kısa sürede hazırlayın
      </h1>
      <p className="text-lg text-gray-700">
        Girişimci Destek Programı İş Geliştirme Desteği için uygunluğunuzu kontrol edin, proje bilgilerinizi
        adım adım girin; yapay zekâ kurul ve jüri kriterlerine uygun taslağı hazırlasın.
      </p>
      <div>
        <Link href="/giris" className="inline-block rounded-md bg-blue-700 px-5 py-3 font-medium text-white">
          Başla
        </Link>
      </div>
      <p className="text-sm text-gray-500">
        Sistem yalnızca taslak üretir; başvuru e-Devlet üzerinden sizin tarafınızdan yapılır.
      </p>
    </main>
  );
}
