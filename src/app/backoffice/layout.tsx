import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Database,
  HeartPulse,
  Home,
  LayoutGrid,
  ScanSearch,
  ShoppingBag,
  Stethoscope,
  Syringe,
  Users,
} from "lucide-react";
import { getCurrentUser, RBAC } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function BackofficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/backoffice/login?expired=1");
  if (!RBAC.canAccessBackoffice(user.role)) {
    redirect("/forbidden?zone=backoffice");
  }

  const isVet = user.role === "VET";
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f5f0] text-[#1f1b16] lg:flex-row">
      {/* Warm Clinical Sidebar (264px, aligned 36px rows, sentence-case headers) */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#1f1b16]/10 bg-[#efeae1]/70 p-4 lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div>
          {/* Brand */}
          <div className="flex h-10 items-center justify-between px-2">
            <Link
              href="/"
              title="กลับหน้าหลัก OurVet AI"
              className="group flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-white text-[#0f766e] transition-colors duration-150 group-hover:border-[#0f766e]/40">
                <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span className="text-base font-semibold tracking-tight text-[#1f1b16] transition-colors duration-150 group-hover:text-[#0f766e]">
                OurVet AI
              </span>
            </Link>
            <span className="rounded bg-[#1f1b16]/8 px-2 py-0.5 text-[11px] text-[#575047]">
              {isVet ? "สัตวแพทย์" : "แอดมิน"}
            </span>
          </div>

          {/* Active Staff Summary */}
          <div className="mt-4 rounded-xl border border-[#1f1b16]/10 bg-white p-3.5">
            <div className="flex items-center gap-2 text-xs text-[#0f766e]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0f766e]" />
              <span className="font-medium">
                {isVet ? "สัตวแพทย์ผู้เชี่ยวชาญ (Vet)" : "ผู้ดูแลระบบสูงสุด (Admin)"}
              </span>
            </div>
            <div className="mt-1.5 text-sm font-medium text-[#1f1b16]">{user.name}</div>
            {user.licenseNo && (
              <div className="mt-0.5 text-xs text-[#787065] tabular-nums">
                ใบอนุญาต {user.licenseNo}
              </div>
            )}
          </div>

          {/* Navigation Group 1 */}
          <div className="mt-6 mb-2 px-2 text-xs text-[#787065]">เวชกรรมและข้อมูลหลัก</div>
          <nav className="space-y-1">
            <Link
              href="/backoffice"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
            >
              <LayoutGrid className="h-4 w-4 shrink-0 text-[#787065]" strokeWidth={1.5} />
              <span>ภาพรวม</span>
            </Link>

            <Link
              href="/backoffice/cases"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
            >
              <ScanSearch className="h-4 w-4 shrink-0 text-[#0f766e]" strokeWidth={1.5} />
              <span>ตรวจเคสลูกค้า</span>
            </Link>

            <Link
              href="/backoffice/foods"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 text-[#787065]" strokeWidth={1.5} />
              <span>{isVet ? "รับรองสูตรอาหาร" : "คลังอาหารและราคา"}</span>
            </Link>

            <Link
              href="/backoffice/breeds"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
            >
              <HeartPulse className="h-4 w-4 shrink-0 text-[#787065]" strokeWidth={1.5} />
              <span>สายพันธุ์และโรคเสี่ยง</span>
            </Link>

            <Link
              href="/backoffice/vaccines"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
            >
              <Syringe className="h-4 w-4 shrink-0 text-[#787065]" strokeWidth={1.5} />
              <span>เกณฑ์วัคซีน</span>
            </Link>
          </nav>

          {/* Navigation Group 2 — Admin Only */}
          {isAdmin && (
            <>
              <div className="mt-6 mb-2 px-2 text-xs text-[#787065]">การดูแลระบบ</div>
              <nav className="space-y-1">
                <Link
                  href="/backoffice/users"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-[#575047] transition-colors duration-150 hover:bg-white hover:text-[#1f1b16]"
                >
                  <Users className="h-4 w-4 shrink-0 text-[#787065]" strokeWidth={1.5} />
                  <span>จัดการผู้ใช้</span>
                </Link>
              </nav>
            </>
          )}
        </div>

        {/* Bottom Status */}
        <div className="mt-6 space-y-2 border-t border-[#1f1b16]/10 pt-4">
          <div className="flex items-center gap-2.5 px-2.5 text-xs text-[#787065] tabular-nums">
            <span className="flex w-4 shrink-0 justify-center">
              <Database className="h-4 w-4 text-[#15803d]" strokeWidth={1.5} />
            </span>
            <span>
              {(process.env.DATABASE_URL || "").includes("tidbcloud.com")
                ? "TiDB Cloud (MySQL)"
                : (process.env.DATABASE_URL || "").includes("127.0.0.1") ||
                  (process.env.DATABASE_URL || "").includes("localhost")
                ? "MySQL 127.0.0.1:3307"
                : "Cloud MySQL"}
            </span>
          </div>
          <LogoutButton variant="back" />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#1f1b16]/10 bg-white/95 px-6 backdrop-blur-sm lg:px-8">
          <div className="truncate text-sm font-medium text-[#1f1b16]">
            {isVet
              ? "หน้าตรวจเคส — สัตวแพทย์"
              : "ระบบหลังบ้านแอดมิน — จัดการผู้ใช้ คลังอาหาร และข้อมูลคลินิก"}
          </div>
          <Link
            href="/"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#0f766e]/30 bg-[#0f766e]/8 px-3.5 text-xs font-medium text-[#0f766e] transition-colors duration-150 hover:bg-[#0f766e] hover:text-white"
          >
            <Home className="h-4 w-4" strokeWidth={1.5} />
            <span>กลับหน้าหลัก</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
