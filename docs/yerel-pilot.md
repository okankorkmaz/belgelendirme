# Pilotu yerel bilgisayarda çalıştırma

Pilot oturumları uygulamanın sizin bilgisayarınızda çalıştığı, katılımcının da bu bilgisayarı kullandığı oturumlar olarak yapılır: yüz yüze ya da görüntülü görüşmede ekran paylaşımı ve uzaktan kontrolle. Bulut sunucusu gerekmez; tek maliyet Anthropic API kullanımıdır.

## 1. Bir kez kurulum

Gerekenler:

- Node.js 20 veya üstü: <https://nodejs.org>
- Docker Desktop (yerel veritabanı için): <https://www.docker.com/products/docker-desktop/>, kurduktan sonra açık olmalı
- Git
- Anthropic API anahtarı: <https://console.anthropic.com> → API Keys. Harcama limitini aynı konsoldan koyun (pilot için düşük bir limit yeterli).

```bash
git clone https://github.com/okankorkmaz/belgelendirme.git
cd belgelendirme
npm install
npm run db:start
```

`db:start` ilk seferde birkaç dakika sürer. Bittiğinde şu değerleri yazdırır: `API URL`, `anon key`, `service_role key`, `Inbucket URL`. Bunları bir sonraki adımda kullanacaksınız. Komut, veritabanı şemasını ve KOSGEB kural setini de otomatik yükler.

## 2. Ortam dosyası

```bash
cp .env.example .env.local
```

`.env.local` dosyasını bir metin düzenleyiciyle açıp doldurun:

| Değişken | Değer |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `db:start` çıktısındaki API URL (genelde `http://127.0.0.1:54321`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon key` |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role key` (AI kayıtları ve pilot raporu için) |
| `ANTHROPIC_API_KEY` | Anthropic konsolundan aldığınız anahtar |
| `ANTHROPIC_MODEL` | Anthropic konsolundaki Models sayfasında gördüğünüz güncel model adı |

API kredisi yüklemeden uygulamayı denemek için dosyaya `AI_MODE=demo` satırını ekleyin. Bu modda taslak adımı yapay zekâ çağırmaz; cevaplarınızı bölüm başlıkları altında toplar ve metnin başına "Deneme modu" notu koyar. Pilot raporu bu bölümleri AI bölümü saymaz. Gerçek pilota geçmeden satırı silin ve `npm run dev`'i yeniden başlatın.

Bu dosya Git'e girmez; anahtarı kimseyle paylaşmayın, sohbete yazmayın.

## 3. Her oturumda

```bash
npm run db:start   # Docker açıksa birkaç saniye sürer
npm run dev
```

1. Tarayıcıda **http://127.0.0.1:3000** adresini açın (`localhost` değil; giriş bağlantısı bu adrese döner).
2. Katılımcı kendi e-postasıyla "Giriş" yapar. E-posta gerçekten gönderilmez: giriş bağlantısı **Inbucket** sayfasında görünür (genelde <http://127.0.0.1:54324>). Bağlantıyı siz açın.
3. Katılımcı Adım 0'dan başlar. Siz yalnızca izleyip not alın (pilot kitindeki oturum rehberi).
4. Oturum bitince katılımcının WORD dosyasını "Çıktı paketi" adımından indirip ona e-postayla gönderin.

Görüntülü görüşmede: Zoom veya Google Meet'te ekranınızı paylaşıp katılımcıya "uzaktan kontrol" izni verin; katılımcı yazar, siz izlersiniz.

## 4. Pilot raporu

```bash
npm run pilot:report
```

Tamamlama süresi, 2 saat içinde bitirenler, terk edilen adımlar ve AI bölümlerinin ne kadar düzenlendiğini yazdırır. Çıktıyı pilot kitindeki sonuç raporu şablonuna aktarın.

## Dikkat

- **`npm run db:reset` tüm verileri siler.** Pilot sürerken çalıştırmayın.
- Docker Desktop kapanırsa veriler kaybolmaz; `npm run db:start` ile geri gelir. `npx supabase stop --no-backup` ise verileri siler.
- Katılımcı verisi yalnızca sizin bilgisayarınızda durur; pilot bitince KVKK metninde yazan sürede silin.

## Sorun giderme

| Belirti | Çözüm |
| --- | --- |
| `db:start` "Docker daemon" hatası | Docker Desktop'ı açıp tekrar deneyin |
| Giriş bağlantısı açılınca tekrar giriş sayfası | Adresi `http://127.0.0.1:3000` olarak açın |
| Taslak adımında "AI yapılandırılmamış" | `.env.local` içinde `ANTHROPIC_API_KEY` ve `ANTHROPIC_MODEL` dolu mu bakın, `npm run dev`'i yeniden başlatın |
| Taslak adımında "Taslak üretilemedi" | API hesabında kredi olmayabilir: Anthropic konsolu → Plans & Billing. Beklerken `AI_MODE=demo` kullanabilirsiniz |
| "Yayınlanmış program versiyonu bulunamadı" | `npm run db:reset` ile kural setini yükleyin (yalnızca pilot başlamadan önce) |
