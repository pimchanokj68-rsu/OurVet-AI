"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Cat, Dog, Lock, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { GeneticRiskItem } from "@/lib/constants";

interface BreedRow {
  id: number;
  species: "DOG" | "CAT";
  nameTh: string;
  nameEn: string;
  sizeCategory: string;
  minWeightKg: number;
  maxWeightKg: number;
  lifespanYears: string;
  overview: string;
  nutritionNote: string;
  risks: GeneticRiskItem[];
  checklist: string[];
  petCount: number;
}

const SIZE_LABEL: Record<string, string> = {
  SMALL: "พันธุ์เล็ก",
  MEDIUM: "พันธุ์กลาง",
  LARGE: "พันธุ์ใหญ่",
};

export default function BackofficeBreedsClient({
  breeds,
  currentRole,
}: {
  breeds: BreedRow[];
  currentRole: "VET" | "ADMIN";
}) {
  const router = useRouter();
  const isAdmin = currentRole === "ADMIN";

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [species, setSpecies] = useState<"DOG" | "CAT">("DOG");
  const [nameTh, setNameTh] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [sizeCategory, setSizeCategory] = useState("MEDIUM");
  const [minWeightKg, setMinWeightKg] = useState(4);
  const [maxWeightKg, setMaxWeightKg] = useState(10);
  const [lifespanYears, setLifespanYears] = useState("12 - 15 ปี");
  const [overview, setOverview] = useState("");
  const [nutritionNote, setNutritionNote] = useState("");
  const [riskName, setRiskName] = useState("");
  const [riskSeverity, setRiskSeverity] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [riskSymptoms, setRiskSymptoms] = useState("");
  const [riskPrevention, setRiskPrevention] = useState("");
  const [extraRisks, setExtraRisks] = useState<GeneticRiskItem[]>([]);
  const [checklist, setChecklist] = useState<string[]>([
    "ตรวจสุขภาพและควบคุมน้ำหนักตามเกณฑ์มาตรฐานสายพันธุ์",
  ]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function resetForm() {
    setEditingId(null);
    setSpecies("DOG");
    setNameTh("");
    setNameEn("");
    setSizeCategory("MEDIUM");
    setMinWeightKg(4);
    setMaxWeightKg(10);
    setLifespanYears("12 - 15 ปี");
    setOverview("");
    setNutritionNote("");
    setRiskName("");
    setRiskSeverity("HIGH");
    setRiskSymptoms("");
    setRiskPrevention("");
    setExtraRisks([]);
    setChecklist(["ตรวจสุขภาพและควบคุมน้ำหนักตามเกณฑ์มาตรฐานสายพันธุ์"]);
  }

  function openCreate() {
    resetForm();
    setFeedback(null);
    setFormOpen(true);
  }

  function openEdit(b: BreedRow) {
    setEditingId(b.id);
    setSpecies(b.species);
    setNameTh(b.nameTh);
    setNameEn(b.nameEn);
    setSizeCategory(b.sizeCategory);
    setMinWeightKg(b.minWeightKg);
    setMaxWeightKg(b.maxWeightKg);
    setLifespanYears(b.lifespanYears);
    setOverview(b.overview);
    setNutritionNote(b.nutritionNote);
    const primaryRisk = b.risks[0];
    setRiskName(primaryRisk?.name || "");
    setRiskSeverity(
      primaryRisk?.severity === "LOW" || primaryRisk?.severity === "MEDIUM"
        ? primaryRisk.severity
        : "HIGH"
    );
    setRiskSymptoms(primaryRisk?.symptoms || "");
    setRiskPrevention(primaryRisk?.prevention || "");
    setExtraRisks(b.risks.slice(1));
    setChecklist(
      b.checklist.length > 0
        ? b.checklist
        : ["ตรวจสุขภาพและควบคุมน้ำหนักตามเกณฑ์มาตรฐานสายพันธุ์"]
    );
    setFeedback(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const geneticRisks: GeneticRiskItem[] = [];
    if (riskName.trim()) {
      geneticRisks.push({
        name: riskName.trim(),
        severity: riskSeverity,
        symptoms: riskSymptoms.trim() || "สังเกตอาการผิดปกติเรื้อรัง",
        prevention: riskPrevention.trim() || "ตรวจสุขภาพประจำปีกับสัตวแพทย์",
      });
    }
    geneticRisks.push(...extraRisks);

    try {
      const url = editingId ? `/api/backoffice/breeds/${editingId}` : "/api/backoffice/breeds";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species,
          nameTh,
          nameEn,
          sizeCategory,
          minWeightKg,
          maxWeightKg,
          lifespanYears,
          overview,
          nutritionNote,
          geneticRisks,
          careChecklist: checklist,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "บันทึกข้อมูลสายพันธุ์ไม่สำเร็จ" });
        return;
      }

      setFormOpen(false);
      resetForm();
      setFeedback({
        ok: true,
        text: editingId ? "อัปเดตข้อมูลสายพันธุ์เรียบร้อยแล้ว" : "เพิ่มสายพันธุ์ใหม่เรียบร้อยแล้ว",
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, label: string) {
    if (!confirm(`ยืนยันการลบสายพันธุ์ "${label}" ออกจากระบบ?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/breeds/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "ไม่สามารถลบสายพันธุ์ได้" });
        return;
      }
      setFeedback({ ok: true, text: `ลบสายพันธุ์ "${label}" เรียบร้อยแล้ว` });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#787065]">ข้อมูลหลักทางสัตวแพทย์</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1f1b16]">
            ฐานข้อมูลสายพันธุ์และโรคเสี่ยงทางพันธุกรรม
          </h1>
          <p className="mt-1 text-xs text-[#575047]">
            สัตวแพทย์และแอดมินสามารถเพิ่มหรือแก้ไขข้อมูลสายพันธุ์ได้ สิทธิ์การลบจำกัดเฉพาะแอดมิน
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span>เพิ่มสายพันธุ์ใหม่</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.ok
              ? "border-[#15803d]/25 bg-[#15803d]/8 text-[#15803d]"
              : "border-[#b91c1c]/20 bg-[#b91c1c]/8 text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#0f766e]/30 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-[#1f1b16]/8 pb-3">
            <h2 className="text-sm font-semibold text-[#1f1b16]">
              {editingId ? `แก้ไขข้อมูลสายพันธุ์: ${nameTh}` : "เพิ่มสายพันธุ์ใหม่"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#787065] hover:bg-[#f7f5f0] hover:text-[#1f1b16]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ชนิดสัตว์</label>
              <select
                value={species}
                onChange={(e) => setSpecies(e.target.value as "DOG" | "CAT")}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-xs text-[#1f1b16]"
              >
                <option value="DOG">สุนัข (DOG)</option>
                <option value="CAT">แมว (CAT)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ชื่อสายพันธุ์ (ไทย)</label>
              <input
                type="text"
                required
                placeholder="เช่น ชิบะ อินุ"
                value={nameTh}
                onChange={(e) => setNameTh(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ชื่อสายพันธุ์ (อังกฤษ)</label>
              <input
                type="text"
                required
                placeholder="เช่น Shiba Inu"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ขนาดสายพันธุ์</label>
              <select
                value={sizeCategory}
                onChange={(e) => setSizeCategory(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-xs text-[#1f1b16]"
              >
                <option value="SMALL">พันธุ์เล็ก (SMALL)</option>
                <option value="MEDIUM">พันธุ์กลาง (MEDIUM)</option>
                <option value="LARGE">พันธุ์ใหญ่ (LARGE)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">น้ำหนักต่ำสุด (กก.)</label>
              <input
                type="number"
                step="0.1"
                min="0.2"
                value={minWeightKg}
                onChange={(e) => setMinWeightKg(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">น้ำหนักสูงสุด (กก.)</label>
              <input
                type="number"
                step="0.1"
                min="0.2"
                value={maxWeightKg}
                onChange={(e) => setMaxWeightKg(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">อายุขัยเฉลี่ย</label>
              <input
                type="text"
                value={lifespanYears}
                onChange={(e) => setLifespanYears(e.target.value)}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#575047]">ภาพรวมสายพันธุ์</label>
            <input
              type="text"
              required
              placeholder="ลักษณะโครงสร้างและสุขภาพทั่วไปของสายพันธุ์"
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#575047]">คำแนะนำโภชนาการเฉพาะสายพันธุ์</label>
            <input
              type="text"
              required
              placeholder="แนวทางการเลือกอาหารและสารอาหารสำคัญ"
              value={nutritionNote}
              onChange={(e) => setNutritionNote(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-3 rounded-lg border border-[#1f1b16]/8 bg-[#f7f5f0] p-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">โรคเสี่ยงพันธุกรรมหลัก</label>
              <input
                type="text"
                placeholder="ชื่อโรคเสี่ยง"
                value={riskName}
                onChange={(e) => setRiskName(e.target.value)}
                className="mt-1 h-8 w-full rounded-md border border-[#1f1b16]/15 bg-white px-2.5 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">อาการสังเกต</label>
              <input
                type="text"
                placeholder="อาการเตือนเบื้องต้น"
                value={riskSymptoms}
                onChange={(e) => setRiskSymptoms(e.target.value)}
                className="mt-1 h-8 w-full rounded-md border border-[#1f1b16]/15 bg-white px-2.5 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">แนวทางป้องกัน</label>
              <input
                type="text"
                placeholder="การป้องกันและดูแล"
                value={riskPrevention}
                onChange={(e) => setRiskPrevention(e.target.value)}
                className="mt-1 h-8 w-full rounded-md border border-[#1f1b16]/15 bg-white px-2.5 text-xs text-[#1f1b16]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className="h-9 rounded-lg border border-[#1f1b16]/15 bg-white px-4 text-xs font-medium text-[#575047] hover:bg-[#f7f5f0]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white hover:bg-[#115e59] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{saving ? "กำลังบันทึก..." : editingId ? "บันทึกการแก้ไข" : "บันทึกสายพันธุ์"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {breeds.map((b) => (
          <div
            key={b.id}
            className="flex flex-col justify-between rounded-xl border border-[#1f1b16]/10 bg-white p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#575047]">
                    {b.species === "DOG" ? (
                      <Dog className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#1f1b16]">
                        {b.nameTh}{" "}
                        <span className="font-normal text-[#787065]">({b.nameEn})</span>
                      </h3>
                      <span className="rounded bg-[#efeae1] px-2 py-0.5 text-[11px] font-medium text-[#575047]">
                        {SIZE_LABEL[b.sizeCategory] || b.sizeCategory}
                      </span>
                    </div>
                    <p className="tabular-nums mt-0.5 text-xs text-[#787065]">
                      น้ำหนักมาตรฐาน {b.minWeightKg}–{b.maxWeightKg} กก. · อายุขัย {b.lifespanYears} · สัตว์เลี้ยงในระบบ {b.petCount} ตัว
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#1f1b16]/12 bg-[#f7f5f0] px-2.5 text-xs font-medium text-[#1f1b16] transition-colors hover:border-[#0f766e]/40 hover:text-[#0f766e]"
                    title="แก้ไขสายพันธุ์"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>แก้ไข</span>
                  </button>
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(b.id, b.nameTh)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#b91c1c]/20 bg-white text-[#b91c1c] transition-colors hover:bg-[#b91c1c]/8"
                      title="ลบสายพันธุ์ (Admin เท่านั้น)"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  ) : (
                    <span
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#f7f5f0] px-2 text-[11px] text-[#787065]"
                      title="สิทธิ์ลบจำกัดเฉพาะ Admin"
                    >
                      <Lock className="h-3 w-3" strokeWidth={1.5} />
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#575047]">{b.nutritionNote}</p>

              {b.risks.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {b.risks.map((r, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-md border border-[#b45309]/20 bg-[#b45309]/8 px-2 py-0.5 text-[11px] font-medium text-[#b45309]"
                    >
                      <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                      <span>{r.name}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
