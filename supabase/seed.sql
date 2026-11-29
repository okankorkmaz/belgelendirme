-- Bu dosya scripts/generate-seed.ts ile üretilir; elle düzenlemeyin.
-- src/lib/rules/seed.test.ts TypeScript kural setiyle farkı yakalar.

insert into public.programs (code, name)
values ('kosgeb-gdp-isgelistirme', 'KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği')
on conflict (code) do nothing;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, checklist, published_at)
select p.id, '2026.1', '2026-01-01',
  'https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Giri%C5%9Fimcilik/2026/2026.07.13/Giri%C5%9Fimci_Destek_Program%C4%B1_Y%C3%B6nergesi__(14).pdf',
  $rules$
{
  "eligibility": {
    "allowedNace": {
      "sections": [
        "C"
      ],
      "divisions": [
        "61",
        "62",
        "63",
        "72"
      ]
    },
    "maxCompanyAgeYears": 3,
    "technogirisimBadgeWaivesAge": true,
    "minFounderSharePct": 50
  },
  "budget": {
    "supportedCategories": [
      {
        "code": "personel",
        "label": "Personel"
      },
      {
        "code": "makine_techizat_kalip",
        "label": "Makine-teçhizat-kalıp"
      },
      {
        "code": "yazilim",
        "label": "Yazılım"
      },
      {
        "code": "hizmet_alimi",
        "label": "Hizmet alımı"
      }
    ],
    "unsupportedKeywords": [
      {
        "keyword": "kira",
        "label": "Kira"
      },
      {
        "keyword": "tadilat",
        "label": "Tadilat"
      },
      {
        "keyword": "taşıt",
        "label": "Taşıt"
      },
      {
        "keyword": "otomobil",
        "label": "Taşıt"
      },
      {
        "keyword": "gayrimenkul",
        "label": "Gayrimenkul"
      }
    ],
    "maxPerCategoryTry": 2250000,
    "bonusPerCategoryTry": 250000,
    "bonusEntrepreneurFlags": [
      "kadin",
      "genc",
      "engelli",
      "gazi",
      "sehit_yakini"
    ]
  },
  "video": {
    "maxDurationSec": 600,
    "maxSizeBytes": 100000000,
    "allowedExtensions": [
      "mp4",
      "avi",
      "mpeg",
      "mpg"
    ]
  }
}
$rules$::jsonb,
  $checklist$
{
  "items": [
    {
      "code": "UYGUNLUK",
      "title": "Uygunluk koşulları",
      "rule": "eligibility_ok",
      "weight": 20,
      "severity": "blocker"
    },
    {
      "code": "BUTCE",
      "title": "Bütçe kurallara uygun",
      "rule": "budget_valid",
      "weight": 15,
      "severity": "blocker"
    },
    {
      "code": "BOLUMLER",
      "title": "Proje Bilgi Dokümanı bölümleri",
      "rule": "sections_present",
      "weight": 15,
      "severity": "blocker"
    },
    {
      "code": "ANKET",
      "title": "Proje anketi tamam",
      "rule": "survey_complete",
      "weight": 10,
      "severity": "warning"
    },
    {
      "code": "EKSIK_BILGI",
      "title": "Eksik bilgi kalmadı",
      "rule": "no_missing_info",
      "weight": 10,
      "severity": "warning"
    },
    {
      "code": "RAKAMLAR",
      "title": "Rakamlar verilerle uyumlu",
      "rule": "no_unverified_numbers",
      "weight": 10,
      "severity": "warning"
    },
    {
      "code": "IDDIALAR",
      "title": "Kanıtsız iddia yok",
      "rule": "no_banned_phrases",
      "weight": 5,
      "severity": "warning"
    },
    {
      "code": "UZUNLUK",
      "title": "Bölüm uzunlukları",
      "rule": "word_limits",
      "weight": 5,
      "severity": "warning"
    },
    {
      "code": "BELGELER",
      "title": "Ek belgeler hazır",
      "rule": "documents_ready",
      "weight": 10,
      "severity": "warning"
    }
  ],
  "documents": [
    {
      "code": "sicil_gazetesi",
      "title": "Ticaret sicil gazetesi ve imza sirküleri"
    },
    {
      "code": "vergi_levhasi",
      "title": "Vergi levhası (güncel yıl)"
    },
    {
      "code": "isletme_beyani",
      "title": "İşletme beyanı (KOSGEB veri tabanında güncel)"
    },
    {
      "code": "kimlik_statu",
      "title": "Girişimci kimliği ve varsa kadın/genç/engelli statü belgesi"
    },
    {
      "code": "cv",
      "title": "Ekip üyelerinin CV'leri"
    },
    {
      "code": "idr",
      "title": "İşletme Değerlendirme Raporu (sistemde oluşuyorsa)",
      "optional": true
    },
    {
      "code": "video",
      "title": "Proje videosu (≤10 dk, ≤100 MB, mp4/avi/mpeg)"
    },
    {
      "code": "teklifler",
      "title": "Gider kalemlerine ait teklif/proforma faturalar (varsa)",
      "optional": true
    }
  ]
}
$checklist$::jsonb,
  now()
from public.programs p
where p.code = 'kosgeb-gdp-isgelistirme'
on conflict (program_id, version) do update set rules = excluded.rules, checklist = excluded.checklist;
