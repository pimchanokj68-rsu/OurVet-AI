"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Cat, Dog, LayoutGrid, Lock } from "lucide-react";
import BcsScaleBar from "@/components/BcsScaleBar";
import { BCS_DESCRIPTIONS } from "@/lib/constants";
import { calculatePetNutrition } from "@/lib/nutrition";

export default function GuestCalculatorClient({
  userRole = null,
}: {
  userRole?: "OWNER" | "VET" | "ADMIN" | null;
}) {
  const [species, setSpecies] = useState<"DOG" | "CAT">("DOG");
  const [weightKg, setWeightKg] = useState<number>(8.5);
  const [ageMonths, setAgeMonths] = useState<number>(24);
  const [bcsScore, setBcsScore] = useState<number>(5);
  const [isNeutered, setIsNeutered] = useState<boolean>(true);
  const [activityLevel, setActivityLevel] = useState<"LOW" | "MODERATE" | "HIGH">("MODERATE");
  const [mealsPerDay, setMealsPerDay] = useState<number>(2);

  const syntheticBirth = new Date();
  syntheticBirth.setMonth(syntheticBirth.getMonth() - ageMonths);

  const result = calculatePetNutrition({
    species,
    weightKg: Math.max(0.5, weightKg || 1),
    birthDate: syntheticBirth,
    bcsScore,
    isNeutered,
    activityLevel,
    mealsPerDay,
  });

  const estGramsDay = Math.round((result.merKcal / 3600) * 1000);
  const estGramsMeal = Math.round(estGramsDay / mealsPerDay);

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-[16px] border border-[#1f1b16]/10 bg-white p-6 lg:col-span-7">
          <p className="text-[12px] font-medium text-[#787065]">เครื่องคำนวณพลังงาน</p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-[#1f1b16]">
            คำนวณแคลอรี (RER / MER) และหุ่น BCS
          </h1>
          <p className="mt-1 text-[13px] text-[#575047]">
            ประเมินพลังงานต่อวันและปริมาณอาหารต่อมื้อเบื้องต้น
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">ชนิดสัตว์เลี้ยง</label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                {[
                  { value: "DOG", label: "สุนัข (Dog)", Icon: Dog },
                  { value: "CAT", label: "แมว (Cat)", Icon: Cat },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSpecies(opt.value as "DOG" | "CAT")}
                    className={`inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border text-[13px] font-medium transition-colors ${
                      species === opt.value
                        ? "border-[#0f766e] bg-[#0f766e]/8 text-[#0f766e]"
                        : "border-[#1f1b16]/15 bg-white text-[#575047] hover:bg-[#f7f5f0]"
                    }`}
                  >
                    <opt.Icon className="h-4 w-4" strokeWidth={1.5} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#575047]">น้ำหนักปัจจุบัน (กิโลกรัม)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="90"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="tabular-nums mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3.5 text-[14px] font-medium text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#575047]">ช่วงอายุโดยประมาณ</label>
                <select
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3.5 text-[13px] font-medium text-[#1f1b16]"
                >
                  <option value={4}>ลูกสัตว์วัยเด็ก (3 – 6 เดือน)</option>
                  <option value={9}>วัยรุ่นกำลังโต (7 – 11 เดือน)</option>
                  <option value={24}>โตเต็มวัย (1 – 6 ปี)</option>
                  <option value={100}>สัตว์เลี้ยงสูงวัย (8 ปีขึ้นไป)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[12px] font-medium text-[#575047]">สถานะการทำหมัน</label>
                <select
                  value={isNeutered ? "YES" : "NO"}
                  onChange={(e) => setIsNeutered(e.target.value === "YES")}
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
                >
                  <option value="YES">ทำหมันแล้ว</option>
                  <option value="NO">ยังไม่ทำหมัน</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#575047]">ระดับกิจกรรม</label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as "LOW" | "MODERATE" | "HIGH")}
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
                >
                  <option value="LOW">น้อย (เลี้ยงในบ้าน)</option>
                  <option value="MODERATE">ปานกลาง (เดินเล่นปกติ)</option>
                  <option value="HIGH">สูง (ออกกำลังหนัก)</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#575047]">จำนวนมื้อต่อวัน</label>
                <select
                  value={mealsPerDay}
                  onChange={(e) => setMealsPerDay(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
                >
                  <option value={1}>1 มื้อ / วัน</option>
                  <option value={2}>2 มื้อ / วัน</option>
                  <option value={3}>3 มื้อ / วัน</option>
                  <option value={4}>4 มื้อ / วัน</option>
                </select>
              </div>
            </div>

            <div className="rounded-[12px] border border-[#1f1b16]/10 bg-[#f7f5f0] p-4">
              <BcsScaleBar score={bcsScore} onSelect={setBcsScore} />
              <div className="mt-3 text-[12px]">
                <div className="font-medium text-[#1f1b16]">{BCS_DESCRIPTIONS[bcsScore].title}</div>
                <p className="mt-0.5 text-[#575047]">{BCS_DESCRIPTIONS[bcsScore].detail}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-[16px] border border-[#1f1b16]/10 bg-white p-6">
            <p className="text-[12px] font-medium text-[#787065]">ผลลัพธ์พลังงานที่เหมาะสมเฉพาะตัว</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[10px] bg-[#f7f5f0] p-4">
                <div className="text-[12px] text-[#787065]">พลังงานขณะพัก (RER)</div>
                <div className="tabular-nums mt-1 text-[24px] font-semibold text-[#1f1b16]">
                  {result.rerKcal} <span className="text-[12px] font-normal text-[#787065]">kcal</span>
                </div>
              </div>
              <div className="rounded-[10px] border border-[#0f766e]/25 bg-[#0f766e]/8 p-4">
                <div className="text-[12px] text-[#0f766e]">พลังงานต่อวันสุทธิ (MER)</div>
                <div className="tabular-nums mt-1 text-[24px] font-semibold text-[#0f766e]">
                  {result.merKcal} <span className="text-[12px] font-normal">kcal</span>
                </div>
              </div>
            </div>

            <p className="mt-3 rounded-[8px] bg-[#f7f5f0] p-3 text-[12px] text-[#575047]">
              <span className="font-medium text-[#1f1b16]">สมการคำนวณ:</span> {result.formulaExplanation}
            </p>

            <div className="mt-4 border-t border-[#1f1b16]/10 pt-4">
              <div className="text-[12px] font-medium text-[#575047]">
                ปริมาณอาหารเม็ดมาตรฐานโดยประมาณ (อ้างอิงที่ 3,600 kcal/kg)
              </div>
              <div className="tabular-nums mt-2 flex items-baseline justify-between rounded-[10px] bg-[#efeae1] px-4 py-3">
                <span className="text-[12px] text-[#575047]">ตวงอาหารรวมต่อวัน</span>
                <span className="text-[16px] font-semibold text-[#1f1b16]">
                  {estGramsDay} กรัม/วัน (มื้อละ {estGramsMeal} กรัม)
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#1f1b16]/10 bg-[#efeae1] p-6">
            <div className="flex items-center gap-2 text-[#575047]">
              {userRole ? (
                <LayoutGrid className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
              ) : (
                <Lock className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
              )}
              <span className="text-[12px] font-medium">
                {userRole === "OWNER"
                  ? "บัญชีเจ้าของสัตว์เลี้ยง"
                  : userRole === "VET" || userRole === "ADMIN"
                  ? "บัญชีเจ้าหน้าที่คลินิก"
                  : "สำหรับสมาชิก"}
              </span>
            </div>
            <h3 className="mt-2 text-[16px] font-semibold text-[#1f1b16]">
              {userRole === "VET" || userRole === "ADMIN"
                ? "ตรวจทานเคสลูกค้าและฐานข้อมูลสูตรอาหาร"
                : "คัดกรองสูตรอาหารปลอดสารแพ้และคุมงบรายเดือน"}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#575047]">
              {userRole === "OWNER"
                ? "ดูแผนอาหารเฉพาะตัว สมุดวัคซีน และส่งเคสให้สัตวแพทย์ตรวจได้ในหน้าสัตว์เลี้ยงของฉัน"
                : userRole === "VET"
                ? "กลับไปตรวจทานเคสและรับรองสูตรอาหารในหน้าตรวจเคส"
                : userRole === "ADMIN"
                ? "กลับไปตรวจทานเคสและอัปเดตสูตรอาหารในระบบหลังบ้าน"
                : "เข้าสู่ระบบเพื่อบันทึกโปรไฟล์ คัดกรองสารแพ้ และเปรียบเทียบงบรายเดือน"}
            </p>
            <Link
              href={
                userRole === "OWNER"
                  ? "/dashboard"
                  : userRole === "VET" || userRole === "ADMIN"
                  ? "/backoffice"
                  : "/login"
              }
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59]"
            >
              {userRole === "OWNER"
                ? "ดูสัตว์เลี้ยงของฉัน"
                : userRole === "VET"
                ? "เข้าหน้าตรวจเคส"
                : userRole === "ADMIN"
                ? "ไปที่ระบบหลังบ้าน"
                : "เข้าสู่ระบบ"}
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
