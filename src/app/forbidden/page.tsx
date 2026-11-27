import Link from "next/link";
import { ArrowLeft, Home, ShieldAlert } from "lucide-react";
import FrontNavbar from "@/components/FrontNavbar";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_BADGE_CONFIG } from "@/lib/constants";

export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const zone = params.zone || "backoffice";
  const currentRole = user?.role ?? "GUEST";
  const badge = ROLE_BADGE_CONFIG[currentRole];

  let reasonText =
    "พื้นที่ระบบหลังบ้าน (/backoffice) สงวนสิทธิ์เฉพาะบทบาทสัตวแพทย์ (Vet / Specialist) และผู้ดูแลระบบ (System Admin) เท่านั้น";
  if (zone === "admin-users") {
    reasonText =
      "เมนูจัดการผู้ใช้งาน (/backoffice/users) สงวนสิทธิ์เฉพาะผู้ดูแลระบบสูงสุด (System Admin) เท่านั้น";
  } else if (zone === "owner-only") {
    reasonText =
      "หน้าเวชระเบียนสัตว์เลี้ยงส่วนตัวสงวนสิทธิ์เฉพาะบทบาทเจ้าของสัตว์เลี้ยง (Pet Owner) เท่านั้น";
  }

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <div className="mx-auto max-w-xl px-6 py-20">
        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-[#b91c1c]">
            <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
            <span>HTTP 403 Forbidden · RBAC Policy Enforcement</span>
          </div>

          <h1 className="mt-3 text-[24px] leading-[1.2] font-medium text-[#1f1b16]">
            ปฏิเสธการเข้าถึงตามสิทธิ์บทบาทผู้ใช้งาน
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#575047]">{reasonText}</p>

          <div className="mt-5 rounded-lg bg-[#f7f5f0] px-4 py-3 text-xs text-[#575047]">
            บทบาทปัจจุบันของคุณ: <span className="font-medium text-[#1f1b16]">{badge.label}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={
                user?.role === "VET" || user?.role === "ADMIN"
                  ? "/backoffice"
                  : user?.role === "OWNER"
                  ? "/dashboard"
                  : "/"
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0f766e] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span>
                {user?.role === "VET"
                  ? "กลับหน้าตรวจเคส"
                  : user?.role === "ADMIN"
                  ? "กลับระบบหลังบ้าน"
                  : user?.role === "OWNER"
                  ? "กลับแดชบอร์ดสัตว์เลี้ยง"
                  : "กลับหน้าหลัก"}
              </span>
            </Link>
            {user && (
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#1f1b16]/14 bg-[#f7f5f0] px-4 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1]"
              >
                <Home className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
                <span>กลับหน้าหลัก</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
