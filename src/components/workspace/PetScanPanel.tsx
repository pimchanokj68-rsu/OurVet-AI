"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { URGENCY_META } from "@/lib/constants";
import { compressImageToDataUrl } from "@/lib/imageUtils";
import { CATEGORY_LABEL_MAP } from "@/lib/triageRules";
import { EnrichedPetProfile } from "@/types/petWorkspace";

export default function PetScanPanel({ pet }: { pet: EnrichedPetProfile }) {
  const router = useRouter();
  const [scanMode, setScanMode] = useState<"SYMPTOM" | "FOOD_LABEL">("SYMPTOM");
  const [scanCategory, setScanCategory] = useState("skin");
  const [scanNote, setScanNote] = useState("");
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 800, 0.8);
      setScanPreviewUrl(compressed);
      setScanError("");
    } catch {
      setScanError("ไม่สามารถอ่านไฟล์รูปภาพนี้ได้");
    }
  }

  async function handleRunScan(e: React.FormEvent) {
    e.preventDefault();
    setScanError("");
    setScanLoading(true);
    try {
      const res = await fetch("/api/ai/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petId: pet.id,
          scanMode,
          category: scanMode === "FOOD_LABEL" ? "food_label" : scanCategory,
          symptomNote: scanNote,
          imageDataUrl: scanPreviewUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || "ไม่สามารถประมวลผลได้");
      } else {
        setScanNote("");
        setScanPreviewUrl(null);
        router.refresh();
      }
    } catch {
      setScanError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    } finally {
      setScanLoading(false);
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Left Case Submission Form */}
      <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-6 lg:col-span-5">
        <h2 className="text-base font-medium text-[#1f1b16]">ส่งเคสตรวจอาการและฉลากอาหาร</h2>
        <p className="mt-1 text-xs text-[#787065]">
          คัดกรองสารแพ้และอาการเบื้องต้น พร้อมส่งให้สัตวแพทย์ตรวจทานทุกเคส
        </p>

        <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0] p-1">
          <button
            type="button"
            onClick={() => setScanMode("SYMPTOM")}
            className={`h-9 rounded-md text-xs transition-colors duration-150 ${
              scanMode === "SYMPTOM"
                ? "bg-white font-medium text-[#1f1b16] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                : "text-[#575047]"
            }`}
          >
            ส่งอาการตรวจ
          </button>
          <button
            type="button"
            onClick={() => setScanMode("FOOD_LABEL")}
            className={`h-9 rounded-md text-xs transition-colors duration-150 ${
              scanMode === "FOOD_LABEL"
                ? "bg-white font-medium text-[#1f1b16] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                : "text-[#575047]"
            }`}
          >
            ตรวจฉลากอาหาร
          </button>
        </div>

        <form onSubmit={handleRunScan} className="mt-4 space-y-4">
          {scanMode === "SYMPTOM" && (
            <div>
              <label className="block text-xs text-[#575047]">บริเวณที่พบอาการ</label>
              <select
                value={scanCategory}
                onChange={(e) => setScanCategory(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-xs focus:border-[#0f766e] focus:outline-none"
              >
                <option value="skin">ผิวหนัง ผื่นแดง หรือขนร่วง</option>
                <option value="ear">ช่องหู สะบัดหัว หรือขี้หูผิดปกติ</option>
                <option value="eye">ดวงตา ตาแดง หรือน้ำตาไหลมาก</option>
                <option value="digestive">อาเจียน หรือลักษณะอุจจาระผิดปกติ</option>
                <option value="mobility">ท่าเดินผิดปกติ หรือบาดแผลภายนอก</option>
              </select>
            </div>
          )}

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#1f1b16]/20 bg-[#f7f5f0]/70 p-6 text-center transition-colors duration-150 hover:bg-[#efeae1]/60">
            {scanPreviewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={scanPreviewUrl}
                alt="ภาพตัวอย่างสำหรับสแกน"
                className="max-h-44 rounded-lg object-contain"
              />
            ) : (
              <>
                <Camera className="h-5 w-5 text-[#787065]" strokeWidth={1.5} />
                <span className="mt-2 text-xs font-medium text-[#1f1b16]">
                  คลิกเพื่อเลือกรูปภาพจากอุปกรณ์
                </span>
                <span className="mt-0.5 text-[11px] text-[#787065]">
                  {scanMode === "SYMPTOM"
                    ? "ภาพถ่ายผิวหนัง ดวงตา ช่องหู หรือบริเวณที่มีอาการ"
                    : "ภาพถ่ายรายการ Ingredients หลังถุงอาหารหรือขนม"}
                </span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div>
            <label className="block text-xs text-[#575047]">
              {scanMode === "SYMPTOM"
                ? "รายละเอียดอาการเพิ่มเติม"
                : "รายการส่วนผสมบนฉลาก (พิมพ์เพื่อคัดกรองสารแพ้ทันที หรือแนบรูปส่งสัตวแพทย์ตรวจ)"}
            </label>
            <textarea
              rows={3}
              value={scanNote}
              onChange={(e) => setScanNote(e.target.value)}
              placeholder={
                scanMode === "SYMPTOM"
                  ? "ระบุระยะเวลาที่เริ่มเป็น ความถี่ในการเกา หรืออาการร่วมอื่นๆ"
                  : "วางรายการส่วนผสม เช่น Salmon Meal, Pea Protein, Poultry Fat"
              }
              className="mt-1.5 w-full rounded-lg border border-[#1f1b16]/15 bg-white p-3 text-xs focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          {scanError && (
            <div className="rounded-lg border border-[#b91c1c]/20 bg-[#b91c1c]/5 px-3 py-2 text-xs text-[#b91c1c]">
              {scanError}
            </div>
          )}

          <button
            type="submit"
            disabled={scanLoading}
            className="h-10 w-full rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59] disabled:opacity-50"
          >
            {scanLoading ? "กำลังบันทึกและส่งเคส..." : "ส่งเคสให้สัตวแพทย์ตรวจ"}
          </button>
        </form>
      </div>

      {/* Right Case History & Vet Reviews */}
      <div className="space-y-4 lg:col-span-7">
        <h2 className="text-base font-medium text-[#1f1b16]">
          ประวัติเคสและความเห็นสัตวแพทย์ ({pet.triageCases.length} เคส)
        </h2>

        {pet.triageCases.map((c) => {
          const urg = URGENCY_META[c.urgencyLevel] || URGENCY_META.MONITOR;
          return (
            <div
              key={c.id}
              className="space-y-3 rounded-xl border border-[#1f1b16]/10 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1b16]/8 pb-3">
                <div className={`flex items-center gap-2 text-xs font-medium ${urg.text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${urg.dot}`} />
                  <span>{urg.label}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#787065]">
                  <span>
                    {c.scanMode === "FOOD_LABEL"
                      ? "ตรวจฉลากอาหาร"
                      : `ตรวจอาการ (${CATEGORY_LABEL_MAP[c.category] || c.category})`}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">{c.createdAt}</span>
                </div>
              </div>

              <div className="text-xs text-[#575047]">
                <span className="font-medium text-[#1f1b16]">ข้อมูลที่ส่งตรวจ: </span>
                {c.symptomNote}
              </div>

              {c.imageDataUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={c.imageDataUrl}
                  alt="ภาพที่ส่งตรวจ"
                  className="max-h-40 rounded-lg border border-[#1f1b16]/10 object-cover"
                />
              )}

              <div className="rounded-lg bg-[#f7f5f0] p-3.5 text-xs leading-relaxed whitespace-pre-line text-[#1f1b16]">
                {c.aiAssessment}
              </div>

              {c.vetStatus === "REVIEWED" && c.vetReviewNote ? (
                <div className="rounded-lg border border-[#15803d]/25 bg-[#15803d]/5 p-3.5 text-xs">
                  <div className="flex items-center gap-2 font-medium text-[#15803d]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                    <span>
                      ความเห็นสัตวแพทย์ ({c.reviewedByName || "สัตวแพทย์ประจำระบบ"})
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#1f1b16]">{c.vetReviewNote}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-[#787065]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b45309]" />
                  <span>รอสัตวแพทย์ตรวจทาน</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
