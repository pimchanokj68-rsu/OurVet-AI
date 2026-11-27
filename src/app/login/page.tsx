"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Dog,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import LineLogoIcon from "@/components/LineLogoIcon";
import { isSafeInternalPath } from "@/lib/validation";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  line_not_configured:
    "ยังไม่ได้ตั้งค่า Channel ID และ Channel Secret ของ LINE Login",
  line_cancelled: "ยกเลิกการเข้าสู่ระบบด้วย LINE",
  line_state_mismatch: "เซสชันการยืนยันตัวตน LINE หมดอายุ กรุณาลองใหม่อีกครั้ง",
  line_oauth_failed:
    "เชื่อมต่อ LINE Login ไม่สำเร็จ กรุณาตรวจสอบ Callback URL ใน LINE Developers Console ให้ตรงกับ http://localhost:3000/api/auth/line/callback",
  account_disabled: "บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ",
};

function LoginWorkspaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customRedirect = searchParams.get("redirect");
  const safeRedirect = isSafeInternalPath(customRedirect) ? customRedirect : null;
  const initialMode = searchParams.get("mode");
  const oauthErrorKey = searchParams.get("error") || "";

  const [step, setStep] = useState<"CHOICE" | "CREDENTIALS">(
    initialMode === "credentials" ? "CREDENTIALS" : "CHOICE"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const displayError =
    error || (oauthErrorKey ? OAUTH_ERROR_MESSAGES[oauthErrorKey] || "" : "");

  const lineLoginHref = safeRedirect
    ? `/api/auth/line?redirect=${encodeURIComponent(safeRedirect)}`
    : "/api/auth/line";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        setLoading(false);
        return;
      }
      const isStaff = data.user?.role === "VET" || data.user?.role === "ADMIN";
      const target = isStaff
        ? data.redirectTo || "/backoffice"
        : safeRedirect || data.redirectTo || "/dashboard";
      router.push(target);
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16] lg:grid lg:grid-cols-12">
      {/* Left Sign-In Studio (5 cols on desktop) */}
      <section className="flex min-h-screen flex-col justify-between bg-white px-6 py-8 sm:px-10 lg:col-span-5 lg:px-12">
        {/* Quiet Top Header (aligned to same 380px vertical axis) */}
        <div className="mx-auto flex h-10 w-full max-w-[380px] items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 text-[#1f1b16]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#0f766e]">
              <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-base font-semibold tracking-tight">OurVet AI</span>
          </Link>

          <Link
            href="/"
            className="text-xs text-[#787065] transition-colors duration-150 hover:text-[#1f1b16]"
          >
            หน้าหลักเว็บไซต์
          </Link>
        </div>

        {/* Center Authentication Flow */}
        <div className="mx-auto my-12 w-full max-w-[380px]">
          {step === "CHOICE" ? (
            <div>
              <h1 className="text-[26px] leading-[1.2] font-semibold tracking-tight text-[#1f1b16]">
                เข้าสู่ระบบ OurVet AI
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#575047]">
                ดูแผนอาหาร สมุดวัคซีน ปฏิทินดูแล และส่งเคสให้สัตวแพทย์ตรวจ
              </p>

              {displayError && (
                <div className="mt-5 rounded-lg border border-[#b91c1c]/20 bg-[#b91c1c]/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#b91c1c]">
                  {displayError}
                </div>
              )}

              <div className="mt-7 space-y-3">
                {/* Choice 1: Official LINE OAuth 2.0 */}
                <a
                  href={lineLoginHref}
                  className="flex h-11 w-full items-center justify-center gap-2.5 rounded-[10px] bg-[#06C755] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#05b34c] focus:ring-2 focus:ring-[#06C755]/30 focus:outline-none"
                >
                  <LineLogoIcon />
                  <span>เข้าสู่ระบบด้วย LINE</span>
                </a>

                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-[#1f1b16]/10" />
                  <span className="text-xs text-[#787065]">หรือ</span>
                  <div className="h-px flex-1 bg-[#1f1b16]/10" />
                </div>

                {/* Choice 2: Switch to Account Credentials View */}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep("CREDENTIALS");
                  }}
                  className="flex h-11 w-full items-center justify-between rounded-[10px] border border-[#1f1b16]/14 bg-[#f7f5f0]/75 px-4 text-sm font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1] focus:ring-2 focus:ring-[#0f766e]/20 focus:outline-none"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex w-5 justify-center text-[#575047]">
                      <KeyRound className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span>ใช้ชื่อผู้ใช้หรืออีเมล</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#787065]" strokeWidth={1.5} />
                </button>

                {/* Choice 3: Natural Guest Entry — No Registration Required */}
                <Link
                  href="/calculator"
                  className="flex h-11 w-full items-center justify-between rounded-[10px] border border-[#1f1b16]/10 bg-white px-4 text-sm text-[#575047] transition-colors duration-150 hover:bg-[#f7f5f0] hover:text-[#1f1b16]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex w-5 justify-center text-[#787065]">
                      <Calculator className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span>ทดลองคำนวณโดยไม่สมัคร</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#787065]" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="mt-8 border-t border-[#1f1b16]/8 pt-5 text-xs text-[#575047]">
                ยังไม่มีบัญชี?{" "}
                <Link
                  href="/register"
                  className="font-medium text-[#0f766e] transition-colors duration-150 hover:text-[#115e59] hover:underline"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("CHOICE");
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#575047] transition-colors duration-150 hover:text-[#1f1b16]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>วิธีอื่น</span>
              </button>

              <h1 className="mt-4 text-[24px] leading-[1.2] font-semibold tracking-tight text-[#1f1b16]">
                เข้าสู่ระบบ
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
                กรอกชื่อผู้ใช้หรืออีเมลและรหัสผ่าน
              </p>

              {displayError && (
                <div className="mt-4 rounded-lg border border-[#b91c1c]/20 bg-[#b91c1c]/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#b91c1c]">
                  {displayError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#575047]">
                    ชื่อผู้ใช้หรืออีเมล
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ชื่อผู้ใช้หรืออีเมล"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-[#1f1b16]/15 bg-white px-3.5 text-sm text-[#1f1b16] transition-colors duration-150 focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/15 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#575047]">
                    รหัสผ่าน
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="รหัสผ่าน"
                      className="h-11 w-full rounded-[10px] border border-[#1f1b16]/15 bg-white pr-10 pl-3.5 text-sm text-[#1f1b16] transition-colors duration-150 focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#787065] transition-colors duration-150 hover:text-[#1f1b16]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-[10px] bg-[#0f766e] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] focus:ring-2 focus:ring-[#0f766e]/25 focus:outline-none disabled:opacity-50"
                >
                  {loading ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ"}
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#1f1b16]/8 pt-4 text-xs text-[#575047]">
                <a
                  href={lineLoginHref}
                  className="text-[#575047] transition-colors duration-150 hover:text-[#1f1b16] hover:underline"
                >
                  สลับไปเข้าสู่ระบบด้วย LINE
                </a>
                <Link
                  href="/register"
                  className="font-medium text-[#0f766e] transition-colors duration-150 hover:text-[#115e59] hover:underline"
                >
                  สมัครสมาชิกใหม่
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Quiet Bottom Clinical Privacy Note (aligned to same 380px vertical axis) */}
        <div className="mx-auto w-full max-w-[380px] text-xs text-[#787065]">
          ข้อมูลสัตว์เลี้ยงจัดเก็บแยกเฉพาะบัญชีของคุณ
        </div>
      </section>

      {/* Right Clinical World & Real Product Record Preview (7 cols on desktop) */}
      <aside className="hidden border-l border-[#1f1b16]/8 bg-[#f7f5f0] p-10 lg:col-span-7 lg:flex lg:flex-col lg:justify-center xl:p-14">
        <div className="mx-auto w-full max-w-[600px] space-y-5">
          {/* Real Clinic Scene Visual */}
          <div className="overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-[#efeae1]">
            <Image
              src="/hero-clinic.jpg"
              alt="โต๊ะตรวจสุขภาพและชั่งตวงอาหารสัตว์เลี้ยง OurVet AI"
              width={1200}
              height={675}
              priority
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          {/* Real Product Preview Card with Signature BCS 1-9 Ruler */}
          <div className="rounded-2xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1f1b16]/8 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#575047]">
                  <Dog className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#1f1b16]">
                      น้องโมจิ (Mochi)
                    </span>
                    <span className="font-mono text-xs text-[#787065] tabular-nums">
                      #900115001284930
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#575047]">
                    เฟรนช์ บูลด็อก · อายุ 2 ปี 4 เดือน · ทำหมันแล้ว
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-md border border-[#15803d]/20 bg-[#15803d]/8 px-2.5 py-1 text-xs text-[#15803d]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>สัตวแพทย์รับรองสูตรอาหาร</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-[#f7f5f0] p-3">
                <div className="text-[11px] text-[#787065]">พลังงานต่อวัน (MER)</div>
                <div className="mt-1 text-base font-medium text-[#1f1b16] tabular-nums">
                  556 kcal
                </div>
              </div>
              <div className="rounded-lg bg-[#f7f5f0] p-3">
                <div className="text-[11px] text-[#787065]">ปริมาณตวงต่อมื้อ</div>
                <div className="mt-1 text-base font-medium text-[#1f1b16] tabular-nums">
                  79 กรัม
                </div>
              </div>
              <div className="rounded-lg bg-[#f7f5f0] p-3">
                <div className="text-[11px] text-[#787065]">งบอาหารปลอดสารแพ้</div>
                <div className="mt-1 text-base font-medium text-[#0f766e] tabular-nums">
                  ฿1,089/เดือน
                </div>
              </div>
            </div>

            {/* Signature Detail: Clinical BCS 1-9 Ruler */}
            <div className="mt-4 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#575047]">ดัชนีหุ่นคลินิก (BCS)</span>
                <span className="font-medium text-[#1f1b16] tabular-nums">
                  6/9 · เริ่มมีน้ำหนักเกิน (13.2 กก.)
                </span>
              </div>
              <div className="mt-2 grid grid-cols-9 gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((score) => (
                  <div key={score} className="space-y-1 text-center">
                    <div
                      className={`h-1.5 rounded-full ${
                        score === 6
                          ? "bg-[#0f766e]"
                          : score >= 4 && score <= 5
                          ? "bg-[#0f766e]/25"
                          : "bg-[#1f1b16]/10"
                      }`}
                    />
                    <div
                      className={`text-[10px] tabular-nums ${
                        score === 6 ? "font-medium text-[#0f766e]" : "text-[#787065]"
                      }`}
                    >
                      {score}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f7f5f0] text-sm text-[#787065]">
          กำลังโหลดหน้าเข้าสู่ระบบ...
        </div>
      }
    >
      <LoginWorkspaceInner />
    </Suspense>
  );
}
