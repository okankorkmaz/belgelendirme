import type { CheckResult, ProgramRules } from "./types";

export interface VideoFileInfo {
  name: string;
  sizeBytes: number;
  /** Tarayıcı okuyamadıysa (ör. avi) null. */
  durationSec: number | null;
}

const mb = (b: number) => `${(b / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Video dosyasını yükleme şartlarına göre denetler. Dosya sunucuya gönderilmez. */
export function checkVideoFile(file: VideoFileInfo, rules: NonNullable<ProgramRules["video"]>): CheckResult[] {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  const hasExt = file.name.includes(".");
  const results: CheckResult[] = [
    {
      code: "VIDEO_FORMAT",
      title: "Dosya biçimi",
      status: hasExt && rules.allowedExtensions.includes(ext) ? "GECTI" : "GECMEDI",
      reason: `İzin verilen biçimler: ${rules.allowedExtensions.join(", ")}. Dosyanız: ${hasExt ? ext : "uzantı yok"}.`,
    },
    {
      code: "VIDEO_BOYUT",
      title: "Dosya boyutu",
      status: file.sizeBytes <= rules.maxSizeBytes ? "GECTI" : "GECMEDI",
      reason: `${mb(file.sizeBytes)}; üst sınır ${mb(rules.maxSizeBytes)}.`,
    },
  ];
  const maxMin = rules.maxDurationSec / 60;
  results.push(
    file.durationSec === null || !Number.isFinite(file.durationSec)
      ? {
          code: "VIDEO_SURE",
          title: "Süre",
          status: "BELIRSIZ",
          reason: `Tarayıcı bu dosyanın süresini okuyamadı. Sürenin ${maxMin} dakikayı geçmediğini kendiniz kontrol edin.`,
        }
      : {
          code: "VIDEO_SURE",
          title: "Süre",
          status: file.durationSec <= rules.maxDurationSec ? "GECTI" : "GECMEDI",
          reason: `${mmss(file.durationSec)}; üst sınır ${maxMin} dakika.`,
        },
  );
  return results;
}
