"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { EnrichedPetProfile } from "@/types/petWorkspace";
import { getBangkokDateIso } from "@/lib/dateUtils";

export default function PetVaccinePanel({ pet }: { pet: EnrichedPetProfile }) {
  const router = useRouter();

  const [vaccineTemplateId, setVaccineTemplateId] = useState<number>(
    pet.vaccineTimeline[0]?.templateId || 1
  );
  const [administeredDate, setAdministeredDate] = useState<string>(() => getBangkokDateIso());
  const [clinicName, setClinicName] = useState<string>(pet.primaryClinic || "");
  const [costPaidThb, setCostPaidThb] = useState<string>("");
  const [vetNote, setVetNote] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setVaccineTemplateId(pet.vaccineTimeline[0]?.templateId || 1);
    setClinicName(pet.primaryClinic || "");
    setCostPaidThb("");
    setVetNote("");
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet.id]);

  const protectedCount = pet.vaccineTimeline.filter(
    (v) => v.status === "PROTECTED"
  ).length;
  const dueSoonCount = pet.vaccineTimeline.filter(
    (v) => v.status === "DUE_SOON"
  ).length;
  const overdueCount = pet.vaccineTimeline.filter(
    (v) => v.status === "OVERDUE"
  ).length;

  async function handleAddVaccineRecord(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/vaccines`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vaccineTemplateId,
          administeredDate,
          clinicName: clinicName.trim() || null,
          costPaidThb: costPaidThb ? Number(costPaidThb) : null,
          vetNote: vetNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ไม่สามารถบันทึกประวัติวัคซีนได้");
      } else {
        setCostPaidThb("");
        setVetNote("");
        router.refresh();
      }
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRecord(recordId: number) {
    setDeletingId(recordId);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/vaccines?recordId=${recordId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "ไม่สามารถลบประวัติวัคซีนได้");
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      {/* 4 Numeric Vaccine Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-[12px] text-[#787065]">คุ้มครองปกติ</div>
          <div className="tabular-nums mt-2 text-[28px] leading-none font-semibold text-[#15803d]">
            {protectedCount} รายการ
          </div>
          <div className="tabular-nums mt-2 text-[12px] text-[#575047]">
            จากทั้งหมด {pet.vaccineTimeline.length} รายการ
          </div>
        </div>

        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-[12px] text-[#787065]">ใกล้ครบกำหนด (30 วัน)</div>
          <div className="tabular-nums mt-2 text-[28px] leading-none font-semibold text-[#b45309]">
            {dueSoonCount} รายการ
          </div>
          <div className="mt-2 text-[12px] text-[#575047]">ควรนัดคลินิกล่วงหน้า</div>
        </div>

        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-[12px] text-[#787065]">เลยกำหนด</div>
          <div className="tabular-nums mt-2 text-[28px] leading-none font-semibold text-[#b91c1c]">
            {overdueCount} รายการ
          </div>
          <div className="mt-2 text-[12px] text-[#575047]">ควรพาไปฉีดโดยเร็ว</div>
        </div>

        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-[12px] text-[#787065]">บันทึกสะสม</div>
          <div className="tabular-nums mt-2 text-[28px] leading-none font-semibold text-[#1f1b16]">
            {pet.vaccineHistory.length} ครั้ง
          </div>
          <div className="mt-2 text-[12px] text-[#575047]">คำนวณนัดถัดไปอัตโนมัติ</div>
        </div>
      </div>

      {/* Main Split: Shield Status Schedule (7 cols) + Record New Dose Form (5 cols) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#1f1b16]/8 pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#1f1b16]">
                เกณฑ์วัคซีนของ{pet.species === "DOG" ? "สุนัข" : "แมว"}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#787065]">
                วัคซีนหลักและทางเลือก พร้อมวันฉีดกระตุ้นถัดไป
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#1f1b16]/8">
            {pet.vaccineTimeline.map((v) => {
              const isSelected = vaccineTemplateId === v.templateId;
              return (
                <div
                  key={v.templateId}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ShieldCheck
                        className={`h-4 w-4 shrink-0 ${
                          v.status === "PROTECTED"
                            ? "text-[#15803d]"
                            : v.status === "DUE_SOON"
                            ? "text-[#b45309]"
                            : v.status === "OVERDUE"
                            ? "text-[#b91c1c]"
                            : "text-[#787065]"
                        }`}
                        strokeWidth={1.5}
                      />
                      <span className="text-[14px] font-medium text-[#1f1b16]">
                        {v.nameTh}
                      </span>
                      <span
                        className={`rounded-[6px] px-2 py-0.5 text-[11px] font-medium ${
                          v.isCore
                            ? "bg-[#0f766e]/10 text-[#0f766e]"
                            : "bg-[#efeae1] text-[#575047]"
                        }`}
                      >
                        {v.isCore ? "วัคซีนหลัก" : "วัคซีนทางเลือก"}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#575047]">{v.description}</p>
                    <div className="tabular-nums text-[11px] text-[#787065]">
                      เริ่มเข็มแรกอายุ {v.recommendedAgeWeeks} สัปดาห์ · กระตุ้นซ้ำทุก{" "}
                      {v.boosterIntervalMonths} เดือน · ค่าใช้จ่ายประมาณ ฿
                      {v.estimatedCostThb.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <div className="tabular-nums text-[12px]">
                      {v.status === "PROTECTED" ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#15803d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                          คุ้มครองอยู่ · นัดถัดไป {v.nextDueDate}
                        </span>
                      ) : v.status === "DUE_SOON" ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#b45309]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#b45309]" />
                          ครบกำหนดในอีก {v.daysUntilDue} วัน ({v.nextDueDate})
                        </span>
                      ) : v.status === "OVERDUE" ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#b91c1c]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#b91c1c]" />
                          เลยกำหนดตั้งแต่ {v.nextDueDate}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#787065]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#787065]" />
                          ยังไม่มีประวัติการฉีด
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setVaccineTemplateId(v.templateId)}
                      className={`h-8 rounded-[8px] px-3 text-[12px] font-medium transition-colors ${
                        isSelected
                          ? "bg-[#0f766e]/10 text-[#0f766e]"
                          : "border border-[#1f1b16]/12 bg-[#f7f5f0] text-[#575047] hover:bg-[#efeae1] hover:text-[#1f1b16]"
                      }`}
                    >
                      {isSelected ? "กำลังเลือกบันทึกเข็มนี้" : "เลือกบันทึกเข็มนี้"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Form: Independent Vaccine Record Entry */}
        <form
          onSubmit={handleAddVaccineRecord}
          className="h-fit space-y-4 rounded-[14px] border border-[#1f1b16]/10 bg-white p-6 lg:col-span-5"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-[#1f1b16]">บันทึกการรับวัคซีน</h2>
            <p className="mt-0.5 text-[12px] text-[#787065]">
              ระบบจะคำนวณวันฉีดกระตุ้นถัดไปให้อัตโนมัติ
            </p>
          </div>

          {error && (
            <div className="rounded-[8px] border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-3 py-2 text-[12px] text-[#b91c1c]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              รายการวัคซีนหรือการป้องกัน
            </label>
            <select
              value={vaccineTemplateId}
              onChange={(e) => setVaccineTemplateId(Number(e.target.value))}
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            >
              {pet.vaccineTimeline.map((v) => (
                <option key={v.templateId} value={v.templateId}>
                  {v.nameTh} (กระตุ้นทุก {v.boosterIntervalMonths} เดือน)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">
                วันที่ได้รับวัคซีนจริง
              </label>
              <input
                type="date"
                required
                value={administeredDate}
                onChange={(e) => setAdministeredDate(e.target.value)}
                className="tabular-nums mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">
                ค่าใช้จ่ายจริง (บาท)
              </label>
              <input
                type="number"
                min="0"
                placeholder="เช่น 450"
                value={costPaidThb}
                onChange={(e) => setCostPaidThb(e.target.value)}
                className="tabular-nums mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              ชื่อคลินิกหรือโรงพยาบาลสัตว์
            </label>
            <input
              type="text"
              placeholder="เช่น โรงพยาบาลสัตว์ทองหล่อ"
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              หมายเหตุสัตวแพทย์ / ชื่อยี่ห้อหรือเลขล็อตวัคซีน
            </label>
            <input
              type="text"
              placeholder="เช่น Purevax Lot #A402 ไม่มีอาการแพ้หลังฉีด"
              value={vetNote}
              onChange={(e) => setVetNote(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>{saving ? "กำลังบันทึกเข็มวัคซีน..." : "บันทึกลงสมุดวัคซีน"}</span>
          </button>
        </form>
      </div>

      {/* Full Shot-by-Shot Vaccination History Table */}
      <div className="overflow-hidden rounded-[14px] border border-[#1f1b16]/10 bg-white">
        <div className="border-b border-[#1f1b16]/8 px-6 py-4">
          <h3 className="text-[15px] font-semibold text-[#1f1b16]">
            ประวัติการฉีดวัคซีนและป้องกันปรสิตย้อนหลัง ({pet.vaccineHistory.length} รายการ)
          </h3>
        </div>

        {pet.vaccineHistory.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#787065]">
            ยังไม่มีประวัติการบันทึกวัคซีนของ {pet.name}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#1f1b16]/8 bg-[#f7f5f0] text-[12px] font-medium text-[#787065]">
                  <th className="px-6 py-3">รายการวัคซีน</th>
                  <th className="px-4 py-3">วันที่ฉีด</th>
                  <th className="px-4 py-3">กำหนดกระตุ้นถัดไป</th>
                  <th className="px-4 py-3">คลินิก / สถานพยาบาล</th>
                  <th className="px-4 py-3">หมายเหตุ</th>
                  <th className="px-4 py-3 text-right">ค่าใช้จ่าย</th>
                  <th className="px-6 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f1b16]/8">
                {pet.vaccineHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#f7f5f0]/60">
                    <td className="px-6 py-3.5 font-medium text-[#1f1b16]">
                      {rec.vaccineNameTh}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-[#575047]">
                      {rec.administeredDate}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-medium text-[#0f766e]">
                      {rec.nextDueDate}
                    </td>
                    <td className="px-4 py-3.5 text-[#575047]">
                      {rec.clinicName || "-"}
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-[#787065]">
                      {rec.vetNote || "-"}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-right font-medium text-[#1f1b16]">
                      {rec.costPaidThb != null
                        ? rec.costPaidThb === 0
                          ? "ฟรี (฿0)"
                          : `฿${rec.costPaidThb.toLocaleString()}`
                        : "-"}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={deletingId === rec.id}
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#787065] transition-colors hover:bg-[#b91c1c]/8 hover:text-[#b91c1c]"
                        title="ลบประวัติเข็มนี้"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
