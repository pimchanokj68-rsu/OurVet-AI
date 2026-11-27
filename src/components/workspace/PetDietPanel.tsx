"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import BcsScaleBar from "@/components/BcsScaleBar";
import { EnrichedPetProfile } from "@/types/petWorkspace";

export default function PetDietPanel({ pet }: { pet: EnrichedPetProfile }) {
  const router = useRouter();
  const [selectingFoodId, setSelectingFoodId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleSelectFood(foodId: number) {
    setSelectingFoodId(foodId);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedFoodId: foodId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "ไม่สามารถเลือกสูตรอาหารได้");
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSelectingFoodId(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      {error && (
        <div className="rounded-xl border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Nutrition Formula Breakdown */}
      <div className="grid gap-6 rounded-xl border border-[#1f1b16]/10 bg-white p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="text-xs text-[#787065]">พลังงานเป้าหมายของ {pet.name}</div>
          <div className="mt-1 text-2xl font-medium text-[#1f1b16] tabular-nums">
            {pet.nutrition.merKcal} kcal/วัน (RER {pet.nutrition.rerKcal} kcal)
          </div>
          <p className="mt-1.5 text-xs text-[#575047]">{pet.nutrition.formulaExplanation}</p>
        </div>
        <div className="lg:col-span-5">
          <BcsScaleBar score={pet.bcsScore} />
        </div>
      </div>

      {/* Safe Food Comparison Table */}
      <div className="overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1b16]/10 px-6 py-4">
          <div>
            <h2 className="text-base font-medium text-[#1f1b16]">
              สูตรอาหารปลอดสารแพ้ ({pet.recommendedFoods.length} สูตร)
            </h2>
            <p className="text-xs text-[#787065] tabular-nums">
              เทียบงบ ฿{pet.monthlyBudgetThb.toLocaleString()}/เดือน
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1f1b16]/8 bg-[#f7f5f0] text-xs text-[#787065]">
                <th className="px-6 py-3 font-medium">แบรนด์และสูตรอาหาร</th>
                <th className="px-4 py-3 font-medium">การรับรอง</th>
                <th className="px-4 py-3 text-right font-medium">ตวงต่อมื้อ</th>
                <th className="px-4 py-3 text-right font-medium">1 ถุงกินได้</th>
                <th className="px-4 py-3 text-right font-medium">ต้นทุนต่อเดือน</th>
                <th className="px-4 py-3 text-right font-medium">เทียบงบ</th>
                <th className="px-6 py-3 text-right font-medium">สถานะแผนอาหาร</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1b16]/8">
              {pet.recommendedFoods.map((item) => {
                const isSelected = item.food.id === pet.selectedFoodId;
                return (
                  <tr key={item.food.id} className="hover:bg-[#f7f5f0]/60">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#1f1b16]">
                        {item.food.brand} · {item.food.name}
                      </div>
                      <div className="mt-0.5 text-xs text-[#787065] tabular-nums">
                        ถุงละ {item.food.bagSizeKg} กก. (฿{item.food.priceThb.toLocaleString()}) ·{" "}
                        {item.food.kcalPerKg} kcal/kg
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      {item.food.vetVerified ? (
                        <span className="inline-flex items-center gap-1.5 text-[#15803d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                          Vet Verified
                        </span>
                      ) : (
                        <span className="text-[#787065]">รอสัตวแพทย์ตรวจ</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-[#1f1b16] tabular-nums">
                      {item.gramsPerMeal} กรัม
                    </td>
                    <td className="px-4 py-4 text-right text-[#575047] tabular-nums">
                      {item.daysPerBag} วัน
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-[#1f1b16] tabular-nums">
                      ฿{item.monthlyCostThb.toLocaleString()}
                    </td>
                    <td
                      className={`px-4 py-4 text-right text-xs font-medium tabular-nums ${
                        item.withinBudget ? "text-[#15803d]" : "text-[#b45309]"
                      }`}
                    >
                      {item.withinBudget
                        ? `ประหยัด ฿${item.budgetDiffThb.toLocaleString()}`
                        : `เกินงบ ฿${Math.abs(item.budgetDiffThb).toLocaleString()}`}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isSelected ? (
                        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0f766e]/10 px-3 text-xs font-medium text-[#0f766e]">
                          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                          อาหารหลักปัจจุบัน
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={selectingFoodId === item.food.id}
                          onClick={() => handleSelectFood(item.food.id)}
                          className="inline-flex h-8 items-center rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1] disabled:opacity-50"
                        >
                          เลือกสูตรนี้
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excluded Allergenic Foods */}
      {pet.excludedFoods.length > 0 && (
        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-6">
          <h3 className="text-sm font-medium text-[#1f1b16]">
            สูตรที่ตัดออกเพราะไม่ปลอดภัย ({pet.excludedFoods.length} สูตร)
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pet.excludedFoods.map((rf) => (
              <div
                key={rf.food.id}
                className="rounded-lg border border-[#1f1b16]/8 bg-[#f7f5f0] p-3.5 text-xs"
              >
                <div className="font-medium text-[#575047]">
                  {rf.food.brand} · {rf.food.name}
                </div>
                <div className="mt-1 flex items-start gap-1.5 text-[#b91c1c]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b91c1c]" />
                  <span>{rf.reasons.join(" · ")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
