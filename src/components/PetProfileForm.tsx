"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Cat, Dog, Save } from "lucide-react";
import BcsScaleBar from "@/components/BcsScaleBar";
import { ALLERGEN_OPTIONS, CONDITION_OPTIONS } from "@/lib/constants";
import { getBangkokDateIso } from "@/lib/dateUtils";

export interface BreedSelectOption {
  id: number;
  species: "DOG" | "CAT";
  nameTh: string;
  nameEn: string;
}

export interface PetFormInitialData {
  id?: number;
  name: string;
  species: "DOG" | "CAT";
  breedId: number;
  gender: string;
  birthDate: string;
  weightKg: number;
  bcsScore: number;
  isNeutered: boolean;
  activityLevel: "LOW" | "MODERATE" | "HIGH";
  mealsPerDay: number;
  allergies: string[];
  chronicConditions: string[];
  monthlyBudgetThb: number;
  avatarEmoji: string;
  notes: string;
}

function getDefaultBirthDateIso() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 2);
  return getBangkokDateIso(d);
}

export default function PetProfileForm({
  breeds,
  initialData,
  mode,
}: {
  breeds: BreedSelectOption[];
  initialData?: PetFormInitialData;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const defaultDogBreed = breeds.find((b) => b.species === "DOG")?.id || breeds[0]?.id || 1;

  const [name, setName] = useState(initialData?.name || "");
  const [species, setSpecies] = useState<"DOG" | "CAT">(initialData?.species || "DOG");
  const [breedId, setBreedId] = useState<number>(initialData?.breedId || defaultDogBreed);
  const [gender, setGender] = useState(initialData?.gender || "MALE");
  const [birthDate, setBirthDate] = useState(
    () => initialData?.birthDate || getDefaultBirthDateIso()
  );
  const [weightKg, setWeightKg] = useState<number>(initialData?.weightKg || 5.0);
  const [bcsScore, setBcsScore] = useState<number>(initialData?.bcsScore || 5);
  const [isNeutered, setIsNeutered] = useState<boolean>(initialData?.isNeutered ?? true);
  const [activityLevel, setActivityLevel] = useState<"LOW" | "MODERATE" | "HIGH">(
    initialData?.activityLevel || "MODERATE"
  );
  const [mealsPerDay, setMealsPerDay] = useState<number>(initialData?.mealsPerDay || 2);
  const [allergies, setAllergies] = useState<string[]>(initialData?.allergies || []);
  const [chronicConditions, setChronicConditions] = useState<string[]>(
    initialData?.chronicConditions || []
  );
  const [monthlyBudgetThb, setMonthlyBudgetThb] = useState<number>(
    initialData?.monthlyBudgetThb || 1200
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const speciesBreeds = breeds.filter((b) => b.species === species);

  function toggleArrayValue(list: string[], val: string, setter: (next: string[]) => void) {
    if (list.includes(val)) setter(list.filter((x) => x !== val));
    else setter([...list, val]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = mode === "edit" && initialData?.id ? `/api/pets/${initialData.id}` : "/api/pets";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          species,
          breedId,
          gender,
          birthDate,
          weightKg,
          bcsScore,
          isNeutered,
          activityLevel,
          mealsPerDay,
          allergies,
          chronicConditions,
          monthlyBudgetThb,
          avatarEmoji: species,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "บันทึกข้อมูลไม่สำเร็จ");
        setLoading(false);
        return;
      }
      router.push(data.pet?.id ? `/dashboard?pet=${data.pet.id}` : "/dashboard");
      router.refresh();
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#1f1b16]/10 bg-white p-6 sm:p-8"
    >
      {error && (
        <div className="rounded-xl border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-4 py-3 text-xs font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Species & Name */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#575047]">ชนิดสัตว์เลี้ยง</label>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {(
              [
                { key: "DOG", label: "สุนัข", icon: Dog },
                { key: "CAT", label: "แมว", icon: Cat },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = species === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSpecies(item.key);
                    const firstMatch = breeds.find((b) => b.species === item.key);
                    if (firstMatch) setBreedId(firstMatch.id);
                  }}
                  className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "border-[#0f766e] bg-[#0f766e]/8 text-[#0f766e]"
                      : "border-[#1f1b16]/12 bg-[#f7f5f0] text-[#575047] hover:bg-[#efeae1] hover:text-[#1f1b16]"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">ชื่อสัตว์เลี้ยง</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="เช่น น้องโมจิ, น้องกะทิ"
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Breed, Gender, BirthDate */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[#575047]">
            สายพันธุ์ (เชื่อมฐานข้อมูลโรคเสี่ยง)
          </label>
          <select
            value={breedId}
            onChange={(e) => setBreedId(Number(e.target.value))}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          >
            {speciesBreeds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nameTh} ({b.nameEn})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">เพศ</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          >
            <option value="MALE">เพศผู้ (Male)</option>
            <option value="FEMALE">เพศเมีย (Female)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">
            วันเกิด (หรือวันเกิดโดยประมาณ)
          </label>
          <input
            type="date"
            required
            max={getBangkokDateIso()}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Weight, Neutered, Activity, Meals */}
      <div className="grid gap-4 border-t border-[#1f1b16]/8 pt-5 sm:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[#575047]">น้ำหนักตัว (กก.)</label>
          <input
            type="number"
            step="0.1"
            min="0.2"
            max="150"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm font-medium text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">สถานะทำหมัน</label>
          <select
            value={isNeutered ? "YES" : "NO"}
            onChange={(e) => setIsNeutered(e.target.value === "YES")}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          >
            <option value="YES">ทำหมันแล้ว</option>
            <option value="NO">ยังไม่ทำหมัน</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">ระดับกิจกรรม</label>
          <select
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value as "LOW" | "MODERATE" | "HIGH")}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          >
            <option value="LOW">น้อย (เลี้ยงในบ้าน)</option>
            <option value="MODERATE">ปานกลาง (เดินเล่นทุกวัน)</option>
            <option value="HIGH">สูง (ออกกำลังกายประจำ)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">จำนวนมื้อต่อวัน</label>
          <select
            value={mealsPerDay}
            onChange={(e) => setMealsPerDay(Number(e.target.value))}
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          >
            <option value={1}>1 มื้อ/วัน</option>
            <option value={2}>2 มื้อ/วัน</option>
            <option value={3}>3 มื้อ/วัน</option>
            <option value={4}>4 มื้อ/วัน</option>
          </select>
        </div>
      </div>

      {/* Clinical BCS 1-9 Ruler */}
      <div className="rounded-xl border border-[#1f1b16]/10 bg-[#f7f5f0] p-4">
        <BcsScaleBar score={bcsScore} onSelect={setBcsScore} compact />
      </div>

      {/* Allergies Multi-select */}
      <div>
        <label className="block text-xs font-medium text-[#575047]">
          ประวัติแพ้อาหาร / สารก่อภูมิแพ้ที่ต้องคัดออกอัตโนมัติ (เลือกได้หลายข้อ)
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ALLERGEN_OPTIONS.map((item) => {
            const active = allergies.includes(item.value);
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => toggleArrayValue(allergies, item.value, setAllergies)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#b91c1c] text-white"
                    : "bg-[#efeae1] text-[#575047] hover:text-[#1f1b16]"
                }`}
              >
                {item.labelTh}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronic Conditions Multi-select */}
      <div>
        <label className="block text-xs font-medium text-[#575047]">
          โรคประจำตัว หรือเป้าหมายการดูแลพิเศษ (เลือกได้หลายข้อ)
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CONDITION_OPTIONS.map((item) => {
            const active = chronicConditions.includes(item.value);
            return (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  toggleArrayValue(chronicConditions, item.value, setChronicConditions)
                }
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#0f766e] text-white"
                    : "bg-[#efeae1] text-[#575047] hover:text-[#1f1b16]"
                }`}
              >
                {item.labelTh}
              </button>
            );
          })}
        </div>
      </div>

      {/* Monthly Budget & Notes */}
      <div className="grid gap-4 border-t border-[#1f1b16]/8 pt-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#575047]">
            งบค่าอาหารต่อเดือน (บาท/เดือน)
          </label>
          <input
            type="number"
            step="50"
            min="200"
            max="100000"
            required
            value={monthlyBudgetThb}
            onChange={(e) => setMonthlyBudgetThb(Number(e.target.value))}
            className="tabular-nums mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3.5 text-sm font-medium text-[#0f766e] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#575047]">หมายเหตุเพิ่มเติม (ถ้ามี)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="เช่น เลี้ยงระบบปิด กินยาก เคยผ่าตัดสะบ้า"
            className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-[#1f1b16]/8 pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="h-10 rounded-lg border border-[#1f1b16]/15 bg-white px-5 text-sm font-medium text-[#575047] transition-colors duration-150 hover:bg-[#f7f5f0] hover:text-[#1f1b16]"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0f766e] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] disabled:opacity-50"
        >
          <Save className="h-4 w-4" strokeWidth={1.5} />
          <span>{loading ? "กำลังบันทึก..." : "บันทึกโปรไฟล์สัตว์เลี้ยง"}</span>
        </button>
      </div>
    </form>
  );
}
