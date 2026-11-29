/**
 * NACE Rev.2 bölüm (iki haneli kod) → kısım harfi eşlemesi.
 * Yalnızca harf aralıkları; alt sınıflar gerekmiyor.
 */
const SECTION_RANGES: [string, number, number][] = [
  ["A", 1, 3],
  ["B", 5, 9],
  ["C", 10, 33],
  ["D", 35, 35],
  ["E", 36, 39],
  ["F", 41, 43],
  ["G", 45, 47],
  ["H", 49, 53],
  ["I", 55, 56],
  ["J", 58, 63],
  ["K", 64, 66],
  ["L", 68, 68],
  ["M", 69, 75],
  ["N", 77, 82],
  ["O", 84, 84],
  ["P", 85, 85],
  ["Q", 86, 88],
  ["R", 90, 93],
  ["S", 94, 96],
  ["T", 97, 98],
  ["U", 99, 99],
];

export interface ParsedNace {
  raw: string;
  division: string; // "62"
  section: string; // "J"
}

/** "62.01.01", "6201", "62" gibi girdileri çözer; geçersizse null. */
export function parseNace(input: string): ParsedNace | null {
  const digits = input.replace(/[^0-9]/g, "");
  if (digits.length < 2) return null;
  const division = digits.slice(0, 2);
  const n = Number(division);
  const range = SECTION_RANGES.find(([, lo, hi]) => n >= lo && n <= hi);
  if (!range) return null;
  return { raw: input.trim(), division, section: range[0] };
}
