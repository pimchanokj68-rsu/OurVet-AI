"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Cat, Dog, Send, Trash2 } from "lucide-react";
import { ALLERGEN_LABEL_MAP, URGENCY_META } from "@/lib/constants";
import { CATEGORY_LABEL_MAP } from "@/lib/triageRules";

export interface TriageCaseItem {
  id: number;
  scanMode: string;
  category: string;
  symptomNote: string;
  imageDataUrl: string | null;
  urgencyLevel: string;
  aiAssessment: string;
  vetStatus: string;
  vetReviewNote: string | null;
  createdAt: string;
  pet: {
    id: number;
    name: string;
    species: string;
    weightKg: number;
    avatarEmoji: string;
    allergies: string[];
    breedName: string;
    ownerName: string;
    ownerEmail: string;
  };
  reviewedBy: {
    name: string;
    licenseNo: string | null;
  } | null;
}

const URGENCY_MAP = URGENCY_META;

export default function BackofficeCasesClient({
  cases,
  userRole,
}: {
  cases: TriageCaseItem[];
  userRole: "VET" | "ADMIN";
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "REVIEWED">("ALL");
  const [notes, setNotes] = useState<Record<number, string>>(() => {
    const map: Record<number, string> = {};
    for (const c of cases) {
      map[c.id] = c.vetReviewNote || "";
    }
    return map;
  });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ id: number; ok: boolean; text: string } | null>(null);

  const isVet = userRole === "VET";
  const isAdmin = userRole === "ADMIN";

  const filtered = cases.filter((c) => {
    if (filter === "PENDING") return c.vetStatus === "PENDING";
    if (filter === "REVIEWED") return c.vetStatus === "REVIEWED";
    return true;
  });

  async function handleSaveReview(caseId: number) {
    const vetReviewNote = (notes[caseId] || "").trim();
    if (!vetReviewNote) return;
    setSavingId(caseId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/cases/${caseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vetReviewNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ id: caseId, ok: false, text: data.error || "บันทึกไม่สำเร็จ" });
      } else {
        setFeedback({
          id: caseId,
          ok: true,
          text: "บันทึกความเห็นสัตวแพทย์เรียบร้อยแล้ว ข้อความจะแสดงในหน้าเวชระเบียนของลูกค้าทันที",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ id: caseId, ok: false, text: "เกิดข้อผิดพลาดในการเชื่อมต่อ" });
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteCase(caseId: number) {
    if (!confirm("ยืนยันการลบเคสนี้ออกจากระบบ?")) return;
    setSavingId(caseId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/backoffice/cases/${caseId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback({ id: caseId, ok: false, text: data.error || "ไม่สามารถลบเคสได้" });
        return;
      }
      router.refresh();
    } catch {
      setFeedback({ id: caseId, ok: false, text: "เกิดข้อผิดพลาดในการเชื่อมต่อ" });
    } finally {
      setSavingId(null);
    }
  }

  const pendingCount = cases.filter((c) => c.vetStatus === "PENDING").length;
  const reviewedCount = cases.filter((c) => c.vetStatus === "REVIEWED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[#1f1b16]">
            ตรวจทานเคสอาการและฉลากอาหาร
          </h1>
          <p className="mt-1.5 text-sm text-[#575047]">
            ตรวจสอบข้อมูลคัดกรองเบื้องต้นและบันทึกคำแนะนำสัตวแพทย์กลับไปยังหน้าเวชระเบียนของลูกค้า
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#1f1b16]/10 bg-white p-1">
          {[
            { key: "ALL", label: `ทั้งหมด (${cases.length})` },
            { key: "PENDING", label: `รอตรวจทาน (${pendingCount})` },
            { key: "REVIEWED", label: `ตรวจทานแล้ว (${reviewedCount})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key as typeof filter)}
              className={`h-8 rounded-md px-3 text-xs transition-colors duration-150 tabular-nums ${
                filter === item.key
                  ? "bg-[#1f1b16] font-medium text-[#f7f5f0]"
                  : "text-[#575047] hover:text-[#1f1b16]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-10 text-center text-sm text-[#787065]">
          ไม่พบรายการเคสในหมวดหมู่นี้
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => {
            const urg = URGENCY_MAP[item.urgencyLevel] || {
              label: item.urgencyLevel,
              dot: "bg-[#787065]",
              text: "text-[#575047]",
            };
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-white"
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1b16]/8 bg-[#f7f5f0]/70 px-6 py-3.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-sm">
                    {item.pet.species === "DOG" ? (
                      <Dog className="h-4 w-4 text-[#787065]" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-4 w-4 text-[#787065]" strokeWidth={1.5} />
                    )}
                    <span className="font-medium text-[#1f1b16]">
                      {item.pet.name} · {item.pet.breedName}
                    </span>
                    <span className="text-xs text-[#787065] tabular-nums">
                      หนัก {item.pet.weightKg} กก. · เจ้าของ {item.pet.ownerName}
                    </span>
                    {item.pet.allergies.length > 0 && (
                      <span className="text-xs text-[#b91c1c]">
                        · แพ้ {item.pet.allergies.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(", ")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-[#787065]">
                      {item.scanMode === "FOOD_LABEL"
                        ? "ตรวจฉลากอาหาร"
                        : `ตรวจอาการ (${CATEGORY_LABEL_MAP[item.category] || item.category})`}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 font-medium ${urg.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${urg.dot}`} />
                      {urg.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        item.vetStatus === "REVIEWED" ? "text-[#15803d]" : "text-[#b45309]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.vetStatus === "REVIEWED" ? "bg-[#15803d]" : "bg-[#b45309]"
                        }`}
                      />
                      {item.vetStatus === "REVIEWED" ? "สัตวแพทย์ตรวจแล้ว" : "รอตรวจทาน"}
                    </span>
                  </div>
                </div>

                {/* Content Split */}
                <div className="grid gap-6 p-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div>
                      <div className="text-xs text-[#787065]">ข้อมูลที่เจ้าของสัตว์เลี้ยงส่งตรวจ</div>
                      <p className="mt-1 text-sm text-[#1f1b16]">{item.symptomNote}</p>
                      {item.imageDataUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageDataUrl}
                          alt="ภาพประกอบเคส"
                          className="mt-3 max-h-48 rounded-lg border border-[#1f1b16]/10 object-cover"
                        />
                      )}
                    </div>

                    <div className="rounded-lg bg-[#f7f5f0] p-4">
                      <div className="text-xs font-medium text-[#1f1b16]">
                        ผลการคัดกรองเบื้องต้น
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line text-[#575047]">
                        {item.aiAssessment}
                      </p>
                    </div>
                  </div>

                  {/* Vet Note Form */}
                  <div className="flex flex-col justify-between rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0]/50 p-4 lg:col-span-5">
                    <div>
                      <div className="text-xs font-medium text-[#1f1b16]">
                        ความเห็นสัตวแพทย์ผู้ตรวจทาน
                      </div>
                      {item.reviewedBy && (
                        <div className="mt-0.5 text-xs text-[#15803d]">
                          ผู้ตรวจล่าสุด: {item.reviewedBy.name}
                          {item.reviewedBy.licenseNo ? ` (${item.reviewedBy.licenseNo})` : ""}
                        </div>
                      )}

                      {isVet ? (
                        <div className="mt-3 space-y-2.5">
                          <textarea
                            rows={4}
                            value={notes[item.id] ?? ""}
                            onChange={(e) =>
                              setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            placeholder="ระบุคำแนะนำทางการแพทย์เพิ่มเติมเพื่อแสดงในเวชระเบียนของลูกค้า"
                            className="w-full rounded-lg border border-[#1f1b16]/15 bg-white p-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={savingId === item.id || !(notes[item.id] || "").trim()}
                            onClick={() => handleSaveReview(item.id)}
                            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59] disabled:opacity-50"
                          >
                            <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>
                              {savingId === item.id ? "กำลังบันทึก..." : "บันทึกความเห็นสัตวแพทย์"}
                            </span>
                          </button>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-2.5 text-xs">
                          <div className="rounded-lg border border-[#1f1b16]/10 bg-white p-3 text-[#575047]">
                            {item.vetReviewNote || "รอสัตวแพทย์ (Role: VET) เข้ามาบันทึกความเห็น"}
                          </div>
                          <p className="text-[#787065]">
                            การบันทึกคำวินิจฉัยทางการแพทย์สงวนสิทธิ์เฉพาะบัญชีสัตวแพทย์เท่านั้น
                          </p>
                        </div>
                      )}

                      {feedback && feedback.id === item.id && (
                        <div
                          className={`mt-2.5 text-xs ${
                            feedback.ok ? "text-[#15803d]" : "text-[#b91c1c]"
                          }`}
                        >
                          {feedback.text}
                        </div>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="mt-4 border-t border-[#1f1b16]/8 pt-3 text-right">
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => handleDeleteCase(item.id)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#b91c1c]/25 bg-white px-3 text-xs text-[#b91c1c] transition-colors duration-150 hover:bg-[#b91c1c]/5"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>ลบรายการเคส</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
