import { ENTREPRENEUR_FLAG_OPTIONS } from "@/lib/forms";
import type { CompanyRow } from "@/lib/applications";
import type { ProgramDefinition } from "@/lib/programs";
import { LEGAL_FORM_LABELS } from "@/lib/rules/eligibility";
import type { LegalForm, ProgramRules } from "@/lib/rules/types";

const input = "rounded-md border border-gray-300 px-3 py-2";

export function CompanyFields({
  company,
  full = false,
  program,
  rules,
  declarations = {},
}: {
  company?: Partial<CompanyRow>;
  full?: boolean;
  program: ProgramDefinition;
  rules: ProgramRules;
  declarations?: Record<string, boolean>;
}) {
  const f = program.companyFields;
  const el = rules.eligibility;
  const showEmployees = full || el.maxEmployees !== undefined;
  const showNace = full || el.allowedNace !== undefined;
  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="programCode" value={program.code} />
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Ticaret unvanı</span>
        <input name="tradeName" required defaultValue={company?.trade_name ?? ""} className={input} />
      </label>

      {f.legalForm && (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Şirket türü</span>
          <select name="legalForm" defaultValue={company?.legal_form ?? ""} className={input}>
            <option value="">Seçin</option>
            {(Object.keys(LEGAL_FORM_LABELS) as LegalForm[]).map((k) => (
              <option key={k} value={k}>
                {LEGAL_FORM_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
      )}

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

      {!full && showEmployees && (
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
      )}

      {showNace && (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">NACE kod(lar)ı</span>
          <input
            name="naceCodes"
            placeholder="Örn. 62.01.01, 63.11"
            defaultValue={company?.nace_codes?.join(", ") ?? ""}
            className={input}
          />
          <span className="text-xs text-gray-600">
            Vergi levhanızda veya e-Devlet&apos;te yazar. Birden fazlaysa virgülle ayırın.
          </span>
        </label>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Kuruluş tarihi</span>
          <input name="foundedOn" type="date" defaultValue={company?.founded_on ?? ""} className={input} />
        </label>
        {f.founderShare && (
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Girişimcinin ortaklık payı (%)</span>
            <input
              name="founderSharePct"
              inputMode="decimal"
              defaultValue={company?.founder_share_pct ?? ""}
              className={input}
            />
          </label>
        )}
      </div>

      {f.technogirisimBadge && (
        <label className="flex items-center gap-2">
          <input
            name="hasTechnogirisimBadge"
            type="checkbox"
            defaultChecked={company?.has_technogirisim_badge ?? false}
          />
          <span>Teknogirişim rozetim var</span>
        </label>
      )}

      {f.entrepreneurFlags && (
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
      )}

      {(el.declarations ?? []).map((d) => {
        const current = declarations[d.code];
        return (
          <fieldset key={d.code} className="flex flex-col gap-1">
            <legend className="text-sm font-medium">{d.question}</legend>
            <div className="mt-1 flex gap-5">
              <label className="flex items-center gap-2">
                <input type="radio" name={`decl_${d.code}`} value="evet" defaultChecked={current === true} />
                <span>Evet</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name={`decl_${d.code}`} value="hayir" defaultChecked={current === false} />
                <span>Hayır</span>
              </label>
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
