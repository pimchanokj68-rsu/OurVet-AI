"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stethoscope } from "lucide-react";
import LineLogoIcon from "@/components/LineLogoIcon";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "สมัครสมาชิกไม่สำเร็จ");
        setLoading(false);
        return;
      }
      router.push("/pets/new");
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f5f0] px-4 py-12 text-[#1f1b16]">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#1f1b16]/10 bg-white p-7 sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2.5 text-[#1f1b16]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#0f766e]">
            <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span className="text-base font-semibold tracking-tight">OurVet AI</span>
        </Link>

        <h1 className="mt-6 text-[24px] leading-[1.2] font-semibold tracking-tight text-[#1f1b16]">
          สมัครสมาชิก
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
          บันทึกเวชระเบียน คำนวณแคลอรี และสมุดวัคซีนส่วนตัว
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-[#b91c1c]/20 bg-[#b91c1c]/5 px-3.5 py-2.5 text-xs text-[#b91c1c]">
            {error}
          </div>
        )}

        <div className="mt-6">
          <a
            href="/api/auth/line?redirect=/pets/new"
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#06C755] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#05b34c]"
          >
            <LineLogoIcon />
            <span>ดำเนินการต่อด้วย LINE</span>
          </a>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#1f1b16]/10" />
          <span className="text-[11px] text-[#787065]">หรือสมัครด้วยอีเมล</span>
          <div className="h-px flex-1 bg-[#1f1b16]/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#575047]">
              ชื่อ - นามสกุล หรือชื่อเล่น
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น สมชาย รักสัตว์เลี้ยง"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575047]">อีเมล</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#575047]">
              รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่าน"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] focus:border-[#0f766e] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-lg bg-[#0f766e] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] disabled:opacity-50"
          >
            {loading ? "กำลังสร้างบัญชี..." : "สมัครสมาชิก"}
          </button>
        </form>

        <p className="mt-6 border-t border-[#1f1b16]/8 pt-4 text-center text-xs text-[#575047]">
          มีบัญชีอยู่แล้ว?{" "}
          <Link href="/login" className="font-medium text-[#0f766e] hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
