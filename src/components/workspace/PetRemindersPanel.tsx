"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Trash2,
} from "lucide-react";
import { EnrichedPetProfile, PetReminderItem } from "@/types/petWorkspace";
import { getBangkokDateIso, getBangkokYearMonth } from "@/lib/dateUtils";

const CATEGORY_META: Record<
  string,
  { label: string; dotColor: string; chipBg: string; chipText: string }
> = {
  MEDICATION: {
    label: "ป้อนยาและวิตามิน",
    dotColor: "bg-[#0f766e]",
    chipBg: "bg-[#0f766e]/10",
    chipText: "text-[#0f766e]",
  },
  DEWORMING: {
    label: "เห็บหมัดและถ่ายพยาธิ",
    dotColor: "bg-[#b45309]",
    chipBg: "bg-[#b45309]/10",
    chipText: "text-[#b45309]",
  },
  GROOMING: {
    label: "อาบน้ำ เช็ดหู ตัดเล็บ",
    dotColor: "bg-[#575047]",
    chipBg: "bg-[#efeae1]",
    chipText: "text-[#575047]",
  },
  CHECKUP: {
    label: "นัดตรวจสุขภาพคลินิก",
    dotColor: "bg-[#15803d]",
    chipBg: "bg-[#15803d]/10",
    chipText: "text-[#15803d]",
  },
};

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

const WEEKDAYS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

function formatYmd(year: number, monthZeroBased: number, day: number) {
  const m = String(monthZeroBased + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default function PetRemindersPanel({ pet }: { pet: EnrichedPetProfile }) {
  const router = useRouter();
  const todayStr = getBangkokDateIso();

  const [viewYear, setViewYear] = useState<number>(() => getBangkokYearMonth().year);
  const [viewMonth, setViewMonth] = useState<number>(() => getBangkokYearMonth().month);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "DONE">(
    "ALL"
  );

  // Add Reminder form state (independent owner-managed reminders)
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("MEDICATION");
  const [dueDate, setDueDate] = useState(todayStr);
  const [timeLabel, setTimeLabel] = useState("09:00");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Build calendar cells for current month
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; ymd: string | null }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, ymd: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, ymd: formatYmd(viewYear, viewMonth, d) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, ymd: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const remindersByDate = useMemo(() => {
    const map: Record<string, PetReminderItem[]> = {};
    for (const r of pet.reminders) {
      if (!map[r.dueDate]) map[r.dueDate] = [];
      map[r.dueDate].push(r);
    }
    return map;
  }, [pet.reminders]);

  const visibleReminders = useMemo(() => {
    return pet.reminders.filter((r) => {
      if (selectedDate && r.dueDate !== selectedDate) return false;
      if (statusFilter === "PENDING" && r.isCompleted) return false;
      if (statusFilter === "DONE" && !r.isCompleted) return false;
      return true;
    });
  }, [pet.reminders, selectedDate, statusFilter]);

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectDay(ymd: string) {
    if (selectedDate === ymd) {
      setSelectedDate(null);
    } else {
      setSelectedDate(ymd);
      setDueDate(ymd);
    }
  }

  async function handleCreateReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title: title.trim(),
          dueDate,
          timeLabel,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "ไม่สามารถบันทึกการแจ้งเตือนได้");
        return;
      }
      setTitle("");
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(reminderId: number, current: boolean) {
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/reminders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminderId, isCompleted: !current }),
      });
      if (!res.ok) {
        setError("ไม่สามารถอัปเดตสถานะการแจ้งเตือนได้");
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    }
  }

  async function handleDelete(reminderId: number) {
    setError("");
    try {
      const res = await fetch(`/api/pets/${pet.id}/reminders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reminderId, action: "DELETE" }),
      });
      if (!res.ok) {
        setError("ไม่สามารถลบการแจ้งเตือนได้");
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Left 7 Cols: Monthly Clinical Care Calendar */}
      <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1b16]/8 pb-4">
          <div>
            <h2 className="tabular-nums text-[18px] font-semibold text-[#1f1b16]">
              {THAI_MONTHS[viewMonth]} {viewYear}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#787065]">
              เลือกวันที่เพื่อดูรายการ หรือเพิ่มนัดหมายด้านขวา
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f5f0] text-[#575047] transition-colors hover:bg-[#efeae1] hover:text-[#1f1b16]"
              title="เดือนก่อนหน้า"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => {
                const { year, month } = getBangkokYearMonth();
                setViewYear(year);
                setViewMonth(month);
                setSelectedDate(null);
              }}
              className="h-8 rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f5f0] px-3 text-[12px] font-medium text-[#1f1b16] transition-colors hover:bg-[#efeae1]"
            >
              เดือนปัจจุบัน
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#1f1b16]/12 bg-[#f7f5f0] text-[#575047] transition-colors hover:bg-[#efeae1] hover:text-[#1f1b16]"
              title="เดือนถัดไป"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Weekday Header */}
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[12px] font-medium text-[#787065]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1.5">
              {w}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.ymd) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="h-20 rounded-[8px] bg-[#f7f5f0]/40"
                />
              );
            }

            const dayItems = remindersByDate[cell.ymd] || [];
            const isToday = cell.ymd === todayStr;
            const isSelected = cell.ymd === selectedDate;
            const pendingCount = dayItems.filter((r) => !r.isCompleted).length;

            return (
              <button
                key={cell.ymd}
                type="button"
                onClick={() => handleSelectDay(cell.ymd!)}
                className={`flex h-20 flex-col justify-between rounded-[8px] border p-2 text-left transition-colors ${
                  isSelected
                    ? "border-[#0f766e] bg-[#0f766e]/8"
                    : isToday
                    ? "border-[#0f766e]/50 bg-[#f7f5f0]"
                    : "border-[#1f1b16]/8 bg-white hover:bg-[#f7f5f0]"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`tabular-nums text-[12px] font-medium ${
                      isSelected || isToday ? "text-[#0f766e]" : "text-[#1f1b16]"
                    }`}
                  >
                    {cell.day}
                  </span>
                  {dayItems.length > 0 && (
                    <span className="tabular-nums text-[10px] text-[#787065]">
                      {pendingCount > 0 ? `${pendingCount} งาน` : "ครบแล้ว"}
                    </span>
                  )}
                </div>

                {dayItems.length > 0 && (
                  <div className="space-y-1 overflow-hidden">
                    {dayItems.slice(0, 2).map((item) => {
                      const meta =
                        CATEGORY_META[item.category] || CATEGORY_META.MEDICATION;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-1 truncate text-[10px] text-[#575047]"
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              item.isCompleted ? "bg-[#15803d]" : meta.dotColor
                            }`}
                          />
                          <span
                            className={`truncate ${
                              item.isCompleted ? "line-through text-[#787065]" : ""
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#1f1b16]/8 pt-3 text-[11px] text-[#787065]">
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} />
              <span>{meta.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Right 5 Cols: Owner Add Reminder Form + Agenda Checklist */}
      <div className="space-y-5 lg:col-span-5">
        <form
          onSubmit={handleCreateReminder}
          className="space-y-3.5 rounded-[14px] border border-[#1f1b16]/10 bg-white p-5"
        >
          <h3 className="text-[15px] font-semibold text-[#1f1b16]">
            เพิ่มรายการแจ้งเตือนดูแลของ {pet.name}
          </h3>

          {error && (
            <div className="rounded-[8px] border border-[#b91c1c]/20 bg-[#b91c1c]/8 px-3 py-2 text-[12px] text-[#b91c1c]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#575047]">
              สิ่งที่ต้องทำ
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ป้อนยาบำรุงข้อ, หยดเห็บหมัดรายเดือน, เช็ดช่องหู"
              className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-3 text-[13px] text-[#1f1b16] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">
                หมวดหมู่
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2 text-[12px] text-[#1f1b16]"
              >
                <option value="MEDICATION">ยาและวิตามิน</option>
                <option value="DEWORMING">เห็บหมัด/พยาธิ</option>
                <option value="GROOMING">อาบน้ำ/เช็ดหู</option>
                <option value="CHECKUP">นัดตรวจสุขภาพ</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">
                วันที่กำหนด
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-[12px] text-[#1f1b16]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#575047]">
                เวลา
              </label>
              <input
                type="time"
                required
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                className="tabular-nums mt-1 h-9 w-full rounded-[8px] border border-[#1f1b16]/15 bg-[#f7f5f0] px-2.5 text-[12px] text-[#1f1b16]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#0f766e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#115e59] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>{saving ? "กำลังเพิ่ม..." : "บันทึกการแจ้งเตือน"}</span>
          </button>
        </form>

        {/* Agenda List */}
        <div className="rounded-[14px] border border-[#1f1b16]/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1b16]/8 pb-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#1f1b16]">
                {selectedDate
                  ? `รายการของวันที่ ${selectedDate}`
                  : `รายการแจ้งเตือนทั้งหมด (${visibleReminders.length})`}
              </h3>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="mt-0.5 text-[12px] font-medium text-[#0f766e] hover:underline"
                >
                  แสดงรายการทุกวัน
                </button>
              )}
            </div>

            <div className="flex gap-1 rounded-[8px] bg-[#f7f5f0] p-1 text-[11px]">
              {[
                { key: "ALL", label: "ทั้งหมด" },
                { key: "PENDING", label: "ค้างอยู่" },
                { key: "DONE", label: "เสร็จแล้ว" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() =>
                    setStatusFilter(tab.key as "ALL" | "PENDING" | "DONE")
                  }
                  className={`rounded-[6px] px-2.5 py-1 font-medium transition-colors ${
                    statusFilter === tab.key
                      ? "bg-white text-[#1f1b16]"
                      : "text-[#787065] hover:text-[#1f1b16]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleReminders.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[#787065]">
              ไม่มีรายการแจ้งเตือนในช่วงที่เลือก
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {visibleReminders.map((r) => {
                const meta =
                  CATEGORY_META[r.category] || CATEGORY_META.MEDICATION;
                return (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-3 rounded-[10px] border border-[#1f1b16]/8 bg-[#f7f5f0]/70 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggle(r.id, r.isCompleted)}
                      className="flex flex-1 items-start gap-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                          r.isCompleted
                            ? "border-[#0f766e] bg-[#0f766e] text-white"
                            : "border-[#1f1b16]/25 bg-white"
                        }`}
                      >
                        {r.isCompleted && (
                          <Check className="h-3 w-3" strokeWidth={2} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[13px] font-medium ${
                            r.isCompleted
                              ? "line-through text-[#787065]"
                              : "text-[#1f1b16]"
                          }`}
                        >
                          {r.title}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#787065]">
                          <span
                            className={`rounded-[4px] px-1.5 py-0.5 font-medium ${meta.chipBg} ${meta.chipText}`}
                          >
                            {meta.label}
                          </span>
                          <span className="tabular-nums inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" strokeWidth={1.5} />
                            {r.dueDate} · {r.timeLabel} น.
                          </span>
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[#787065] transition-colors hover:bg-[#b91c1c]/8 hover:text-[#b91c1c]"
                      title="ลบรายการแจ้งเตือนนี้"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
