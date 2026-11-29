import { ENTREPRENEUR_FLAG_OPTIONS } from "@/lib/forms";
import type { CompanyRow } from "@/lib/applications";

const input = "rounded-md border border-gray-300 px-3 py-2";

export function CompanyFields({ company, full = false }: { company?: Partial<CompanyRow>; full?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Ticaret unvanı</span>
        <input name="tradeName" required defaultValue={company?.trade_name ?? ""} className={input} />
      </label>

      {full && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Vergi numarası</span>
            <input name="taxNo" inputMode="numeric" defaultValue={company?.tax_no ?? ""} className={input} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Çalışan sayısı</span>
            <input
              name="employeeCount"
              type="number"
              min={0}
              defaultValue={company?.employee_count ?? ""}
              className={input}
            />
          </label>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">NACE kod(lar)ı</span>
        <input
          name="naceCodes"
          placeholder="Örn. 62.01.01, 63.11"
          defaultValue={company?.nace_codes?.join(", ") ?? ""}
          className={input}
        />
        <span className="text-xs text-gray-600">Vergi levhanızda veya e-Devlet&apos;te yazar. Birden fazlaysa virgülle ayırın.</span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Kuruluş tarihi</span>
          <input name="foundedOn" type="date" defaultValue={company?.founded_on ?? ""} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Girişimcinin ortaklık payı (%)</span>
          <input
            name="founderSharePct"
            inputMode="decimal"
            defaultValue={company?.founder_share_pct ?? ""}
            className={input}
          />
        </label>
      </div>

      <label className="flex items-center gap-2">
        <input name="hasTechnogirisimBadge" type="checkbox" defaultChecked={company?.has_technogirisim_badge ?? false} />
        <span>Teknogirişim rozetim var</span>
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Girişimci profili (varsa)</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {ENTREPRENEUR_FLAG_OPTIONS.map((o) => (
            <label key={o.value} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="entrepreneurFlags"
                value={o.value}
                defaultChecked={company?.entrepreneur_flags?.includes(o.value) ?? false}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
