"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import BcsScaleBar from "@/components/BcsScaleBar";
import { getBangkokDateIso } from "@/lib/dateUtils";
import { EnrichedPetProfile } from "@/types/petWorkspace";

export type WorkspaceSectionKey =
  | "OVERVIEW"
  | "INFO"
  | "VACCINE"
  | "REMINDERS"
  | "DIET"
  | "SCAN";

export default function PetOverviewPanel({
  pet,
  onNavigateSection,
}: {
  pet: EnrichedPetProfile;
  onNavigateSection: (section: WorkspaceSectionKey) => void;
}) {
  const router = useRouter();
  const [remTitle, setRemTitle] = useState("");
  const [remDate, setRemDate] = useState(() => getBangkokDateIso());
  const [newWeight, setNewWeight] = useState<number>(pet.weightKg);
  const [newBcs, setNewBcs] = useState<number>(pet.bcsScore);
  const [actionError, setActionError] = useState("");

  const petId = pet.id;
  const petWeightKg = pet.weightKg;
  const petBcsScore = pet.bcsScore;

  useEffect(() => {
    setNewWeight(petWeightKg);
    setNewBcs(petBcsScore);
    setActionError("");
  }, [petId, petWeightKg, petBcsScore]);

  async function handleToggleReminder(reminderId: number, current: boolean) {
    setActionError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/reminders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminderId, isCompleted: !current }),
      });
      if (!res.ok) {
        setActionError("ไม่สามารถอัปเดตสถานะการแจ้งเตือนได้");
        return;
      }
      router.refresh();
    } catch {
      setActionError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    }
  }

  async function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remTitle.trim()) return;
    setActionError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "MEDICATION",
          title: remTitle.trim(),
          dueDate: remDate,
          timeLabel: "09:00",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "ไม่สามารถเพิ่มการแจ้งเตือนได้");
        return;
      }
      setRemTitle("");
      router.refresh();
    } catch {
      setActionError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    }
  }

  async function handleLogWeight(e: React.FormEvent) {
    e.preventDefault();
    setActionError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/weight`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weightKg: newWeight, bcsScore: newBcs }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || "ไม่สามารถบันทึกน้ำหนักได้");
        return;
      }
      router.refresh();
    } catch {
      setActionError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    }
  }

  const selectedFood =
    pet.recommendedFoods.find((r) => r.food.id === pet.selectedFoodId) || null;
  const activeFood = selectedFood || pet.recommendedFoods[0] || null;
  const lowestCostFood =
    pet.recommendedFoods.length > 0
      ? [...pet.recommendedFoods].sort((a, b) => a.monthlyCostThb - b.monthlyCostThb)[0]
      : null;

  const firstWeight = pet.weightLogs[0]?.weightKg ?? pet.weightKg;
  const weightDelta = Number((pet.weightKg - firstWeight).toFixed(1));
  const reviewedCases = pet.triageCases.filter((c) => c.vetStatus === "REVIEWED");

  const logs =
    pet.weightLogs.length > 0
      ? pet.weightLogs
      : [{ id: 0, weightKg: pet.weightKg, bcsScore: pet.bcsScore, recordedAt: "วันนี้" }];
  const chartWeights = logs.map((l) => l.weightKg);
  const minW = Math.min(...chartWeights, pet.breed.minWeightKg) - 0.8;
  const maxW = Math.max(...chartWeights, pet.breed.maxWeightKg) + 0.8;
  const rangeW = Math.max(1, maxW - minW);

  const svgPoints = logs.map((l, idx) => {
    const x = logs.length === 1 ? 300 : 48 + (idx / (logs.length - 1)) * 512;
    const y = 200 - ((l.weightKg - minW) / rangeW) * 150;
    return { ...l, x, y };
  });
  const polylinePoints = svgPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const bandTopY = 200 - ((pet.breed.maxWeightKg - minW) / rangeW) * 150;
  const bandBottomY = 200 - ((pet.breed.minWeightKg - minW) / rangeW) * 150;

  return (
    <div className="mt-6 space-y-6">
      {actionError && (
        <div className="rounded-xl border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
          {actionError}
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">พลังงานต่อวัน (MER)</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {pet.nutrition.merKcal} kcal
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            RER {pet.nutrition.rerKcal} kcal · BCS {pet.bcsScore}/9
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">ปริมาณตวงต่อมื้อ</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {activeFood ? `${activeFood.gramsPerMeal} กรัม` : "-"}
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            {pet.mealsPerDay} มื้อ/วัน ({activeFood ? activeFood.gramsPerDay : 0} กรัม/วัน)
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">
            {selectedFood ? "ค่าอาหารสูตรที่เลือก/เดือน" : "ค่าอาหารแนะนำ/เดือน"}
          </div>
          <div
            className={`mt-2 text-[28px] leading-none font-medium tabular-nums ${
              activeFood && pet.monthlyBudgetThb > 0 && activeFood.budgetDiffThb < 0
                ? "text-[#b45309]"
                : "text-[#0f766e]"
            }`}
          >
            {activeFood ? `฿${activeFood.monthlyCostThb.toLocaleString()}` : "-"}
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            {activeFood && pet.monthlyBudgetThb > 0
              ? activeFood.budgetDiffThb >= 0
                ? `ต่ำกว่างบ ฿${activeFood.budgetDiffThb.toLocaleString()}`
                : `เกินงบ ฿${Math.abs(activeFood.budgetDiffThb).toLocaleString()}${
                    lowestCostFood && lowestCostFood.food.id !== activeFood.food.id
                      ? ` · มีสูตรเริ่ม ฿${lowestCostFood.monthlyCostThb.toLocaleString()}`
                      : ""
                  }`
              : `งบ ฿${pet.monthlyBudgetThb.toLocaleString()}/เดือน`}
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">น้ำหนักล่าสุด</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {pet.weightKg} กก.
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            {weightDelta === 0
              ? `เกณฑ์สายพันธุ์ ${pet.breed.minWeightKg}–${pet.breed.maxWeightKg} กก.`
              : `${weightDelta > 0 ? "+" : ""}${weightDelta} กก. จากเริ่มต้น`}
          </div>
        </div>
      </div>

      {/* Main Weight Chart (8 cols) + Vet Review & Reminders (4 cols) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-[#1f1b16]/10 bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-medium text-[#1f1b16]">แนวโน้มน้ำหนัก</h2>
              <p className="mt-0.5 text-xs text-[#787065] tabular-nums">
                เกณฑ์สายพันธุ์ {pet.breed.nameTh}: {pet.breed.minWeightKg}–{pet.breed.maxWeightKg} กก.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection("DIET")}
              className="text-xs font-medium text-[#0f766e] transition-colors duration-150 hover:text-[#115e59]"
            >
              ดูแผนอาหาร →
            </button>
          </div>

          <div className="overflow-x-auto">
            <svg viewBox="0 0 600 240" className="h-[260px] w-full min-w-[440px]">
              <rect
                x="40"
                y={Math.max(20, bandTopY)}
                width="530"
                height={Math.max(12, bandBottomY - bandTopY)}
                fill="#0f766e"
                fillOpacity="0.06"
              />
              {[50, 100, 150, 200].map((gy) => (
                <line
                  key={gy}
                  x1="40"
                  y1={gy}
                  x2="570"
                  y2={gy}
                  stroke="#1f1b16"
                  strokeOpacity="0.08"
                  strokeDasharray="3 3"
                />
              ))}

              {svgPoints.length > 1 && (
                <polyline fill="none" stroke="#0f766e" strokeWidth="2" points={polylinePoints} />
              )}

              {svgPoints.map((pt) => (
                <g key={pt.id}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#0f766e" />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className="fill-[#1f1b16] text-[11px] font-medium tabular-nums"
                  >
                    {pt.weightKg} กก.
                  </text>
                  <text
                    x={pt.x}
                    y={224}
                    textAnchor="middle"
                    className="fill-[#787065] text-[11px] tabular-nums"
                  >
                    {pt.recordedAt}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid gap-6 border-t border-[#1f1b16]/8 pt-5 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-6">
              <BcsScaleBar score={pet.bcsScore} />
            </div>

            <form onSubmit={handleLogWeight} className="grid grid-cols-3 gap-2 sm:col-span-6">
              <div>
                <label className="block text-[11px] text-[#787065]">ชั่งน้ำหนักใหม่ (กก.)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 px-2.5 text-xs tabular-nums focus:border-[#0f766e] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#787065]">ระดับ BCS</label>
                <select
                  value={newBcs}
                  onChange={(e) => setNewBcs(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 px-2 text-xs tabular-nums focus:border-[#0f766e] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>
                      BCS {n}/9
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="h-9 w-full rounded-lg bg-[#1f1b16] px-3 text-xs font-medium text-[#f7f5f0] transition-colors duration-150 hover:bg-[#332d25]"
                >
                  บันทึกน้ำหนัก
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          {reviewedCases.length > 0 && (
            <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#15803d]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                <span>ความเห็นล่าสุดจากสัตวแพทย์</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#1f1b16]">
                {reviewedCases[0].vetReviewNote}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-[#787065]">
                <span>{reviewedCases[0].reviewedByName || "สัตวแพทย์ประจำระบบ"}</span>
                <button
                  type="button"
                  onClick={() => onNavigateSection("SCAN")}
                  className="text-[#0f766e] hover:underline"
                >
                  ดูรายละเอียดเคส
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[#1f1b16]">เตือนการดูแล</h2>
              <button
                type="button"
                onClick={() => onNavigateSection("REMINDERS")}
                className="text-xs font-medium text-[#0f766e] hover:underline"
              >
                ดูปฏิทิน →
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {pet.reminders.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleToggleReminder(r.id, r.isCompleted)}
                  className="flex w-full items-start gap-3 rounded-lg border border-[#1f1b16]/8 bg-[#f7f5f0]/60 p-3 text-left transition-colors duration-150 hover:bg-[#efeae1]"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      r.isCompleted
                        ? "border-[#0f766e] bg-[#0f766e] text-white"
                        : "border-[#1f1b16]/25 bg-white"
                    }`}
                  >
                    {r.isCompleted && <Check className="h-3 w-3" strokeWidth={2} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-xs font-medium ${
                        r.isCompleted ? "line-through text-[#787065]" : "text-[#1f1b16]"
                      }`}
                    >
                      {r.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#787065] tabular-nums">
                      กำหนด {r.dueDate} · เวลา {r.timeLabel} น.
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAddReminder}
              className="mt-4 space-y-2 border-t border-[#1f1b16]/8 pt-4"
            >
              <input
                type="text"
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="เพิ่มรายการเตือน เช่น ป้อนยาป้องกันเห็บหมัด"
                className="h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-xs focus:border-[#0f766e] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={remDate}
                  onChange={(e) => setRemDate(e.target.value)}
                  className="h-9 rounded-lg border border-[#1f1b16]/15 bg-white px-2.5 text-xs tabular-nums focus:border-[#0f766e] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#0f766e] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
                >
                  เพิ่มแจ้งเตือน
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
