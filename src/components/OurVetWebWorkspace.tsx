"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Cat,
  ChevronRight,
  Dog,
  Home,
  Info,
  LayoutGrid,
  LogOut,
  Pencil,
  Plus,
  Scale,
  ScanLine,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import PetDietPanel from "./workspace/PetDietPanel";
import PetInfoPanel from "./workspace/PetInfoPanel";
import PetOverviewPanel, { WorkspaceSectionKey } from "./workspace/PetOverviewPanel";
import PetRemindersPanel from "./workspace/PetRemindersPanel";
import PetScanPanel from "./workspace/PetScanPanel";
import PetVaccinePanel from "./workspace/PetVaccinePanel";
import { ALLERGEN_LABEL_MAP } from "@/lib/constants";
import { EnrichedPetProfile } from "@/types/petWorkspace";

const NAV_ITEMS = [
  { key: "OVERVIEW", label: "ภาพรวม", icon: LayoutGrid },
  { key: "INFO", label: "ข้อมูลประจำตัว", icon: Info },
  { key: "VACCINE", label: "สมุดวัคซีน", icon: ShieldCheck },
  { key: "REMINDERS", label: "ปฏิทินแจ้งเตือน", icon: CalendarDays },
  { key: "DIET", label: "โภชนาการและงบ", icon: Scale },
  { key: "SCAN", label: "ส่งเคสตรวจ", icon: ScanLine },
] as const;

export default function OurVetWebWorkspace({
  ownerName,
  ownerAvatarUrl,
  isLineConnected,
  pets,
  initialPetId,
}: {
  ownerName: string;
  ownerAvatarUrl?: string | null;
  isLineConnected?: boolean;
  pets: EnrichedPetProfile[];
  initialPetId?: number | null;
}) {
  const router = useRouter();
  const [selectedPetIdx, setSelectedPetIdx] = useState(() => {
    if (!initialPetId) return 0;
    const found = pets.findIndex((p) => p.id === initialPetId);
    return found >= 0 ? found : 0;
  });
  const [activeSection, setActiveSection] = useState<WorkspaceSectionKey>("OVERVIEW");

  const pet = pets[selectedPetIdx] || pets[0];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (!pet) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f5f0] px-6 text-center">
        <div className="w-full max-w-md rounded-2xl border border-[#1f1b16]/10 bg-white p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#0f766e]">
            <Stethoscope className="h-5 w-5" strokeWidth={1.5} />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-[#1f1b16]">
            ยังไม่มีสัตว์เลี้ยงในระบบ
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#575047]">
            เพิ่มโปรไฟล์ตัวแรกเพื่อคำนวณแคลอรี คัดกรองสารแพ้ และดูแลสมุดวัคซีน
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/pets/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>เพิ่มสัตว์เลี้ยงตัวแรก</span>
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#1f1b16]/14 bg-[#f7f5f0] px-4 text-sm font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1]"
            >
              <Home className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
              <span>กลับหน้าหลัก</span>
            </Link>
          </div>
          <div className="mt-5 border-t border-[#1f1b16]/8 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-[#787065] transition-colors duration-150 hover:text-[#b91c1c]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.key === activeSection)?.label ?? "ภาพรวม";

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f5f0] text-[#1f1b16] lg:flex-row">
      {/* Left Desktop Sidebar (256px) */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#1f1b16]/10 bg-[#efeae1]/65 p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div>
          {/* Brand Row + Mobile Quick Actions */}
          <div className="flex h-10 items-center justify-between gap-2 px-2">
            <Link
              href="/"
              title="กลับหน้าหลัก OurVet AI"
              className="group flex items-center gap-2.5 text-[#1f1b16] transition-opacity duration-150 hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-white text-[#0f766e] transition-colors duration-150 group-hover:border-[#0f766e]/40">
                <Stethoscope className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span className="text-base font-semibold tracking-tight text-[#1f1b16] transition-colors duration-150 group-hover:text-[#0f766e]">
                OurVet AI
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0f766e]/30 bg-[#0f766e]/8 px-2.5 text-xs font-medium text-[#0f766e] transition-colors duration-150 hover:bg-[#0f766e] hover:text-white lg:hidden"
              >
                <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>กลับหน้าหลัก</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="ออกจากระบบ"
                title="ออกจากระบบ"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f1b16]/10 bg-white text-[#575047] transition-colors duration-150 hover:text-[#b91c1c] lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Multi-Pet Switcher */}
          <div className="mt-6 mb-2 flex items-center justify-between px-2 text-xs text-[#787065]">
            <span>สัตว์เลี้ยงของคุณ</span>
            <Link
              href="/pets/new"
              className="inline-flex items-center gap-1 text-[#0f766e] transition-colors duration-150 hover:text-[#115e59]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>เพิ่ม</span>
            </Link>
          </div>

          <div className="space-y-1">
            {pets.map((p, idx) => {
              const active = idx === selectedPetIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPetIdx(idx)}
                  className={`flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-sm transition-colors duration-150 ${
                    active
                      ? "border border-[#1f1b16]/10 bg-white font-medium text-[#1f1b16]"
                      : "text-[#575047] hover:bg-[#efeae1] hover:text-[#1f1b16]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {p.photoDataUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={p.photoDataUrl}
                        alt={p.name}
                        className="h-5 w-5 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex w-4 shrink-0 justify-center text-[#787065]">
                        {p.species === "DOG" ? (
                          <Dog className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <Cat className="h-4 w-4" strokeWidth={1.5} />
                        )}
                      </span>
                    )}
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="text-xs text-[#787065] tabular-nums">{p.weightKg} กก.</span>
                </button>
              );
            })}
          </div>

          {/* Workspace Navigation */}
          <div className="mt-6 mb-2 px-2 text-xs text-[#787065]">เมนูเวชระเบียน</div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveSection(item.key)}
                  className={`flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150 lg:w-full ${
                    active
                      ? "border border-[#1f1b16]/10 bg-white font-medium text-[#1f1b16]"
                      : "text-[#575047] hover:bg-[#efeae1] hover:text-[#1f1b16]"
                  }`}
                >
                  <span className="flex w-4 shrink-0 justify-center">
                    <Icon
                      className={`h-4 w-4 ${active ? "text-[#0f766e]" : "text-[#787065]"}`}
                      strokeWidth={1.5}
                    />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="mt-6 hidden space-y-2 border-t border-[#1f1b16]/10 pt-4 lg:block">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#1f1b16]/10 bg-white p-2.5">
            {ownerAvatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={ownerAvatarUrl}
                alt={ownerName}
                className="h-8 w-8 shrink-0 rounded-full border border-[#1f1b16]/10 object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0f766e]/12 text-xs font-semibold text-[#0f766e]">
                {ownerName.trim().charAt(0) || "U"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[#1f1b16]">{ownerName}</div>
              <div className="truncate text-[11px] text-[#787065]">
                {isLineConnected ? "เข้าสู่ระบบผ่าน LINE" : "บัญชีเจ้าของสัตว์เลี้ยง"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#b91c1c]/22 bg-[#b91c1c]/8 px-3 text-xs font-medium text-[#b91c1c] transition-colors duration-150 hover:bg-[#b91c1c] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 hidden h-16 border-b border-[#1f1b16]/10 bg-white/95 backdrop-blur-sm lg:block">
          <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-8">
            <nav aria-label="ตำแหน่งปัจจุบัน" className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="truncate text-[#787065]">สัตว์เลี้ยงของฉัน</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#787065]/60" strokeWidth={1.5} />
              <span className="truncate font-medium text-[#1f1b16]">{activeNavLabel}</span>
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden items-center gap-1 xl:flex">
                <Link
                  href="/calculator"
                  className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs text-[#575047] transition-colors duration-150 hover:bg-[#f7f5f0] hover:text-[#1f1b16]"
                >
                  คำนวณแคลอรี
                </Link>
                <Link
                  href="/breeds"
                  className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs text-[#575047] transition-colors duration-150 hover:bg-[#f7f5f0] hover:text-[#1f1b16]"
                >
                  คลังสายพันธุ์
                </Link>
              </div>
              <div className="hidden h-4 w-px bg-[#1f1b16]/10 xl:block" />
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#0f766e]/30 bg-[#0f766e]/8 px-3.5 text-xs font-medium text-[#0f766e] transition-colors duration-150 hover:bg-[#0f766e] hover:text-white"
              >
                <Home className="h-4 w-4" strokeWidth={1.5} />
                <span>กลับหน้าหลัก</span>
              </Link>
            </div>
          </div>
        </div>

        <main className="flex-1">
          <div className="mx-auto max-w-[1440px] px-6 py-6 lg:px-8 lg:py-8">
            <header className="space-y-5 border-b border-[#1f1b16]/10 pb-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveSection("INFO")}
                    title="คลิกดูบัตรประจำตัวและอัปโหลดรูปภาพ"
                    className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#1f1b16]/10 bg-white text-[#575047] transition-colors hover:border-[#0f766e]"
                  >
                    {pet.photoDataUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={pet.photoDataUrl}
                        alt={pet.name}
                        className="h-full w-full object-cover"
                      />
                    ) : pet.species === "DOG" ? (
                      <Dog className="h-6 w-6" strokeWidth={1.5} />
                    ) : (
                      <Cat className="h-6 w-6" strokeWidth={1.5} />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-[26px] leading-[1.15] font-semibold tracking-tight text-[#1f1b16]">
                        เวชระเบียนของ {pet.name}
                      </h1>
                      <button
                        type="button"
                        onClick={() => setActiveSection("INFO")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#1f1b16]/12 bg-white px-3 text-xs text-[#575047] transition-colors duration-150 hover:bg-[#efeae1] hover:text-[#1f1b16]"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>แก้ไขข้อมูลประจำตัว</span>
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-[#575047]">
                      {pet.breed.nameTh} ({pet.breed.nameEn}) · อายุ {pet.nutrition.ageText} ·{" "}
                      {pet.isNeutered ? "ทำหมันแล้ว" : "ยังไม่ทำหมัน"}
                      {pet.primaryClinic ? ` · ${pet.primaryClinic}` : ""}
                    </p>
                  </div>
                </div>

                {pet.allergies.length > 0 && (
                  <div className="rounded-lg border border-[#b91c1c]/20 bg-white px-3.5 py-2 text-xs">
                    <div className="flex items-center gap-2 font-medium text-[#b91c1c]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#b91c1c]" />
                      <span>แพ้อาหารที่ต้องงด</span>
                    </div>
                    <div className="mt-1 text-[#575047]">
                      {pet.allergies.map((a) => ALLERGEN_LABEL_MAP[a] || a).join(" · ")}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {NAV_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeSection === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveSection(tab.key)}
                      className={`inline-flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-[13px] transition-colors duration-150 ${
                        active
                          ? "border-[#0f766e] bg-[#0f766e]/10 font-medium text-[#0f766e]"
                          : "border-[#1f1b16]/10 bg-white text-[#575047] hover:bg-[#efeae1]/70 hover:text-[#1f1b16]"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          active ? "bg-[#0f766e] text-white" : "bg-[#efeae1] text-[#575047]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </header>

            {activeSection === "OVERVIEW" && (
              <PetOverviewPanel key={pet.id} pet={pet} onNavigateSection={setActiveSection} />
            )}
            {activeSection === "SCAN" && <PetScanPanel key={pet.id} pet={pet} />}
            {activeSection === "DIET" && <PetDietPanel key={pet.id} pet={pet} />}
            {activeSection === "INFO" && (
              <PetInfoPanel
                key={pet.id}
                pet={pet}
                onPetDeleted={() => {
                  setSelectedPetIdx(0);
                  setActiveSection("OVERVIEW");
                  router.refresh();
                }}
              />
            )}
            {activeSection === "VACCINE" && <PetVaccinePanel key={pet.id} pet={pet} />}
            {activeSection === "REMINDERS" && <PetRemindersPanel key={pet.id} pet={pet} />}
          </div>
        </main>
      </div>
    </div>
  );
}
