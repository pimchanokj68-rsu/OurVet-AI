import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABEL_MAP } from "@/lib/triageRules";

export const dynamic = "force-dynamic";

export default async function BackofficeDashboardPage() {
  const user = await getCurrentUser();
  const isVet = user?.role === "VET";

  const [
    userCount,
    ownerCount,
    vetCount,
    adminCount,
    petCount,
    breedCount,
    foods,
    triageCases,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.user.count({ where: { role: "VET" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.pet.count(),
    prisma.breed.count(),
    prisma.foodProduct.findMany({ orderBy: { vetVerified: "asc" } }),
    prisma.triageCase.findMany({
      include: { pet: { include: { breed: true } } },
      orderBy: [{ vetStatus: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const verifiedCount = foods.filter((f) => f.vetVerified).length;
  const pendingFoods = foods.filter((f) => !f.vetVerified);
  const pendingCases = triageCases.filter((c) => c.vetStatus === "PENDING");
  const reviewedCaseCount = triageCases.length - pendingCases.length;

  return (
    <div className="space-y-6">
      {/* 4 Clean Numeric Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">เคสที่ตรวจทานแล้ว</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {reviewedCaseCount} / {triageCases.length}
          </div>
          <div className="mt-2 text-xs text-[#b45309] tabular-nums">
            รอสัตวแพทย์ตรวจอีก {pendingCases.length} เคส
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">สูตรอาหารที่รับรองแล้ว</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {verifiedCount} / {foods.length}
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            รอรับรอง Vet Verified อีก {pendingFoods.length} รายการ
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">บัญชีผู้ใช้งานทั้งหมด</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {userCount}
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            ลูกค้า {ownerCount} · สัตวแพทย์ {vetCount} · แอดมิน {adminCount}
          </div>
        </div>

        <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
          <div className="text-xs text-[#787065]">ฐานข้อมูลสายพันธุ์สุนัข-แมว</div>
          <div className="mt-2 text-[28px] leading-none font-medium text-[#1f1b16] tabular-nums">
            {breedCount}
          </div>
          <div className="mt-2 text-xs text-[#575047] tabular-nums">
            เชื่อมโยงโปรไฟล์สัตว์เลี้ยง {petCount} ตัว
          </div>
        </div>
      </div>

      {/* Asymmetric Action Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Pending AI Cases */}
          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[#1f1b16]">
                คิวเคสรอความเห็นสัตวแพทย์ ({pendingCases.length})
              </h2>
              <Link
                href="/backoffice/cases"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0f766e] hover:text-[#115e59]"
              >
                <span>เปิดหน้าตรวจทานทั้งหมด</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            {pendingCases.length === 0 ? (
              <p className="mt-4 text-xs text-[#575047]">ตรวจทานเคสทั้งหมดครบถ้วนแล้ว</p>
            ) : (
              <div className="mt-4 divide-y divide-[#1f1b16]/8 border-t border-[#1f1b16]/8">
                {pendingCases.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <div className="text-sm font-medium text-[#1f1b16]">
                        {c.pet.name} ({c.pet.breed.nameTh}) — {c.symptomNote.slice(0, 64)}
                      </div>
                      <div className="mt-0.5 text-xs text-[#787065]">
                        ประเภท:{" "}
                        {c.scanMode === "FOOD_LABEL"
                          ? "ตรวจฉลากอาหาร"
                          : `ตรวจอาการ (${CATEGORY_LABEL_MAP[c.category] || c.category})`}
                      </div>
                    </div>
                    <Link
                      href="/backoffice/cases"
                      className="inline-flex h-8 items-center rounded-lg bg-[#0f766e] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115e59]"
                    >
                      {isVet ? "บันทึกความเห็นแพทย์" : "ดูรายละเอียด"}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Food Verification */}
          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[#1f1b16]">
                สูตรอาหารที่รอการรับรองทางการแพทย์ ({pendingFoods.length})
              </h2>
              <Link
                href="/backoffice/foods"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0f766e] hover:text-[#115e59]"
              >
                <span>จัดการคลังอาหาร</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#1f1b16]/8 border-t border-[#1f1b16]/8">
              {pendingFoods.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <div className="text-sm font-medium text-[#1f1b16]">
                      {item.brand} · {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-[#787065] tabular-nums">
                      {item.species === "DOG" ? "สุนัข" : "แมว"} · {item.kcalPerKg} kcal/kg · ถุงละ{" "}
                      {item.bagSizeKg} กก. (฿{item.priceThb.toLocaleString()})
                    </div>
                  </div>
                  <Link
                    href="/backoffice/foods"
                    className="inline-flex h-8 items-center rounded-lg border border-[#1f1b16]/15 bg-white px-3 text-xs font-medium text-[#1f1b16] transition-colors duration-150 hover:bg-[#efeae1]"
                  >
                    {isVet ? "ตรวจสอบและรับรอง" : "ดูข้อมูล"}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Separation of Duties Panel */}
        <div className="h-fit rounded-xl border border-[#1f1b16]/10 bg-white p-6 lg:col-span-5">
          <div className="text-xs text-[#787065]">ขอบเขตสิทธิ์</div>
          <h3 className="mt-1 text-base font-medium text-[#1f1b16]">
            บทบาท {isVet ? "สัตวแพทย์ (VET)" : "ผู้ดูแลระบบ (ADMIN)"}
          </h3>

          {isVet ? (
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#575047]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" strokeWidth={1.5} />
                <span>ตรวจทานเคสอาการ/ฉลากอาหาร และส่งความเห็นแพทย์กลับให้ลูกค้า</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" strokeWidth={1.5} />
                <span>รับรองป้าย Vet Verified ของสูตรอาหาร และอัปเดตข้อมูลสายพันธุ์</span>
              </li>
              <li className="flex items-start gap-2.5 text-[#b91c1c]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b91c1c]" />
                <span>ไม่รวมการจัดการบัญชีผู้ใช้หรือลบข้อมูลหลัก</span>
              </li>
            </ul>
          ) : (
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#575047]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" strokeWidth={1.5} />
                <span>จัดการบัญชีผู้ใช้และกำหนดสิทธิ์บทบาท RBAC</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" strokeWidth={1.5} />
                <span>เพิ่มและอัปเดตราคาสูตรอาหาร รวมถึงลบข้อมูลหลักในระบบ</span>
              </li>
              <li className="flex items-start gap-2.5 text-[#b45309]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" />
                <span>การรับรอง Vet Verified และความเห็นแพทย์สงวนสิทธิ์เฉพาะสัตวแพทย์</span>
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
