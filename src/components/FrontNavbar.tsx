import Link from "next/link";
import { LayoutGrid, Stethoscope } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import FrontNavLinks from "./FrontNavLinks";
import LogoutButton from "./LogoutButton";

export default async function FrontNavbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-[#1f1b16]/10 bg-[#f7f5f0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Primary Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[#1f1b16]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-white text-[#0f766e]">
              <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[17px] font-semibold tracking-tight">OurVet AI</span>
          </Link>

          <FrontNavLinks />
        </div>

        {/* Right: Quiet Auth Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          {!user && (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap text-sm text-[#575047] transition-colors duration-150 hover:text-[#1f1b16]"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-[#0f766e] px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] active:scale-[0.98] sm:px-4"
              >
                สมัครสมาชิก
              </Link>
            </>
          )}

          {user && user.role === "OWNER" && (
            <>
              <Link
                href="/pets/new"
                className="hidden text-sm text-[#575047] transition-colors duration-150 hover:text-[#1f1b16] lg:inline"
              >
                เพิ่มสัตว์เลี้ยง
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0f766e] px-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] active:scale-[0.98] sm:px-4"
              >
                <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>สัตว์เลี้ยงของฉัน</span>
              </Link>
              <LogoutButton variant="front" />
            </>
          )}

          {user && (user.role === "VET" || user.role === "ADMIN") && (
            <>
              <Link
                href="/backoffice"
                className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1f1b16] px-3 text-sm font-medium text-[#f7f5f0] transition-colors duration-150 hover:bg-[#332d25] active:scale-[0.98] sm:px-4"
              >
                <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{user.role === "VET" ? "หน้าตรวจเคส" : "ระบบหลังบ้าน"}</span>
              </Link>
              <LogoutButton variant="front" />
            </>
          )}
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <FrontNavLinks mobile />
    </header>
  );
}
