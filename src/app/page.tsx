import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-4">
      <h1 className="text-3xl font-semibold leading-tight">
        KOSGEB ve TÜBİTAK başvurunuzu danışman maliyetinin küçük bir kısmına, birkaç saatte hazırlayın
      </h1>
      <p className="text-lg text-gray-700">
        KOSGEB İş Geliştirme Desteği ya da TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç programı için uygunluğunuzu kontrol
        edin, proje bilgilerinizi adım adım girin; yapay zekâ değerlendirme kriterlerine uygun taslağı hazırlasın.
      </p>
      <div>
        <Link href="/giris" className="inline-block rounded-md bg-blue-700 px-5 py-3 font-medium text-white">
          Başla
        </Link>
      </div>
      <p className="text-sm text-gray-500">
        Sistem yalnızca taslak üretir; başvuruyu e-Devlet ya da PRODİS üzerinden siz yaparsınız.
      </p>
    </main>
  );
}
