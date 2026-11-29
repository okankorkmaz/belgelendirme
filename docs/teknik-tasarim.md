# Teknik Tasarım — KOSGEB AI Başvuru Asistanı (MVP)

Sürüm 0.1 · 29 Kasım 2026 · Kaynak: `kosgeb_girisimci_mvp_spec.pdf` (Sürüm 1.0)

Bu doküman MVP spesifikasyonunu yazılım planına çevirir. Kapsam: KOSGEB Girişimci Destek Programı, İş Geliştirme Desteği; manuel veri girişi; e-Devlet entegrasyonu yok.

## 1. Temel ilkeler

1. **Kurallar kodda, metin AI'da.** Uygunluk, bütçe limiti, desteklenmeyen gider ve kelime limiti gibi kontroller deterministik kodla yapılır. AI yalnızca metin üretir ve metin kalitesini değerlendirir. Böylece "geçti/geçmedi" sonuçları açıklanabilir ve test edilebilir olur.
2. **Uydurma yok.** AI yalnızca kullanıcının girdiği veriyi kullanır; eksik bilgi için `[EKSİK BİLGİ: ...]` etiketi bırakır. Üretim sonrası bir doğrulayıcı, taslaktaki her rakamın kullanıcı verisinde geçtiğini kontrol eder.
3. **Program kuralları versiyonlu.** Her çağrı/yönerge bir `program_version` kaydıdır. Her başvuru hangi versiyonla hazırlandığını saklar; yönerge değişince yeni versiyon açılır, eski başvurular bozulmaz.
4. **Kullanıcı her zaman son sözü söyler.** Her AI bölümü düzenlenebilir; çıktı paketi yalnızca kullanıcı onayıyla oluşur.

## 2. Teknoloji yığını

| Katman | Seçim | Gerekçe |
| --- | --- | --- |
| Web uygulaması | Next.js (App Router) + TypeScript | Tek repo'da arayüz ve sunucu kodu, hızlı geliştirme |
| Arayüz | Tailwind CSS + shadcn/ui, React Hook Form + Zod | Sihirbaz formları ve doğrulama şemaları tek yerde |
| Veritabanı ve kimlik | Supabase (Postgres, Auth, Storage, Row Level Security) | Hazır e-posta girişi, satır bazlı yetki, dosya depolama |
| AI | Anthropic Claude API (sunucu tarafı) | Uzun Türkçe metin kalitesi, yapılandırılmış çıktı (tool use / JSON) |
| Doküman çıktısı | `docx` (npm) ile WORD, WORD→PDF için sunucuda LibreOffice veya HTML→PDF | KOSGEB WORD/PDF kabul ediyor |
| Barındırma | Vercel (uygulama) + Supabase (AB bölgesi) | KVKK için veri yerleşimi Bölüm 9'da |
| Test | Vitest (kural motoru), Playwright (sihirbaz uçtan uca) | Kurallar yüksek kapsamla birim testli olmalı |

## 3. Mimari

```
Tarayıcı (Next.js sayfaları: Adım 0-7 sihirbazı)
   │  form verisi (Zod şemaları)
   ▼
Next.js sunucu (Route Handlers / Server Actions)
   ├── Kural motoru (saf TypeScript)      ← program_version.rules (JSON)
   │     uygunluk · bütçe · compliance
   ├── AI üretim servisi                   ← prompt şablonları (versiyonlu)
   │     bölüm üretimi · rakam doğrulayıcı · kalite değerlendirme
   ├── Çıktı servisi                       → DOCX / PDF / kontrol listesi
   ▼
Supabase: Postgres (RLS) · Auth · Storage (CV, video senaryosu, çıktılar)
```

Kural motoru ve AI servisi birbirinden bağımsızdır: kural motoru AI olmadan çalışır ve test edilir.

## 4. Veri modeli

```sql
-- Program ve versiyonlar
programs            (id, code, name)                         -- 'kosgeb-gdp-isgelistirme'
program_versions    (id, program_id, version, valid_from, source_url,
                     rules jsonb,          -- NACE listesi, yaş sınırı, limitler, desteklenmeyen kalemler
                     form_sections jsonb,  -- bölüm adı, kelime limiti, eşlenen sorular
                     checklist jsonb,      -- Başvuru Kontrol Formu maddeleri
                     published_at)

-- Kullanıcı ve şirket
profiles            (id = auth.users.id, full_name, kvkk_consent_at, marketing_consent)
companies           (id, owner_id, trade_name, tax_no, founded_on, nace_codes text[],
                     employee_count, founder_share_pct, entrepreneur_flags text[],  -- kadın/genç/engelli/gazi/şehit yakını
                     prior_support jsonb)

-- Başvuru
applications        (id, company_id, program_version_id, status,   -- draft | generating | review | exported
                     eligibility jsonb, readiness_score int, created_at, updated_at)
survey_answers      (application_id, question_code, answer text, updated_at)  -- F1..F15
budget_items        (id, application_id, category, description, amount_try, quote_file_path,
                     validation jsonb)     -- kural motoru sonucu
team_members        (id, application_id, name, role, cv_file_path, competency_summary)
sections            (id, application_id, section_code, content_md, source_questions text[],
                     generated_by_prompt_version, user_edited bool, word_count, checks jsonb)
compliance_results  (id, application_id, item_code, status, message, suggestion)
exports             (id, application_id, kind, file_path, created_at)   -- docx | pdf | checklist | mapping

-- AI kayıtları (maliyet ve kalite izleme)
ai_runs             (id, application_id, task, prompt_version, input_tokens, output_tokens,
                     cost_usd, latency_ms, status, created_at)
```

Tüm tablolarda RLS: kullanıcı yalnızca kendi `companies.owner_id` kayıtlarına bağlı satırları görür. B2B lisans için ileride `organizations` ve `memberships` tabloları eklenir.

## 5. Sihirbaz adımları ve modüller

| Adım | Ekran | Sunucu modülü | Kural / AI |
| --- | --- | --- | --- |
| 0 | Kayıt + uygunluk ön kontrolü | `eligibility.check()` | Kural: NACE listesi, kuruluş yaşı 0-3 (teknogirişim rozetinde yaş şartı yok), girişimci payı ≥ %50. Sonuç her koşul için GEÇTİ / GEÇMEDİ / BELİRSİZ + gerekçe |
| 1 | Şirket profili | `companies` CRUD | Kural: vergi no formatı, ortaklık payı uyarısı |
| 2 | Proje anketi (F1-F15) | `survey_answers` otomatik kayıt | Kural: zorunlu alan, minimum uzunluk; AI (isteğe bağlı): "cevabınız zayıf" ipucu |
| 3 | Bütçe sihirbazı | `budget.validate()` | Kural: desteklenen kategoriler (personel, makine-teçhizat-kalıp, yazılım, hizmet alımı); kira/tadilat/taşıt/gayrimenkul engeli; kalem başına 2.250.000 TL limit; profil bonusu +250.000 TL |
| 4 | AI taslak üretimi | `generate.section()` | AI: bölüm bölüm üretim (aşağıdaki tablo); ardından rakam doğrulayıcı |
| 5 | Compliance kontrolü | `compliance.run()` | Kural: eksik bilgi etiketi, kelime limiti, gider ve limit, belge eksikliği. AI: jüri kriterlerine göre metin kalitesi notu. Çıktı: 0-100 hazırlık skoru + düzeltme önerileri |
| 6 | Çıktı paketi | `export.build()` | DOCX/PDF taslak, belge kontrol listesi, e-Devlet alan eşleme tablosu |
| 7 | Video pitch (opsiyonel) | `generate.pitch()` | AI: F15'ten ≤10 dk senaryo; uyarı: ≤100 MB, mp4/avi/mpeg |

### Bölüm üretim eşlemesi (Adım 4)

| Bölüm | Girdi | Kelime hedefi | Yapı |
| --- | --- | --- | --- |
| Proje Özeti | F1, F2, F11 | 200-250 | Problem (2 cümle) → çözüm ve yenilik (3) → hedef pazar (1) → 24 aylık çıktılar (2) |
| Yenilik ve Rekabet Analizi | F4, F5, F6, F7 | Tablo + ≤400 | Alternatif-özellik tablosu + "Yenilikçi Yön" anlatısı; "dünyada ilk" yasak |
| Hedef Pazar | F3, F8, F9 | 250-400 | Segment, büyüklük (yalnızca kullanıcı rakamı), gelir modeli |
| Ekip Yeterliliği | F10 + CV'ler | Kişi başı 60-100 | CV'den yetkinlik özeti + proje-rol uyumu |
| İş Paketleri ve Zaman Planı | F11, F12 | İP başına 80-150 | 24 aylık iş paketleri + Gantt tablosu (ay aralıkları) |
| Bütçe Tablosu | F12 + Adım 3 | Tablo | Kural motorundan geçmiş kalemler; AI yalnızca gerekçe cümlesi yazar |

## 6. AI üretim hattı

1. **Bağlam derleme.** Şirket profili + ilgili anket cevapları + bütçe kalemleri + program versiyonunun bölüm tanımı tek bir yapılandırılmış girdiye dönüştürülür.
2. **Üretim.** Sistem promptu (spesifikasyon Bölüm 6) + bölüm promptu. Çıktı JSON olarak istenir: `{ content_md, missing_info: [], claims: [{text, source_question}] }`.
3. **Rakam ve iddia doğrulayıcı (kod).** `content_md` içindeki her sayı, tarih ve yüzde kullanıcı verisinde aranır. Bulunamayanlar `[DOĞRULANMADI]` ile işaretlenir ve kullanıcıya gösterilir. "Dünyada ilk", "tek", "lider" gibi yasaklı ifadeler regex ile yakalanır.
4. **Kelime sayımı ve limit kontrolü (kod).**
5. **Kayıt.** `sections` + `ai_runs` (prompt versiyonu, token, maliyet).

Prompt şablonları repo'da `prompts/<görev>/<versiyon>.md` olarak tutulur; her üretim kullandığı versiyonu kaydeder. Bir prompt değişikliği, sabit test girdileriyle (Bölüm 10) karşılaştırılmadan yayınlanmaz.

**Maliyet hedefi:** paket başına AI maliyeti paket fiyatının %5'inin altında. Uygunluk ve bütçe gibi kural işleri AI'a gitmediği için ana maliyet Adım 4-5'tir; ölçüm `ai_runs` tablosundan yapılır.

## 7. Compliance motoru ve hazırlık skoru

`program_versions.checklist` her maddeyi tanımlar:

```json
{ "code": "BUTCE_LIMIT", "title": "Gider kalemi üst limiti", "type": "rule",
  "rule": "budget.max_per_category", "weight": 15, "severity": "blocker" }
```

- `type: rule` maddeleri kodla, `type: ai_review` maddeleri (ör. "yenilik anlatısı somut mu?") AI ile değerlendirilir.
- Skor = geçen maddelerin ağırlık toplamı / toplam ağırlık × 100. `blocker` maddesi kalan başvuru en fazla 49 alabilir ve çıktı paketinde uyarı gösterilir.

## 8. Çıktı paketi

- **WORD:** KOSGEB "II. Bölüm Proje Bilgi Dokümanı" başlık sırasıyla, bölüm başına bir başlık; `docx` kütüphanesiyle üretilir.
- **PDF:** WORD ile aynı ayrıştırıcıyı kullanan yazdırma görünümü (`/cikti/yazdir`); PDF tarayıcının "PDF olarak kaydet" seçeneğiyle alınır. Sunucuda PDF üretimi (Türkçe font gömme) pilot geri bildirimine göre eklenecek.
- **Belge kontrol listesi:** spesifikasyon Bölüm 7, kullanıcının yükleyip yüklemediğine göre işaretli.
- **e-Devlet alan eşleme rehberi:** form alanı → kopyalanacak metin, alan başına "kopyala" düğmesiyle web sayfası + PDF.

### 8.1 Video pitch yardımcısı (Adım 7, isteğe bağlı)

- F15 iskeletinden (F1, F2, F5, F10, F11 ile) 5 bölümlü, dakika aralıklı senaryo; ~130 kelime/dk ile 500-1.200 kelime hedefi. Proje Bilgi Dokümanı'na girmez, hazırlık skorunu etkilemez.
- Dosya kontrolü tarayıcıda yapılır, dosya sunucuya gönderilmez: biçim, boyut ve süre `rules.video` sınırlarıyla (`src/lib/rules/video.ts`) karşılaştırılır. Tarayıcının okuyamadığı biçimlerde (ör. avi) süre "kontrol edin" olarak işaretlenir.

### 8.2 Pilot ölçümü

- `application_events` tablosu: adım görüntüleme (`view`) ve WORD indirme (`export`) olayları; kişisel veri içermez.
- `npm run pilot:report` (servis rolü anahtarıyla): ortalama/medyan tamamlama süresi (başvuru oluşturma → ilk WORD indirme, hedef ≤ 2 saat), 2 saat içinde tamamlayan sayısı, tamamlanmayan başvuruların son adımı (terk noktası) ve AI bölümlerinin kullanıcıca düzenlenme oranı.
- "Danışman düzeltmesi olmadan gönderilebilir" ölçütü rapordan çıkmaz; pilot görüşmesinde sorulur.

## 9. Güvenlik ve KVKK

- Kayıtta açık rıza metni ve aydınlatma metni; `profiles.kvkk_consent_at`.
- Supabase AB bölgesinde barındırma; yurt dışı aktarım için KVKK kapsamında açık rıza veya standart sözleşme değerlendirmesi hukukçuyla netleştirilecek. Türkiye'de barındırma gerekiyorsa veritabanı yerli bir bulut sağlayıcısına taşınabilecek şekilde standart Postgres kullanılır.
- AI sağlayıcısına gönderilen veri: yalnızca ilgili bölümün girdileri; vergi no ve kimlik bilgileri gönderilmez.
- CV ve teklif dosyaları özel Storage bucket'ında, imzalı URL ile.
- Eğitim verisi stratejisi (anonim anket-cevap çiftleri) yalnızca ayrı bir rıza kutusuyla.

## 10. Test stratejisi

- **Kural motoru:** her kural için birim testi (sınır değerleri: kuruluş yaşı tam 3 yıl, limit tam 2.250.000 TL, ortaklık tam %50).
- **AI regresyon seti:** 10 sentetik şirket profili ve cevap seti; her prompt değişikliğinde üretilip doğrulayıcıdan geçirilir (uydurma rakam sayısı = 0, kelime limitleri içinde).
- **Uçtan uca:** Playwright ile Adım 0 → 6 akışı, AI çağrısı test ortamında sahte yanıtla.

## 11. MVP geliştirme sırası (3. adımın PR planı)

| PR | İçerik | Bağımlılık |
| --- | --- | --- |
| 1 | Proje iskeleti: Next.js, Tailwind, Supabase bağlantısı, giriş, şema migrasyonu, RLS | — |
| 2 | Kural motoru + program versiyonu seed'i (İş Geliştirme Desteği) + birim testleri | 1 |
| 3 | Adım 0-3 sihirbaz ekranları (uygunluk, profil, anket, bütçe), otomatik kayıt | 1, 2 |
| 4 | AI üretim hattı: prompt şablonları, bölüm üretimi, rakam doğrulayıcı, `ai_runs` | 3 |
| 5 | Compliance motoru + hazırlık skoru ekranı | 2, 4 |
| 6 | Çıktı paketi: DOCX/PDF, kontrol listesi, e-Devlet eşleme rehberi | 4, 5 |
| 7 | Video pitch yardımcısı + pilot için ölçüm (tamamlama süresi, terk noktası) | 4 |

## 12. Açık sorular

- KOSGEB "II. Bölüm Proje Bilgi Dokümanı" şablonunun güncel WORD dosyası ve resmi bölüm başlıkları (2026 yönergesinden alınacak).
- Başvuru Kontrol Formu'nun güncel madde listesi.
- Bölüm bazında resmi kelime limitleri var mı, yoksa yalnızca öneri mi?
- Barındırma: AB bölgesi yeterli mi, Türkiye içi zorunlu mu (hukuki görüş).
