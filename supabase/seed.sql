-- Program ve kural seti tohumu.
-- rules JSON'u src/lib/rules/programs/kosgeb-gdp-isgelistirme.ts ile aynı olmalı;
-- src/lib/rules/seed.test.ts farkı yakalar.

insert into public.programs (code, name)
values ('kosgeb-gdp-isgelistirme', 'KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği')
on conflict (code) do nothing;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, published_at)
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
  }
}
$rules$::jsonb,
  now()
from public.programs p
where p.code = 'kosgeb-gdp-isgelistirme'
on conflict (program_id, version) do nothing;
