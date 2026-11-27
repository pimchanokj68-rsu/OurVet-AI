"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, Home, PawPrint } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "หน้าหลัก", icon: Home },
  { href: "/calculator", label: "คำนวณแคลอรี", icon: Calculator },
  { href: "/breeds", label: "คลังสายพันธุ์", icon: PawPrint },
];

export default function FrontNavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav
        aria-label="เมนูหลัก"
        className="flex items-center gap-1 overflow-x-auto border-t border-[#1f1b16]/8 bg-[#f7f5f0]/95 px-4 py-1.5 md:hidden"
      >
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors duration-150 ${
                active
                  ? "bg-[#efeae1] font-medium text-[#1f1b16]"
                  : "text-[#575047] hover:bg-[#efeae1]/70 hover:text-[#1f1b16]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${active ? "text-[#0f766e]" : "text-[#787065]"}`}
                strokeWidth={1.5}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="เมนูหลัก" className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm transition-colors duration-150 ${
              active
                ? "bg-[#efeae1] font-medium text-[#1f1b16]"
                : "text-[#575047] hover:bg-[#efeae1]/70 hover:text-[#1f1b16]"
            }`}
          >
            <Icon
              className={`h-4 w-4 ${active ? "text-[#0f766e]" : "text-[#787065]"}`}
              strokeWidth={1.5}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
