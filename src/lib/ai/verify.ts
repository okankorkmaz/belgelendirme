/**
 * AI çıktısı için deterministik kontroller (teknik tasarım Bölüm 6, adım 3-4).
 * Metni değiştirmez; bulguları döndürür, arayüz kullanıcıya gösterir.
 */

/** Türkçe yazımdaki sayıları çıkarır: "1.250.000", "2,5", "%40", "40%", "24". */
export function extractNumbers(text: string): number[] {
  const out: number[] = [];
  const re = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
  for (const m of text.matchAll(re)) {
    const raw = m[0];
    const n = Number(raw.replace(/\./g, "").replace(",", "."));
    if (Number.isFinite(n)) out.push(n);
  }
  return out;
}

export interface Verification {
  wordCount: number;
  /** Çıktıda geçip kaynak veride geçmeyen sayılar. */
  unverifiedNumbers: number[];
  /** Kullanılmaması gereken kanıtsız iddia kalıpları. */
  bannedPhrases: string[];
  /** [EKSİK BİLGİ: ...] etiketlerinin içerikleri. */
  missingInfo: string[];
  wordLimit: { min: number; max: number; ok: boolean } | null;
}

export const BANNED_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "dünyada ilk", re: /dünyada\s+(bir\s+)?ilk/iu },
  { label: "Türkiye'de ilk", re: /türkiye['’]?de\s+(bir\s+)?ilk/iu },
  { label: "tek çözüm", re: /\b(tek|yegâne|yegane)\s+(çözüm|ürün|platform)/iu },
  { label: "pazar lideri", re: /(pazar|sektör)\s+lideri/iu },
  { label: "rakipsiz", re: /rakipsiz/iu },
  { label: "garanti", re: /garanti(li|si)?\b/iu },
];

export function countWords(text: string): number {
  const plain = text
    .replace(/\[EKSİK BİLGİ:[^\]]*\]/gu, " ")
    .replace(/[#*_`>|-]/g, " ")
    .trim();
  return plain ? plain.split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
}

export function verifyOutput(
  output: string,
  sourceText: string,
  opts: { allowedNumbers?: number[]; wordRange?: { min: number; max: number } } = {},
): Verification {
  const source = new Set(extractNumbers(sourceText));
  for (const n of opts.allowedNumbers ?? []) source.add(n);

  // Liste numaraları ("1.", "2)") ve tek haneli sayılar (2 cümle, 3 özellik) çok gürültülü; 0-10 aralığı kontrol dışı.
  const unverified = [...new Set(extractNumbers(output))].filter((n) => !(Number.isInteger(n) && n >= 0 && n <= 10) && !source.has(n));

  const missingInfo = [...output.matchAll(/\[EKSİK BİLGİ:\s*([^\]]*)\]/gu)].map((m) => m[1].trim());
  const bannedPhrases = BANNED_PATTERNS.filter((p) => p.re.test(output)).map((p) => p.label);
  const wordCount = countWords(output);
  const wordLimit = opts.wordRange
    ? { ...opts.wordRange, ok: wordCount >= opts.wordRange.min && wordCount <= opts.wordRange.max }
    : null;

  return { wordCount, unverifiedNumbers: unverified, bannedPhrases, missingInfo, wordLimit };
}
