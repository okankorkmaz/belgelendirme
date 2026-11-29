# belgelendirme

KOBİ'lerin KOSGEB hibe başvurularını hazırlamasına yardım eden Türkçe AI başvuru asistanı.

İlk sürüm (MVP) KOSGEB Girişimci Destek Programı, İş Geliştirme Desteği'ne odaklanır: kullanıcı bilgileri sihirbazla elle girer, sistem uygunluk kontrolü, bütçe doğrulaması, bölüm bölüm AI taslağı, hazırlık skoru ve WORD/PDF çıktı paketi üretir. Son başvuru kullanıcı tarafından e-Devlet üzerinden yapılır.

## Yerel geliştirme

Gereksinimler: Node.js 20+, Docker (yerel Supabase için).

```bash
npm install
npm run db:start          # yerel Supabase'i başlatır, migration'ları uygular
cp .env.example .env.local
# db:start çıktısındaki "anon key" değerini .env.local içine yazın
npm run dev               # http://127.0.0.1:3000
```

Giriş e-posta bağlantısıyla yapılır. Yerelde gönderilen e-postalar Supabase'in Inbucket arayüzünde görünür (`db:start` çıktısındaki "Inbucket URL").

| Komut | Ne yapar |
| --- | --- |
| `npm run db:reset` | Yerel veritabanını sıfırlar ve migration'ları yeniden uygular |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript kontrolü |
| `npm test` | Vitest birim testleri |

## Yapı

- `src/app` — sayfalar (`/`, `/giris`, `/panel`) ve `auth/callback`
- `src/lib/supabase` — sunucu ve tarayıcı Supabase istemcileri
- `src/middleware.ts` — oturum yenileme ve `/panel` koruması
- `supabase/migrations` — veritabanı şeması ve RLS politikaları

## Dokümanlar

- [Teknik tasarım](docs/teknik-tasarim.md)
