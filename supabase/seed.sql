-- Bu dosya scripts/generate-seed.ts ile üretilir; elle düzenlemeyin.
-- src/lib/rules/seed.test.ts TypeScript kural setleriyle farkı yakalar.
-- Windows'ta dosya başka kodlamayla okunursa Türkçe karakterler bozulmasın diye:
set client_encoding = 'UTF8';

insert into public.programs (code, name)
values ('kosgeb-gdp-isgelistirme', 'KOSGEB Girişimci Destek Programı — İş Geliştirme Desteği')
on conflict (code) do update set name = excluded.name;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, checklist, published_at)
select p.id, '2026.1', '2026-01-01',
  'https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Giri%C5%9Fimcilik/2026/2026.07.13/Giri%C5%9Fimci_Destek_Program%C4%B1_Y%C3%B6nergesi__(14).pdf',
  $rules_kosgeb$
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
$rules_kosgeb$::jsonb,
  $checklist_kosgeb$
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
$checklist_kosgeb$::jsonb,
  now()
from public.programs p
where p.code = 'kosgeb-gdp-isgelistirme'
on conflict (program_id, version) do update set rules = excluded.rules, checklist = excluded.checklist;

insert into public.programs (code, name)
values ('tubitak-1507', 'TÜBİTAK 1507 KOBİ Ar-Ge Başlangıç Destek Programı')
on conflict (code) do update set name = excluded.name;

insert into public.program_versions (program_id, version, valid_from, source_url, rules, checklist, published_at)
select p.id, '2026.2', '2026-07-13',
  'https://tubitak.gov.tr/sites/default/files/2026-07/1507_KOBI_Ar-Ge_Baslangic_Destek_Programlari_2026-2_Proje_Cagri_Metni_13.07.2026_v2.pdf',
  $rules_t1507$
{
  "eligibility": {
    "maxEmployees": 249,
    "allowedLegalForms": [
      "limited",
      "anonim"
    ],
    "declarations": [
      {
        "code": "KOBI_BEYAN",
        "title": "KOBİ statüsü",
        "question": "Güncel KOBİ beyannameniz var mı ve yıllık net satış hasılatınız ya da mali bilançonuz KOBİ sınırının altında mı?",
        "passWhen": true,
        "failReason": "Program yalnızca KOBİ niteliğindeki sermaye şirketlerine açık; önce KOBİ beyannamenizi güncelleyin."
      },
      {
        "code": "LISANS_EKIP",
        "title": "Proje ekibi",
        "question": "Proje ekibinde, proje konusuyla ilgili en az lisans mezunu bir firma çalışanı var mı?",
        "passWhen": true,
        "failReason": "Ekipte proje konusuyla ilgili lisans mezunu bir firma çalışanı yoksa öneri hakem değerlendirmesine girmeden reddedilir."
      },
      {
        "code": "ONCEKI_1507",
        "title": "Önceki 1507 destekleri",
        "question": "Firmanız daha önce 5 veya daha fazla 1507 projesiyle desteklendi mi?",
        "passWhen": false,
        "failReason": "1507, firmanın ilk 5 projesini desteklemeyi amaçlar; 1501 Sanayi Ar-Ge programına bakın."
      },
      {
        "code": "ARGE_DISARIDA",
        "title": "Ar-Ge'nin firmada yapılması",
        "question": "Projedeki Ar-Ge çalışmalarının büyük bölümünü dışarıdan hizmet alımıyla yaptırmayı mı planlıyorsunuz?",
        "passWhen": false,
        "failReason": "Ar-Ge'nin hizmet alınan kuruma yaptırılması kritik ret nedenidir; çekirdek Ar-Ge işleri firma ekibinde kalmalı."
      }
    ]
  },
  "budget": {
    "supportedCategories": [
      {
        "code": "personel",
        "label": "Personel",
        "hint": "Projede çalışan mühendis, yazılımcı, tekniker; yeni alınacak personel dahil."
      },
      {
        "code": "alet_techizat_yazilim",
        "label": "Alet, teçhizat ve yazılım",
        "hint": "Test, ölçüm, prototip ekipmanı ve teknik yazılımlar. Seri üretim yatırımı ve ofis yazılımı desteklenmez."
      },
      {
        "code": "malzeme",
        "label": "Malzeme ve sarf",
        "hint": "Prototip parçaları, sensör, elektronik kart, sarf malzemesi."
      },
      {
        "code": "hizmet_alimi",
        "label": "Hizmet alımı ve danışmanlık",
        "hint": "Yalnızca Ar-Ge'ye teknik katkı: test, analiz, tasarım, üniversite hizmetleri."
      },
      {
        "code": "seyahat",
        "label": "Seyahat",
        "hint": "Ar-Ge ile ilgili şehirlerarası ve yurt dışı ulaşım (ekonomi sınıfı)."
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
      },
      {
        "keyword": "muhasebe",
        "label": "Muhasebe"
      },
      {
        "keyword": "mali müşavir",
        "label": "Mali müşavirlik"
      },
      {
        "keyword": "pazarlama",
        "label": "Pazarlama"
      },
      {
        "keyword": "reklam",
        "label": "Reklam"
      },
      {
        "keyword": "proje yazım",
        "label": "Proje yazım danışmanlığı"
      },
      {
        "keyword": "hibe danışman",
        "label": "Proje yazım danışmanlığı"
      },
      {
        "keyword": "konaklama",
        "label": "Konaklama"
      }
    ],
    "unsupportedSummary": "kira, tadilat, taşıt, gayrimenkul, muhasebe, pazarlama, proje yazım danışmanlığı ve konaklama",
    "maxTotalTry": 3500000,
    "supportRatePct": 75
  }
}
$rules_t1507$::jsonb,
  $checklist_t1507$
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
      "title": "Proje öneri bölümleri",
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
      "title": "Başvuru öncesi hazırlıklar",
      "rule": "documents_ready",
      "weight": 10,
      "severity": "warning"
    }
  ],
  "documents": [
    {
      "code": "prodis_on_kayit",
      "title": "PRODİS kuruluş ön kaydı onaylandı (çağrı kapanışından en az 1 iş günü önce)"
    },
    {
      "code": "e_imza",
      "title": "Kuruluş yetkilisinin e-imzası aktif ve çağrı kapanışına kadar geçerli"
    },
    {
      "code": "kobi_beyannamesi",
      "title": "Güncel KOBİ beyannamesi"
    },
    {
      "code": "ekip_cv",
      "title": "Proje ekibinin CV'leri ve diplomaları"
    },
    {
      "code": "teklifler",
      "title": "Alet, teçhizat ve hizmet alımı kalemleri için teklif/proforma",
      "optional": true
    },
    {
      "code": "hizmet_protokol",
      "title": "Üniversite veya Ar-Ge kuruluşundan hizmet alımı varsa ön protokol",
      "optional": true
    }
  ]
}
$checklist_t1507$::jsonb,
  now()
from public.programs p
where p.code = 'tubitak-1507'
on conflict (program_id, version) do update set rules = excluded.rules, checklist = excluded.checklist;
