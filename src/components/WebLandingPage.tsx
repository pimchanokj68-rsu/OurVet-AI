"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Cat,
  Check,
  Dog,
  Info,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import BcsScaleBar from "./BcsScaleBar";
import { getBreedImage } from "@/lib/breedImages";
import { BCS_DESCRIPTIONS, GeneticRiskItem } from "@/lib/constants";
import { calculatePetNutrition } from "@/lib/nutrition";

export interface LandingBreedItem {
  id: number;
  species: "DOG" | "CAT";
  nameTh: string;
  nameEn: string;
  minWeightKg: number;
  maxWeightKg: number;
  nutritionNote: string;
  risks: GeneticRiskItem[];
}

export default function WebLandingPage({
  breeds,
  userRole = null,
}: {
  breeds: LandingBreedItem[];
  userRole?: "OWNER" | "VET" | "ADMIN" | null;
}) {
  const isVet = userRole === "VET";
  const isStaff = isVet || userRole === "ADMIN";
  const isOwner = userRole === "OWNER";
  const primaryHref = isStaff ? "/backoffice" : isOwner ? "/dashboard" : "/login";
  const heroPrimaryLabel = isVet
    ? "เข้าหน้าตรวจเคส"
    : isStaff
    ? "ไปที่ระบบหลังบ้าน"
    : isOwner
    ? "ดูสัตว์เลี้ยงของฉัน"
    : "เข้าสู่ระบบ";
  const capabilitiesLinkLabel = isVet
    ? "เปิดหน้าตรวจเคส"
    : isStaff
    ? "เปิดระบบหลังบ้าน"
    : isOwner
    ? "ดูสัตว์เลี้ยงของฉัน"
    : "เริ่มสร้างเวชระเบียน";
  const calculatorFooterNote = isVet
    ? "ตรวจเคสลูกค้าและรับรองสูตรอาหารได้ในหน้าตรวจเคส"
    : isStaff
    ? "จัดการผู้ใช้ คลังอาหาร และข้อมูลคลินิกได้ในระบบหลังบ้าน"
    : isOwner
    ? "บันทึกแผนอาหารและสมุดวัคซีนรายตัวได้ในหน้าสัตว์เลี้ยงของฉัน"
    : "ล็อกอินด้วย LINE เพื่อบันทึกประวัติแพ้อาหารและสมุดวัคซีน";
  const calculatorFooterLinkLabel = isVet
    ? "เข้าหน้าตรวจเคส →"
    : isStaff
    ? "ไปที่ระบบหลังบ้าน →"
    : isOwner
    ? "ดูสัตว์เลี้ยงของฉัน →"
    : "เข้าสู่ระบบ →";
  // Smooth GPU Parallax state (scroll + subtle pointer depth)
  const [scrollY, setScrollY] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  // Interactive RER / MER preview state (Guest no-signup mode)
  const [species, setSpecies] = useState<"DOG" | "CAT">("DOG");
  const [weightKg, setWeightKg] = useState<number>(13.2);
  const [bcsScore, setBcsScore] = useState<number>(6);
  const [mealsPerDay, setMealsPerDay] = useState<number>(2);
  const [breedFilter, setBreedFilter] = useState<"ALL" | "DOG" | "CAT">("ALL");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function handleHeroPointerMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  }

  function handleHeroPointerLeave() {
    setPointer({ x: 0, y: 0 });
  }

  const clampedHeroScroll = Math.min(scrollY, 720);
  const bgGridOffset = Math.round(clampedHeroScroll * 0.14);
  const photoParallaxY = Math.round(clampedHeroScroll * 0.16);
  const badgeParallaxY = Math.round(clampedHeroScroll * -0.09);
  const cardParallaxY = Math.round(clampedHeroScroll * -0.06);

  const syntheticBirth = new Date();
  syntheticBirth.setFullYear(syntheticBirth.getFullYear() - 2);

  const calc = calculatePetNutrition({
    species,
    weightKg: Math.max(0.5, weightKg || 1),
    birthDate: syntheticBirth,
    bcsScore,
    isNeutered: true,
    activityLevel: "MODERATE",
    mealsPerDay,
  });

  const estGramsDay = Math.round((calc.merKcal / 3600) * 1000);
  const estGramsMeal = Math.round(estGramsDay / mealsPerDay);

  const visibleBreeds = breeds.filter((b) =>
    breedFilter === "ALL" ? true : b.species === breedFilter
  );

  const CLINICAL_PILLARS = [
    {
      icon: Info,
      title: "บัตรเวชระเบียน",
      desc: "เก็บเลขไมโครชิป กรุ๊ปเลือด คลินิกประจำ และประวัติแพ้อาหารไว้ในหน้าเดียว",
      meta: "รองรับหลายตัวในบัญชีเดียว",
    },
    {
      icon: ShieldCheck,
      title: "สมุดวัคซีนและแจ้งเตือน",
      desc: "บันทึกเข็มวัคซีนพร้อมคำนวณวันฉีดถัดไป และเตือนป้อนยาประจำวัน",
      meta: "คำนวณวันนัดอัตโนมัติ",
    },
    {
      icon: Dog,
      title: "โภชนาการปลอดสารแพ้",
      desc: "คำนวณแคลอรีตาม BCS 1–9 ตัดสูตรที่มีสารแพ้ออก และเทียบงบรายเดือน",
      meta: "ตวงแม่นยำเป็นกรัมต่อมื้อ",
    },
    {
      icon: ScanLine,
      title: "ตรวจฉลากและส่งเคสสัตวแพทย์",
      desc: "ส่งรูปอาการหรือฉลากอาหารเพื่อคัดกรองสารแพ้เบื้องต้น พร้อมสัตวแพทย์ตรวจซ้ำ",
      meta: "สัตวแพทย์ตรวจทานทุกเคส",
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* 1. Multi-Layer Parallax Split Hero */}
      <section
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={handleHeroPointerLeave}
        className="relative overflow-hidden border-b border-[#1f1b16]/8"
      >
        {/* Parallax Layer 0: Architectural Clinical Paper Grid */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(0, ${bgGridOffset}px, 0)`,
            backgroundImage:
              "radial-gradient(rgba(31, 27, 22, 0.08) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          className="pointer-events-none absolute inset-0 opacity-60 will-change-transform"
        />

        <div className="relative mx-auto max-w-[1440px] px-6 pt-12 pb-20 lg:px-8 lg:pt-16 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1f1b16]/10 bg-white px-3 py-1 text-xs text-[#575047]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0f766e]" />
                <span>เวชระเบียนและโภชนาการสัตว์เลี้ยง</span>
              </div>

              <h1 className="mt-5 text-[36px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#1f1b16] sm:text-[44px] lg:text-[50px]">
                วางแผนมื้ออาหารและสุขภาพสัตว์เลี้ยงรายตัว
              </h1>

              <p className="mt-5 max-w-[32rem] text-[16px] leading-[26px] text-[#575047]">
                คำนวณกรัมอาหารตามหุ่น BCS 1–9 คัดกรองสารแพ้ และส่งรูปอาการหรือฉลากอาหารให้สัตวแพทย์ช่วยตรวจทาน
              </p>

              {/* Clean Real-World Primary + Guest No-Signup Secondary Action */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={primaryHref}
                  className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#0f766e] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#115e59] active:scale-[0.98]"
                >
                  <span>{heroPrimaryLabel}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>

                <a
                  href="#guest-calculator"
                  className="inline-flex h-11 items-center rounded-[10px] border border-[#1f1b16]/14 bg-white px-5 text-sm font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1]"
                >
                  {userRole ? "คำนวณพลังงานด่วน" : "ทดลองคำนวณฟรี"}
                </a>
              </div>
            </div>

            {/* Right Multi-Layer Parallax Clinical Scene */}
            <div className="lg:col-span-7">
              <div className="relative">
                {/* Parallax Layer 1: Floating Vaccine & Microchip Status Pill */}
                <div
                  style={{
                    transform: `translate3d(${Math.round(pointer.x * 10)}px, ${
                      badgeParallaxY + Math.round(pointer.y * -6)
                    }px, 0)`,
                  }}
                  className=" right-4 -top-4 z-20 hidden items-center gap-2.5 rounded-xl border border-[#1f1b16]/10 bg-white/95 px-4 py-2.5 shadow-[0_8px_24px_rgba(31,27,22,0.07)] backdrop-blur-sm will-change-transform sm:absolute sm:flex"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15803d]/10 text-[#15803d]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <div>
                    <div className="text-xs font-medium text-[#1f1b16]">
                      สมุดวัคซีนและไมโครชิป
                    </div>
                    <div className="font-mono text-[11px] text-[#787065] tabular-nums">
                      ID #900115001284930 · คุ้มครองครบ
                    </div>
                  </div>
                </div>

                {/* Parallax Layer 2: Deep Framed Clinic Photograph */}
                <div className="overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-[#efeae1]">
                  <div
                    style={{
                      transform: `translate3d(${Math.round(pointer.x * -8)}px, ${
                        photoParallaxY + Math.round(pointer.y * -6)
                      }px, 0) scale(1.08)`,
                    }}
                    className="transition-transform duration-150 ease-out will-change-transform"
                  >
                    <Image
                      src="/hero-clinic.jpg"
                      alt="สุนัขพันธุ์เฟรนช์บูลด็อกและแมวพันธุ์สก็อตติชโฟลด์บนโต๊ะตรวจโภชนาการพร้อมชามอาหารตวงน้ำหนักและหูฟังสัตวแพทย์"
                      width={1344}
                      height={768}
                      priority
                      className="h-[320px] w-full object-cover sm:h-[430px]"
                    />
                  </div>
                </div>

                {/* Parallax Layer 3: Foreground Clinical Nutrition & BCS Card */}
                <div
                  style={{
                    transform: `translate3d(${Math.round(pointer.x * 6)}px, ${
                      cardParallaxY + Math.round(pointer.y * 4)
                    }px, 0)`,
                  }}
                  className="relative z-10 mx-4 -mt-16 rounded-2xl border border-[#1f1b16]/10 bg-white p-5 shadow-[0_12px_32px_rgba(31,27,22,0.07)] transition-transform duration-150 ease-out will-change-transform sm:mx-8 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1f1b16]/8 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Dog className="h-4 w-4 text-[#575047]" strokeWidth={1.5} />
                        <span className="text-[15px] font-medium text-[#1f1b16]">
                          น้องโมจิ · เฟรนช์ บูลด็อก
                        </span>
                        <span className="text-xs text-[#787065] tabular-nums">13.2 กก.</span>
                      </div>
                      <p className="mt-1 text-xs text-[#787065]">
                        แพ้: ไก่ · กลูเตนข้าวสาลี · ข้าวโพด
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#15803d]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
                      <span>สัตวแพทย์รับรองแล้ว</span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-6 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-6">
                      <BcsScaleBar score={6} compact />
                    </div>

                    <div className="grid grid-cols-3 gap-3 border-t border-[#1f1b16]/8 pt-4 sm:col-span-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                      <div>
                        <div className="text-xs text-[#787065]">พลังงานต่อวัน</div>
                        <div className="mt-1 text-lg font-medium text-[#1f1b16] tabular-nums">
                          556 kcal
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#787065]">ตวงต่อมื้อ</div>
                        <div className="mt-1 text-lg font-medium text-[#1f1b16] tabular-nums">
                          79 กรัม
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#787065]">งบต่อเดือน</div>
                        <div className="mt-1 text-lg font-medium text-[#0f766e] tabular-nums">
                          ฿1,089
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Parallax Staggered Clinical Capabilities Band */}
      <section className="border-b border-[#1f1b16]/8 bg-[#efeae1]/45 py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-medium text-[#0f766e]">ฟีเจอร์หลัก</div>
              <h2 className="mt-1.5 text-[28px] leading-[1.18] font-semibold tracking-tight text-[#1f1b16]">
                ดูแลครบในที่เดียว ตามเกณฑ์คลินิก
              </h2>
            </div>
            <Link
              href={primaryHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f766e] transition-colors duration-150 hover:text-[#115e59]"
            >
              <span>{capabilitiesLinkLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLINICAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.title}
                  href={primaryHref}
                  className="group flex flex-col justify-between rounded-2xl border border-[#1f1b16]/10 bg-white p-6 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-[#0f766e]/40 hover:shadow-[0_12px_26px_-8px_rgba(31,27,22,0.12)]"
                >
                  <div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1f1b16]/10 bg-[#f7f5f0] text-[#0f766e] transition-colors duration-200 group-hover:border-[#0f766e] group-hover:bg-[#0f766e] group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[#1f1b16] transition-colors duration-200 group-hover:text-[#0f766e]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#575047]">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#1f1b16]/8 pt-3 text-[11px] text-[#787065]">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-[#0f766e]" strokeWidth={1.5} />
                      <span>{pillar.meta}</span>
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#0f766e] opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                      strokeWidth={1.5}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive Instant Calculator (No Account Required) */}
      <section id="guest-calculator" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#0f766e]">ทดลองใช้ฟรี</div>
            <h2 className="mt-1.5 text-[28px] leading-[1.18] font-semibold tracking-tight text-[#1f1b16]">
              คำนวณแคลอรีและปริมาณอาหารต่อมื้อ
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#575047]">
              เลือกชนิด น้ำหนัก และหุ่น BCS เพื่อดูพลังงานและปริมาณอาหารที่ควรตวงทันที
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="rounded-2xl border border-[#1f1b16]/10 bg-white p-6 lg:col-span-7">
              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#575047]">ชนิด</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSpecies("DOG")}
                      className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-sm transition-colors duration-150 ${
                        species === "DOG"
                          ? "border-[#0f766e] bg-[#0f766e]/8 font-medium text-[#0f766e]"
                          : "border-[#1f1b16]/10 bg-white text-[#575047] hover:bg-[#efeae1]"
                      }`}
                    >
                      <Dog className="h-4 w-4" strokeWidth={1.5} />
                      <span>สุนัข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecies("CAT")}
                      className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-sm transition-colors duration-150 ${
                        species === "CAT"
                          ? "border-[#0f766e] bg-[#0f766e]/8 font-medium text-[#0f766e]"
                          : "border-[#1f1b16]/10 bg-white text-[#575047] hover:bg-[#efeae1]"
                      }`}
                    >
                      <Cat className="h-4 w-4" strokeWidth={1.5} />
                      <span>แมว</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#575047]">
                    น้ำหนัก (กก.)
                  </label>
                  <input
                    type="number"
                    step="0.2"
                    min="0.5"
                    max="80"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="mt-2 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-sm text-[#1f1b16] tabular-nums focus:border-[#0f766e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#575047]">
                    มื้อต่อวัน
                  </label>
                  <select
                    value={mealsPerDay}
                    onChange={(e) => setMealsPerDay(Number(e.target.value))}
                    className="mt-2 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-sm text-[#1f1b16] tabular-nums focus:border-[#0f766e] focus:outline-none"
                  >
                    <option value={1}>1 มื้อ/วัน</option>
                    <option value={2}>2 มื้อ/วัน</option>
                    <option value={3}>3 มื้อ/วัน</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#1f1b16]/8 bg-[#f7f5f0] p-4">
                <BcsScaleBar score={bcsScore} onSelect={setBcsScore} />
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={bcsScore}
                  onChange={(e) => setBcsScore(Number(e.target.value))}
                  className="mt-3 w-full accent-[#0f766e]"
                />
                <p className="mt-2 text-xs text-[#575047]">
                  {BCS_DESCRIPTIONS[bcsScore].detail}
                </p>
              </div>
            </div>

            {/* Right Computed Result */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#1f1b16]/10 bg-white p-6 lg:col-span-5">
              <div>
                <div className="text-xs text-[#787065]">ผลคำนวณต่อวัน</div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#f7f5f0] p-4">
                    <div className="text-xs text-[#787065]">RER (ขณะพัก)</div>
                    <div className="mt-1 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
                      {calc.rerKcal}
                    </div>
                    <div className="mt-1 text-xs text-[#787065]">kcal/วัน</div>
                  </div>
                  <div className="rounded-xl border border-[#0f766e]/25 bg-[#0f766e]/6 p-4">
                    <div className="text-xs text-[#0f766e]">MER (สุทธิต่อวัน)</div>
                    <div className="mt-1 text-[28px] leading-none font-medium text-[#0f766e] tabular-nums">
                      {calc.merKcal}
                    </div>
                    <div className="mt-1 text-xs text-[#575047]">kcal/วัน</div>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-[#1f1b16]/8 pt-4 text-sm">
                  <span className="text-[#575047]">อาหารเม็ด (3,600 kcal/kg)</span>
                  <span className="font-medium text-[#1f1b16] tabular-nums">
                    มื้อละ {estGramsMeal} กรัม ({estGramsDay} กรัม/วัน)
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#787065]">{calc.formulaExplanation}</p>
              </div>

              <div className="mt-6 border-t border-[#1f1b16]/8 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#575047]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#0f766e]" strokeWidth={1.5} />
                    {calculatorFooterNote}
                  </span>
                  <Link
                    href={primaryHref}
                    className="font-medium text-[#0f766e] transition-colors duration-150 hover:text-[#115e59]"
                  >
                    {calculatorFooterLinkLabel}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Breed Genetic Risk & Nutrition Reference Section */}
      <section className="border-t border-[#1f1b16]/10 py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] leading-[1.18] font-semibold tracking-tight text-[#1f1b16]">
                คลังสายพันธุ์และโรคเสี่ยง
              </h2>
              <p className="mt-1.5 text-sm text-[#575047]">
                ข้อมูลจากสัตวแพทย์ เพื่อวางแผนโภชนาการและป้องกันโรคตั้งแต่ต้น
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#1f1b16]/10 bg-white p-1">
              {[
                { key: "ALL", label: `ทั้งหมด (${breeds.length})` },
                { key: "DOG", label: "สุนัข" },
                { key: "CAT", label: "แมว" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setBreedFilter(item.key as typeof breedFilter)}
                  className={`h-8 rounded-md px-3 text-xs transition-colors duration-150 ${
                    breedFilter === item.key
                      ? "bg-[#1f1b16] font-medium text-[#f7f5f0]"
                      : "text-[#575047] hover:text-[#1f1b16]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleBreeds.map((b) => {
              const breedImg = getBreedImage(b.nameEn);
              return (
                <Link
                  key={b.id}
                  href="/breeds"
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1f1b16]/10 bg-white transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-[#0f766e]/40 hover:shadow-[0_14px_28px_-8px_rgba(31,27,22,0.14)]"
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#1f1b16]/8 bg-[#efeae1]">
                      {breedImg ? (
                        <Image
                          src={breedImg.src}
                          alt={`${b.nameTh} (${b.nameEn})`}
                          fill
                          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                          style={{ objectPosition: breedImg.objectPosition }}
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#787065]">
                          {b.species === "DOG" ? (
                            <Dog className="h-8 w-8" strokeWidth={1.5} />
                          ) : (
                            <Cat className="h-8 w-8" strokeWidth={1.5} />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-5 pb-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-sm font-semibold text-[#1f1b16] transition-colors duration-200 group-hover:text-[#0f766e]">
                          {b.nameTh}
                        </div>
                        <span className="shrink-0 text-xs text-[#787065] tabular-nums">
                          {b.minWeightKg}–{b.maxWeightKg} กก.
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#787065]">{b.nameEn}</div>

                      <p className="mt-3 text-xs leading-relaxed text-[#575047]">
                        {b.nutritionNote}
                      </p>
                    </div>
                  </div>

                  <div className="mx-5 mt-4 mb-5 border-t border-[#1f1b16]/8 pt-3">
                    <div className="flex items-center justify-between text-[11px] text-[#787065]">
                      <span>โรคที่ต้องเฝ้าระวัง</span>
                      <span className="font-medium text-[#0f766e] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        ดูรายละเอียด →
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {b.risks.map((r, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-xs text-[#1f1b16]"
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              r.severity === "HIGH" ? "bg-[#b91c1c]" : "bg-[#b45309]"
                            }`}
                          />
                          <span className="truncate">{r.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
