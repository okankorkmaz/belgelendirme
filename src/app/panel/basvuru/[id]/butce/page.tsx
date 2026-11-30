import Link from "next/link";
import { loadApplication, requireUser } from "@/lib/applications";
import { BudgetEditor, type EditorItem } from "./BudgetEditor";

export default async function ButcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { rules, company, program } = await loadApplication(id);
  const unsupported = rules.budget.unsupportedSummary ?? "kira, tadilat, taşıt ve gayrimenkul";
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("budget_items")
    .select("id, category, description, amount_try")
    .eq("application_id", id)
    .order("id");

  const items: EditorItem[] = (data ?? []).map((r) => ({
    id: r.id,
    category: r.category,
    description: r.description,
    amountText: Number(r.amount_try).toLocaleString("tr-TR"),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Bütçe sihirbazı</h2>
        <p className="mt-1 text-gray-700">
          En fazla {program.projectMonths} aylık proje için gider kalemlerini girin. Şu giderler desteklenmez:{" "}
          {unsupported}.
        </p>
      </div>
      <BudgetEditor projectMonths={program.projectMonths} applicationId={id} rules={rules} flags={company.entrepreneur_flags} initialItems={items} />
      <div>
        <Link href={`/panel/basvuru/${id}/taslak`} className="text-blue-700">
          AI taslağa geç →
        </Link>
      </div>
    </div>
  );
}
