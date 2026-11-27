"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton({ variant = "front" }: { variant?: "front" | "back" }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(variant === "back" ? "/backoffice/login" : "/login");
    router.refresh();
  }

  if (variant === "back") {
    return (
      <button
        type="button"
        onClick={handleLogout}
        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#b91c1c]/22 bg-[#b91c1c]/8 px-3 text-xs font-medium text-[#b91c1c] transition-colors duration-150 hover:bg-[#b91c1c] hover:text-white"
      >
        <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
        <span>ออกจากระบบ</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      aria-label="ออกจากระบบ"
      title="ออกจากระบบ"
      className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#1f1b16]/12 bg-white px-2.5 text-xs text-[#575047] transition-colors duration-150 hover:bg-[#efeae1] hover:text-[#b91c1c] sm:px-3"
    >
      <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
      <span className="hidden sm:inline">ออกจากระบบ</span>
    </button>
  );
}
