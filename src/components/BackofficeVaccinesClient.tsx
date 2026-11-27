"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Cat, Dog, Lock, Pencil, Plus, Save, Trash2, X } from "lucide-react";

interface VaccineItem {
  id: number;
  species: "DOG" | "CAT";
  nameTh: string;
  nameEn: string;
  isCore: boolean;
  recommendedAgeWeeks: number;
  boosterIntervalMonths: number;
  description: string;
  estimatedCostThb: number;
}

export default function BackofficeVaccinesClient({
  vaccines,
  currentRole,
}: {
  vaccines: VaccineItem[];
  currentRole: "VET" | "ADMIN";
}) {
  const router = useRouter();
  const isAdmin = currentRole === "ADMIN";

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [species, setSpecies] = useState<"DOG" | "CAT">("DOG");
  const [nameTh, setNameTh] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [isCore, setIsCore] = useState(true);
  const [recommendedAgeWeeks, setRecommendedAgeWeeks] = useState(8);
  const [boosterIntervalMonths, setBoosterIntervalMonths] = useState(12);
  const [estimatedCostThb, setEstimatedCostThb] = useState(400);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function resetForm() {
    setEditingId(null);
    setSpecies("DOG");
    setNameTh("");
    setNameEn("");
    setIsCore(true);
    setRecommendedAgeWeeks(8);
    setBoosterIntervalMonths(12);
    setEstimatedCostThb(400);
    setDescription("");
  }

  function openCreate() {
    resetForm();
    setFeedback(null);
    setFormOpen(true);
  }

  function openEdit(v: VaccineItem) {
    setEditingId(v.id);
    setSpecies(v.species);
    setNameTh(v.nameTh);
    setNameEn(v.nameEn);
    setIsCore(v.isCore);
    setRecommendedAgeWeeks(v.recommendedAgeWeeks);
    setBoosterIntervalMonths(v.boosterIntervalMonths);
    setEstimatedCostThb(v.estimatedCostThb);
    setDescription(v.description);
    setFeedback(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const url = editingId ? `/api/backoffice/vaccines/${editingId}` : "/api/backoffice/vaccines";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species,
          nameTh,
          nameEn,
          isCore,
          recommendedAgeWeeks,
          boosterIntervalMonths,
          estimatedCostThb,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "บันทึกเกณฑ์วัคซีนไม่สำเร็จ" });
        return;
      }

      setFormOpen(false);
      resetForm();
      setFeedback({
        ok: true,
        text: editingId ? "อัปเดตเกณฑ์วัคซีนเรียบร้อยแล้ว" : "เพิ่มเกณฑ์วัคซีนใหม่เรียบร้อยแล้ว",
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, label: string) {
    if (!confirm(`ยืนยันการลบเกณฑ์วัคซีน "${label}"?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/vaccines/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "ไม่สามารถลบเกณฑ์วัคซีนได้" });
        return;
      }
      setFeedback({ ok: true, text: `ลบเกณฑ์วัคซีน "${label}" เรียบร้อยแล้ว` });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#787065]">เกณฑ์การป้องกันโรคมาตรฐาน</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1f1b16]">
            ตารางเกณฑ์วัคซีนและรอบกระตุ้น
          </h1>
          <p className="mt-1 text-xs text-[#575047]">
            ใช้เป็นแม่แบบคำนวณวันฉีดกระตุ้นอัตโนมัติในสมุดวัคซีนของสัตว์เลี้ยงแต่ละตัว
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          <span>เพิ่มเกณฑ์วัคซีนใหม่</span>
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
              {editingId ? `แก้ไขเกณฑ์วัคซีน: ${nameTh}` : "เพิ่มรายการเกณฑ์วัคซีนมาตรฐาน"}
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
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#575047]">ชื่อวัคซีน (ไทย)</label>
              <input
                type="text"
                required
                placeholder="เช่น วัคซีนรวม 5 โรคในสุนัข"
                value={nameTh}
                onChange={(e) => setNameTh(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ชื่อวัคซีน (อังกฤษ)</label>
              <input
                type="text"
                required
                placeholder="เช่น DHPPi+L"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ประเภทวัคซีน</label>
              <select
                value={isCore ? "CORE" : "OPT"}
                onChange={(e) => setIsCore(e.target.value === "CORE")}
                className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-xs text-[#1f1b16]"
              >
                <option value="CORE">วัคซีนหลัก (Core)</option>
                <option value="OPT">วัคซีนทางเลือก (Optional)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">เริ่มฉีดอายุ (สัปดาห์)</label>
              <input
                type="number"
                min="1"
                value={recommendedAgeWeeks}
                onChange={(e) => setRecommendedAgeWeeks(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">รอบกระตุ้น (เดือน)</label>
              <input
                type="number"
                min="1"
                value={boosterIntervalMonths}
                onChange={(e) => setBoosterIntervalMonths(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#575047]">ราคาโดยประมาณ (บาท)</label>
              <input
                type="number"
                min="0"
                value={estimatedCostThb}
                onChange={(e) => setEstimatedCostThb(Number(e.target.value))}
                className="tabular-nums mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#575047]">รายละเอียดการป้องกันโรค</label>
            <input
              type="text"
              required
              placeholder="อธิบายโรคที่ป้องกันและข้อแนะนำสำหรับเจ้าของ"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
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
              <span>{saving ? "กำลังบันทึก..." : editingId ? "บันทึกการแก้ไข" : "บันทึกเกณฑ์วัคซีน"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1f1b16]/10 bg-[#efeae1]/70 text-[#575047]">
                <th className="px-4 py-3 font-medium">ชนิด</th>
                <th className="px-4 py-3 font-medium">ชื่อวัคซีน / การป้องกัน</th>
                <th className="px-4 py-3 font-medium">ประเภท</th>
                <th className="px-4 py-3 font-medium">อายุเริ่มฉีด</th>
                <th className="px-4 py-3 font-medium">รอบกระตุ้น</th>
                <th className="px-4 py-3 font-medium">ราคาโดยประมาณ</th>
                <th className="px-4 py-3 text-right font-medium">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1b16]/8">
              {vaccines.map((v) => (
                <tr key={v.id} className="transition-colors hover:bg-[#f7f5f0]/70">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1f1b16]">
                      {v.species === "DOG" ? (
                        <Dog className="h-3.5 w-3.5 text-[#575047]" strokeWidth={1.5} />
                      ) : (
                        <Cat className="h-3.5 w-3.5 text-[#575047]" strokeWidth={1.5} />
                      )}
                      <span>{v.species === "DOG" ? "สุนัข" : "แมว"}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#1f1b16]">
                      {v.nameTh} <span className="font-normal text-[#787065]">({v.nameEn})</span>
                    </div>
                    <div className="mt-0.5 text-[#575047]">{v.description}</div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        v.isCore
                          ? "bg-[#0f766e]/10 text-[#0f766e]"
                          : "bg-[#efeae1] text-[#575047]"
                      }`}
                    >
                      {v.isCore ? "วัคซีนหลัก" : "ทางเลือก"}
                    </span>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-[#575047]">
                    {v.recommendedAgeWeeks} สัปดาห์
                  </td>
                  <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-[#575047]">
                    ทุก {v.boosterIntervalMonths} เดือน
                  </td>
                  <td className="tabular-nums px-4 py-3.5 whitespace-nowrap font-medium text-[#0f766e]">
                    ฿{v.estimatedCostThb.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(v)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#1f1b16]/12 bg-[#f7f5f0] px-2.5 text-xs font-medium text-[#1f1b16] transition-colors hover:border-[#0f766e]/40 hover:text-[#0f766e]"
                        title="แก้ไขเกณฑ์วัคซีน"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>แก้ไข</span>
                      </button>
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(v.id, v.nameTh)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#b91c1c]/20 bg-white text-[#b91c1c] transition-colors hover:bg-[#b91c1c]/8"
                          title="ลบเกณฑ์วัคซีน (Admin เท่านั้น)"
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
