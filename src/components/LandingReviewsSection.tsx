"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquarePlus, Star, Trash2, X } from "lucide-react";

export interface LandingReviewItem {
  id: number;
  userId: number | null;
  authorName: string;
  petLabel: string;
  breedLabel: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function LandingReviewsSection({
  initialReviews,
  breedOptions,
  userRole,
  currentUserId,
  defaultPetLabel,
}: {
  initialReviews: LandingReviewItem[];
  breedOptions: string[];
  userRole: "OWNER" | "VET" | "ADMIN" | null;
  currentUserId: number | null;
  defaultPetLabel?: string;
}) {
  const router = useRouter();
  const [reviews, setReviews] = useState<LandingReviewItem[]>(initialReviews);
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [petLabel, setPetLabel] = useState(defaultPetLabel || "");
  const [breedLabel, setBreedLabel] = useState(breedOptions[0] || "French Bulldog");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          petLabel: petLabel.trim(),
          breedLabel: breedLabel.trim(),
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "ไม่สามารถบันทึกรีวิวได้" });
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setComment("");
      setRating(5);
      setFormOpen(false);
      setFeedback({ ok: true, text: "ขอบคุณสำหรับรีวิวครับ บันทึกลงระบบเรียบร้อยแล้ว" });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId: number) {
    if (!confirm("ยืนยันการลบรีวิวนี้?")) return;
    setDeletingId(reviewId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "ไม่สามารถลบรีวิวได้" });
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ" });
    } finally {
      setDeletingId(null);
    }
  }

  function renderCard(r: LandingReviewItem, duplicate: boolean) {
    const canDelete =
      userRole === "ADMIN" || (currentUserId !== null && r.userId === currentUserId);
    const initial = r.authorName.trim().charAt(0) || "ส";

    return (
      <article
        key={duplicate ? `dup-${r.id}` : `main-${r.id}`}
        className="flex w-[330px] shrink-0 flex-col justify-between rounded-2xl border border-[#1f1b16]/10 bg-white p-5 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-[#0f766e]/40 hover:shadow-[0_12px_26px_-8px_rgba(31,27,22,0.12)] sm:w-[370px]"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5" aria-label={`คะแนน ${r.rating} จาก 5 ดาว`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    n <= r.rating
                      ? "fill-[#b45309] text-[#b45309]"
                      : "fill-transparent text-[#d6d0c4]"
                  }`}
                  strokeWidth={1.6}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="rounded-md bg-[#efeae1] px-2 py-0.5 text-[11px] font-medium text-[#575047]">
                {r.breedLabel}
              </span>
              {canDelete && !duplicate && (
                <button
                  type="button"
                  disabled={deletingId === r.id}
                  onClick={() => handleDelete(r.id)}
                  title="ลบรีวิวนี้"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#787065] transition-colors hover:bg-[#b91c1c]/10 hover:text-[#b91c1c] disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-[#575047]">“{r.comment}”</p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1f1b16]/8 pt-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0f766e]/12 text-xs font-semibold text-[#0f766e]">
              {initial}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#1f1b16]">{r.authorName}</div>
              <div className="truncate text-[11px] text-[#787065]">{r.petLabel}</div>
            </div>
          </div>
          <span className="shrink-0 text-[11px] text-[#787065] tabular-nums">{r.createdAt}</span>
        </div>
      </article>
    );
  }

  return (
    <section id="reviews" className="border-t border-[#1f1b16]/10 bg-[#efeae1]/45 py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#0f766e]">เสียงจากผู้ใช้งานจริง</div>
            <h2 className="mt-1.5 text-[28px] leading-[1.18] font-semibold tracking-tight text-[#1f1b16]">
              รีวิวจากเจ้าของสัตว์เลี้ยง
            </h2>
            <p className="mt-1.5 text-sm text-[#575047]">
              ประสบการณ์ดูแลโภชนาการ สมุดวัคซีน และการส่งเคสให้สัตวแพทย์ช่วยตรวจทาน (เอาเมาส์ชี้เพื่อหยุดอ่านได้)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#1f1b16]/10 bg-white px-3.5 text-xs font-medium text-[#1f1b16] tabular-nums">
              <Star className="h-4 w-4 fill-[#b45309] text-[#b45309]" strokeWidth={1.6} />
              <span>{avgRating} / 5.0</span>
              <span className="text-[#787065]">· {reviews.length} รีวิว</span>
            </div>

            {userRole === "OWNER" && (
              <button
                type="button"
                onClick={() => {
                  setFormOpen((v) => !v);
                  setFeedback(null);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
              >
                {formOpen ? (
                  <>
                    <X className="h-4 w-4" strokeWidth={1.6} />
                    <span>ปิดฟอร์ม</span>
                  </>
                ) : (
                  <>
                    <MessageSquarePlus className="h-4 w-4" strokeWidth={1.6} />
                    <span>เขียนรีวิว</span>
                  </>
                )}
              </button>
            )}

            {!userRole && (
              <Link
                href="/login?redirect=/#reviews"
                className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#1f1b16]/14 bg-white px-4 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1]"
              >
                <MessageSquarePlus className="h-4 w-4 text-[#0f766e]" strokeWidth={1.6} />
                <span>เข้าสู่ระบบเพื่อเขียนรีวิว</span>
              </Link>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              feedback.ok
                ? "border-[#15803d]/25 bg-[#15803d]/8 text-[#15803d]"
                : "border-[#b91c1c]/20 bg-[#b91c1c]/8 text-[#b91c1c]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {userRole === "OWNER" && formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-4 rounded-2xl border border-[#0f766e]/25 bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-[#1f1b16]">
                แชร์ประสบการณ์การใช้งาน OurVet AI ของคุณ
              </div>
              <div className="flex items-center gap-1">
                <span className="mr-1.5 text-xs text-[#787065]">ให้คะแนน:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`ให้ ${n} ดาว`}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= rating
                          ? "fill-[#b45309] text-[#b45309]"
                          : "fill-transparent text-[#d6d0c4]"
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#575047]">
                  ชื่อสัตว์เลี้ยง / บทบาท (เช่น เจ้าของน้องโมจิ)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={petLabel}
                  onChange={(e) => setPetLabel(e.target.value)}
                  placeholder="เจ้าของน้องโมจิ"
                  className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#575047]">สายพันธุ์สัตว์เลี้ยง</label>
                <select
                  value={breedLabel}
                  onChange={(e) => setBreedLabel(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
                >
                  {breedOptions.map((nameEn) => (
                    <option key={nameEn} value={nameEn}>
                      {nameEn}
                    </option>
                  ))}
                  <option value="สุนัขและแมว">สายพันธุ์อื่นๆ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#575047]">ข้อความรีวิว</label>
              <textarea
                rows={3}
                required
                minLength={8}
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="เล่าประสบการณ์การใช้งาน เช่น การคำนวณอาหาร การกรองสารแพ้ หรือการส่งเคสให้สัตวแพทย์ตรวจ..."
                className="mt-1 w-full rounded-lg border border-[#1f1b16]/15 bg-[#f7f5f0] p-3 text-xs text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-9 rounded-lg border border-[#1f1b16]/15 px-4 text-xs font-medium text-[#575047] hover:bg-[#f7f5f0]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 rounded-lg bg-[#0f766e] px-5 text-xs font-medium text-white hover:bg-[#115e59] disabled:opacity-50"
              >
                {submitting ? "กำลังบันทึก..." : "บันทึกรีวิว"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Seamless Left-to-Right Looping Marquee */}
      {reviews.length > 0 && (
        <div
          className="review-marquee-viewport mt-8 overflow-hidden py-3"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
            maskImage:
              "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
          }}
        >
          <div className="review-marquee-track">
            <div className="flex shrink-0 gap-5 pr-5">
              {reviews.map((r) => renderCard(r, false))}
            </div>
            <div className="flex shrink-0 gap-5 pr-5" aria-hidden="true">
              {reviews.map((r) => renderCard(r, true))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
