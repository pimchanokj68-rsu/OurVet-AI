import Link from "next/link";
import { Stethoscope } from "lucide-react";

export default function FrontFooter() {
  return (
    <footer className="mt-20 border-t border-[#1f1b16]/10 bg-[#f7f5f0]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center lg:px-8">
        <div className="flex items-center gap-2.5 text-sm text-[#575047]">
          <Stethoscope className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
          <span className="font-medium text-[#1f1b16]">OurVet AI</span>
          <span className="text-[#787065]">·</span>
          <span>ดูแลสุขภาพและโภชนาการสัตว์เลี้ยง</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#787065]">
          <Link href="/calculator" className="transition-colors duration-150 hover:text-[#1f1b16]">
            คำนวณแคลอรี
          </Link>
          <Link href="/breeds" className="transition-colors duration-150 hover:text-[#1f1b16]">
            คลังสายพันธุ์
          </Link>
          <Link href="/rbac" className="transition-colors duration-150 hover:text-[#1f1b16]">
            สิทธิ์การใช้งาน (RBAC)
          </Link>
          <Link href="/backoffice/login" className="transition-colors duration-150 hover:text-[#1f1b16]">
            สำหรับเจ้าหน้าที่
          </Link>
        </div>
      </div>
    </footer>
  );
}
