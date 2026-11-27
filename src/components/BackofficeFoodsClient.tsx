"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Cat, Dog, Lock, Plus, Trash2 } from "lucide-react";
import { ALLERGEN_LABEL_MAP, ALLERGEN_OPTIONS, CONDITION_OPTIONS } from "@/lib/constants";

export interface BackofficeFoodItem {
  id: number;
  brand: string;
  name: string;
  species: "DOG" | "CAT";
  lifeStage: string;
  foodType: string;
  kcalPerKg: number;
  proteinPct: number;
  fatPct: number;
  fiberPct: number;
  bagSizeKg: number;
  priceThb: number;
  allergens: string[];
  suitableConditions: string[];
  highlights: string;
  vetVerified: boolean;
  vetClinicalNote: string | null;
  verifiedByName: string | null;
}

export default function BackofficeFoodsClient({
  foods,
  currentRole,
}: {
  foods: BackofficeFoodItem[];
  currentRole: "VET" | "ADMIN";
}) {
  const router = useRouter();
  const isVet = currentRole === "VET";
  const isAdmin = currentRole === "ADMIN";

  const [showAddForm, setShowAddForm] = useState(false);
  const [brand, setBrand] = useState("");
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<"DOG" | "CAT">("DOG");
  const [lifeStage, setLifeStage] = useState("ADULT");
  const [kcalPerKg, setKcalPerKg] = useState(3600);
  const [proteinPct, setProteinPct] = useState(26);
  const fatPct = 14;
  const [bagSizeKg, setBagSizeKg] = useState(3.0);
  const [priceThb, setPriceThb] = useState(750);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [suitableConditions, setSuitableConditions] = useState<string[]>([]);
  const [highlights, setHighlights] = useState("");

  const [notesDraft, setNotesDraft] = useState<Record<number, string>>(
    Object.fromEntries(foods.map((f) => [f.id, f.vetClinicalNote || ""]))
  );
  const [priceDraft, setPriceDraft] = useState<Record<number, number>>(
    Object.fromEntries(foods.map((f) => [f.id, f.priceThb]))
  );
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ id: number; ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setNotesDraft(Object.fromEntries(foods.map((f) => [f.id, f.vetClinicalNote || ""])));
    setPriceDraft(Object.fromEntries(foods.map((f) => [f.id, f.priceThb])));
  }, [foods]);

  function toggleItem(list: string[], val: string, setter: (v: string[]) => void) {
    if (list.includes(val)) setter(list.filter((x) => x !== val));
    else setter([...list, val]);
  }

  async function handleCreateFood(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch("/api/backoffice/foods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          name,
          species,
          lifeStage,
          foodType: "DRY",
          kcalPerKg,
          proteinPct,
          fatPct,
          fiberPct: 4.0,
          bagSizeKg,
          priceThb,
          allergens,
          suitableConditions,
          highlights,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ id: 0, ok: false, text: data.error || "ไม่สามารถเพิ่มรายการอาหารได้" });
        return;
      }
      setShowAddForm(false);
      setBrand("");
      setName("");
      setHighlights("");
      router.refresh();
    } catch {
      setFeedback({ id: 0, ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    }
  }

  async function handleVetVerifyUpdate(food: BackofficeFoodItem, nextVerified: boolean) {
    setBusyId(food.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/foods/${food.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "VET_VERIFY",
          vetVerified: nextVerified,
          vetClinicalNote: notesDraft[food.id] ?? food.vetClinicalNote ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ id: food.id, ok: false, text: data.error || "บันทึกไม่สำเร็จ" });
        return;
      }
      setFeedback({
        id: food.id,
        ok: true,
        text:
          nextVerified === food.vetVerified
            ? "บันทึกหมายเหตุทางคลินิกเรียบร้อยแล้ว"
            : nextVerified
            ? "อนุมัติป้ายรับรอง Vet Verified เรียบร้อยแล้ว"
            : "ถอนป้ายรับรอง Vet Verified เรียบร้อยแล้ว",
      });
      router.refresh();
    } catch {
      setFeedback({ id: food.id, ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdminUpdatePrice(food: BackofficeFoodItem) {
    setBusyId(food.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/foods/${food.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "CATALOG_UPDATE",
          brand: food.brand,
          name: food.name,
          species: food.species,
          lifeStage: food.lifeStage,
          foodType: food.foodType,
          kcalPerKg: food.kcalPerKg,
          proteinPct: food.proteinPct,
          fatPct: food.fatPct,
          fiberPct: food.fiberPct,
          bagSizeKg: food.bagSizeKg,
          priceThb: priceDraft[food.id] ?? food.priceThb,
          highlights: food.highlights,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ id: food.id, ok: false, text: data.error || "อัปเดตราคาไม่สำเร็จ" });
        return;
      }
      setFeedback({ id: food.id, ok: true, text: "อัปเดตราคาสินค้าเรียบร้อยแล้ว" });
      router.refresh();
    } catch {
      setFeedback({ id: food.id, ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteFood(id: number) {
    if (!confirm("ยืนยันการลบรายการสินค้าอาหารนี้ออกจากฐานข้อมูล?")) return;
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/foods/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ id, ok: false, text: data.error || "ลบสินค้าไม่สำเร็จ" });
        return;
      }
      router.refresh();
    } catch {
      setFeedback({ id, ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#787065]">
            {isVet ? "การรับรองสูตรอาหารทางคลินิก" : "การจัดการแคตตาล็อกอาหารและราคาตลาด"}
          </p>
          <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[#1f1b16]">
            {isVet
              ? "ตรวจสอบส่วนผสม สารก่อภูมิแพ้ และรับรองสูตรอาหาร"
              : "จัดการรายการอาหารสัตว์และราคาตลาด"}
          </h1>
          <p className="mt-1 text-[13px] text-[#575047]">
            เชื่อมต่อตรงกับเครื่องคำนวณกรัมต่อมื้อและงบรายเดือนของเจ้าของสัตว์เลี้ยงในหน้าบ้าน
          </p>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            เพิ่มสูตรอาหารใหม่
          </button>
        ) : (
          <span className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#1f1b16]/10 bg-[#efeae1] px-3.5 text-[12px] font-medium text-[#575047]">
            <Lock className="h-3.5 w-3.5 text-[#787065]" strokeWidth={1.5} />
            การเพิ่มหรือลบสินค้าสงวนสิทธิ์เฉพาะ Admin
          </span>
        )}
      </div>

      {isAdmin && showAddForm && (
        <form
          onSubmit={handleCreateFood}
          className="space-y-4 rounded-[14px] border border-[#1f1b16]/10 bg-white p-6"
        >
          <h3 className="text-[15px] font-semibold text-[#1f1b16]">
            เพิ่มสูตรอาหารใหม่เข้าสู่ระบบ (เริ่มต้นสถานะรอสัตวแพทย์ตรวจสอบ)
          </h3>
          {feedback && feedback.id === 0 && (
            <div
              className={`rounded-[8px] px-3 py-2 text-[12px] font-medium ${
                feedback.ok
                  ? "bg-[#15803d]/10 text-[#15803d]"
                  : "bg-[#b91c1c]/10 text-[#b91c1c]"
              }`}
            >
              {feedback.text}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="แบรนด์ เช่น Kaniva"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="ชื่อสูตรอาหาร"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none sm:col-span-2"
            />
            <select
              value={species}
              onChange={(e) => setSpecies(e.target.value as "DOG" | "CAT")}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            >
              <option value="DOG">สุนัข (Dog)</option>
              <option value="CAT">แมว (Cat)</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            <div>
              <label className="text-[12px] font-medium text-[#575047]">ช่วงวัย</label>
              <select
                value={lifeStage}
                onChange={(e) => setLifeStage(e.target.value)}
                className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              >
                <option value="JUNIOR">วัยเด็ก</option>
                <option value="ADULT">โตเต็มวัย</option>
                <option value="SENIOR">สูงวัย</option>
                <option value="ALL_STAGES">ทุกช่วงวัย</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#575047]">พลังงาน (kcal/kg)</label>
              <input
                type="number"
                value={kcalPerKg}
                onChange={(e) => setKcalPerKg(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#575047]">โปรตีน (%)</label>
              <input
                type="number"
                step="0.5"
                value={proteinPct}
                onChange={(e) => setProteinPct(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#575047]">ขนาดถุง (กก.)</label>
              <input
                type="number"
                step="0.1"
                value={bagSizeKg}
                onChange={(e) => setBagSizeKg(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#575047]">ราคาตลาด (บาท)</label>
              <input
                type="number"
                value={priceThb}
                onChange={(e) => setPriceThb(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[#575047]">สารก่อภูมิแพ้ที่มีในสูตรนี้</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ALLERGEN_OPTIONS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => toggleItem(allergens, a.value, setAllergens)}
                  className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    allergens.includes(a.value)
                      ? "bg-[#b91c1c] text-white"
                      : "bg-[#efeae1] text-[#575047]"
                  }`}
                >
                  {a.labelTh}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[#575047]">ภาวะสุขภาพที่สูตรนี้ตอบโจทย์</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {CONDITION_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() =>
                    toggleItem(suitableConditions, c.value, setSuitableConditions)
                  }
                  className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    suitableConditions.includes(c.value)
                      ? "bg-[#0f766e] text-white"
                      : "bg-[#efeae1] text-[#575047]"
                  }`}
                >
                  {c.labelTh}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            required
            placeholder="จุดเด่นทางโภชนาการของสูตรอาหาร"
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            className="h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="h-9 rounded-[8px] border border-[#1f1b16]/15 px-4 text-[13px] font-medium text-[#575047]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-9 rounded-[8px] bg-[#0f766e] px-5 text-[13px] font-medium text-white hover:bg-[#115e59]"
            >
              บันทึกสินค้าใหม่
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {foods.map((food) => (
          <div
            key={food.id}
            className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5"
          >
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#efeae1] px-2 py-0.5 text-[12px] font-medium text-[#1f1b16]">
                    {food.species === "DOG" ? (
                      <Dog className="h-3.5 w-3.5 text-[#575047]" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-3.5 w-3.5 text-[#575047]" strokeWidth={1.5} />
                    )}
                    {food.species === "DOG" ? "สุนัข" : "แมว"}
                  </span>
                  <span className="text-[15px] font-semibold text-[#1f1b16]">
                    {food.brand} — {food.name}
                  </span>
                  {food.vetVerified ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#0f766e]/20 bg-[#0f766e]/8 px-2.5 py-0.5 text-[12px] font-medium text-[#0f766e]">
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Vet Verified {food.verifiedByName ? `(${food.verifiedByName})` : ""}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#b45309]/10 px-2.5 py-0.5 text-[12px] font-medium text-[#b45309]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#b45309]" />
                      รอสัตวแพทย์รับรอง
                    </span>
                  )}
                </div>

                <p className="text-[13px] text-[#575047]">{food.highlights}</p>

                <div className="tabular-nums flex flex-wrap gap-4 text-[12px] text-[#787065]">
                  <span>
                    พลังงาน <strong className="font-medium text-[#1f1b16]">{food.kcalPerKg.toLocaleString()} kcal/kg</strong>
                  </span>
                  <span>
                    โปรตีน {food.proteinPct}% · ไขมัน {food.fatPct}%
                  </span>
                  <span>
                    ขนาดถุง <strong className="font-medium text-[#1f1b16]">{food.bagSizeKg} กก.</strong>
                  </span>
                  <span>
                    ราคาปัจจุบัน <strong className="font-semibold text-[#0f766e]">฿{food.priceThb.toLocaleString()}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {food.allergens.length === 0 ? (
                    <span className="rounded-[6px] bg-[#15803d]/10 px-2 py-0.5 text-[11px] font-medium text-[#15803d]">
                      ปราศจากสารก่อภูมิแพ้หลัก
                    </span>
                  ) : (
                    food.allergens.map((a) => (
                      <span
                        key={a}
                        className="rounded-[6px] bg-[#b91c1c]/8 px-2 py-0.5 text-[11px] font-medium text-[#b91c1c]"
                      >
                        มีส่วนผสม: {ALLERGEN_LABEL_MAP[a] || a}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="w-full shrink-0 rounded-[10px] border border-[#1f1b16]/10 bg-[#f7f5f0] p-4 lg:w-96">
                {isVet ? (
                  <div className="space-y-2.5">
                    <div className="text-[12px] font-medium text-[#1f1b16]">
                      การรับรองทางคลินิก (สิทธิ์เฉพาะสัตวแพทย์)
                    </div>
                    <input
                      type="text"
                      value={notesDraft[food.id] ?? ""}
                      onChange={(e) =>
                        setNotesDraft({ ...notesDraft, [food.id]: e.target.value })
                      }
                      placeholder="ระบุความเห็นทางคลินิกหรือข้อควรระวัง"
                      className="h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-white px-3 text-[12px] text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
                    />
                    {food.vetVerified ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === food.id}
                          onClick={() => handleVetVerifyUpdate(food, true)}
                          className="h-9 flex-1 rounded-[8px] bg-[#0f766e] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#115e59] disabled:opacity-50"
                        >
                          บันทึกหมายเหตุแพทย์
                        </button>
                        <button
                          type="button"
                          disabled={busyId === food.id}
                          onClick={() => handleVetVerifyUpdate(food, false)}
                          className="h-9 rounded-[8px] border border-[#b91c1c]/25 bg-white px-3 text-[12px] font-medium text-[#b91c1c] transition-colors hover:bg-[#b91c1c]/8 disabled:opacity-50"
                        >
                          ถอนป้ายรับรอง
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === food.id}
                        onClick={() => handleVetVerifyUpdate(food, true)}
                        className="h-9 w-full rounded-[8px] bg-[#0f766e] text-[12px] font-medium text-white transition-colors hover:bg-[#115e59] disabled:opacity-50"
                      >
                        อนุมัติรับรอง Vet Verified
                      </button>
                    )}
                    {feedback && feedback.id === food.id && (
                      <p
                        className={`text-[11px] font-medium ${
                          feedback.ok ? "text-[#15803d]" : "text-[#b91c1c]"
                        }`}
                      >
                        {feedback.text}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[12px] font-medium text-[#1f1b16]">
                      จัดการราคาตลาดและรายการสินค้า (สิทธิ์เฉพาะ Admin)
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={priceDraft[food.id] ?? food.priceThb}
                        onChange={(e) =>
                          setPriceDraft({
                            ...priceDraft,
                            [food.id]: Number(e.target.value),
                          })
                        }
                        className="tabular-nums h-9 w-28 rounded-[8px] border border-[#1f1b16]/15 bg-white px-3 text-[13px] font-medium text-[#1f1b16]"
                      />
                      <button
                        type="button"
                        disabled={busyId === food.id}
                        onClick={() => handleAdminUpdatePrice(food)}
                        className="h-9 rounded-[8px] bg-[#0f766e] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#115e59]"
                      >
                        อัปเดตราคา (บาท)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFood(food.id)}
                        className="ml-auto flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#b91c1c]/20 bg-white text-[#b91c1c] transition-colors hover:bg-[#b91c1c]/8"
                        title="ลบสินค้า"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#787065]">
                      <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      ป้ายรับรอง Vet Verified สงวนสิทธิ์ให้สัตวแพทย์เท่านั้น
                    </div>
                    {feedback && feedback.id === food.id && (
                      <p
                        className={`text-[11px] font-medium ${
                          feedback.ok ? "text-[#15803d]" : "text-[#b91c1c]"
                        }`}
                      >
                        {feedback.text}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
