"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Stethoscope } from "lucide-react";

export default function StaffBackofficeLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password, portal: "BACKOFFICE" }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        setLoading(false);
        return;
      }

      router.push("/backoffice");
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ฐานข้อมูลได้");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f5f0] px-4 py-12 text-[#1f1b16]">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#1f1b16]/10 bg-white p-7 sm:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#0f766e]">
              <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-base font-semibold tracking-tight">OurVet AI</span>
          </div>
          <span className="rounded bg-[#1f1b16] px-2 py-0.5 text-[11px] text-[#f7f5f0]">
            เจ้าหน้าที่คลินิก
          </span>
        </div>

        <h1 className="mt-6 text-[24px] leading-[1.2] font-semibold tracking-tight text-[#1f1b16]">
          เข้าสู่ระบบหลังบ้าน
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
          สำหรับสัตวแพทย์และผู้ดูแลระบบเท่านั้น
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-[#b91c1c]/20 bg-[#b91c1c]/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#b91c1c]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#575047]">
              ชื่อผู้ใช้เจ้าหน้าที่
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="กรอกชื่อผู้ใช้"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575047]">รหัสผ่าน</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่าน"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-lg bg-[#1f1b16] px-4 text-sm font-medium text-[#f7f5f0] transition-colors duration-150 hover:bg-[#332d25] disabled:opacity-50"
          >
            {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบหลังบ้าน"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#1f1b16]/8 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#787065] hover:text-[#1f1b16]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>กลับสู่หน้าหลัก</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
