import FrontNavbar from "@/components/FrontNavbar";
import FrontFooter from "@/components/FrontFooter";
import { RBAC_MATRIX_ROWS, ROLE_BADGE_CONFIG } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RbacPage() {
  const user = await getCurrentUser();
  const currentRole = user?.role ?? "GUEST";
  const badge = ROLE_BADGE_CONFIG[currentRole];

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />

      <main className="mx-auto max-w-[1440px] px-6 py-12 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs text-[#787065]">การควบคุมสิทธิ์ตามบทบาทผู้ใช้งาน (RBAC)</div>
            <h1 className="mt-2 text-[28px] leading-[1.15] font-medium text-[#1f1b16]">
              ตารางกำหนดบทบาทและสิทธิ์การเข้าถึงระบบ OurVet AI
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[#575047]">
              แยกพื้นที่ใช้งานหน้าเว็บฝั่งลูกค้า (Front-office) และระบบหลังบ้าน (Back-office) ออกจากกัน พร้อมบังคับใช้หลักการแบ่งแยกหน้าที่ระหว่างสัตวแพทย์และผู้ดูแลระบบ
            </p>
          </div>

          <div className="rounded-xl border border-[#1f1b16]/10 bg-white px-4 py-3 text-xs">
            <div className="text-[#787065]">สถานะสิทธิ์ปัจจุบันของคุณ</div>
            <div className="mt-1 font-medium text-[#1f1b16]">
              {badge.label} · โซน{badge.portal}
            </div>
          </div>
        </div>

        {/* 4 Role Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="text-xs text-[#787065]">โซนหน้าบ้าน (Public)</div>
            <h2 className="mt-1 text-sm font-medium text-[#1f1b16]">1. ผู้เยี่ยมชม (Guest)</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
              ศึกษาข้อมูลสายพันธุ์ โรคพันธุกรรม และทดลองคำนวณพลังงาน RER/MER เบื้องต้นได้โดยไม่ต้องเข้าสู่ระบบ
            </p>
          </div>

          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="text-xs text-[#0f766e]">โซนหน้าบ้าน (/dashboard)</div>
            <h2 className="mt-1 text-sm font-medium text-[#1f1b16]">
              2. เจ้าของสัตว์เลี้ยง (Pet Owner)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
              จัดการโปรไฟล์สัตว์เลี้ยง ส่งรูปอาการและฉลากอาหารให้สัตวแพทย์ตรวจ คัดกรองสารแพ้ และคุมงบรายเดือน
            </p>
          </div>

          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="text-xs text-[#575047]">โซนหลังบ้าน (/backoffice)</div>
            <h2 className="mt-1 text-sm font-medium text-[#1f1b16]">
              3. สัตวแพทย์ (Vet / Specialist)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
              ตรวจทานเคสที่ลูกค้าส่งเข้ามาเพื่อส่งคำแนะนำแพทย์กลับไปยังหน้าเว็บ กดรับรอง Vet Verified และดูแลข้อมูลสายพันธุ์
            </p>
          </div>

          <div className="rounded-xl border border-[#1f1b16]/10 bg-white p-5">
            <div className="text-xs text-[#575047]">โซนหลังบ้าน (/backoffice)</div>
            <h2 className="mt-1 text-sm font-medium text-[#1f1b16]">
              4. ผู้ดูแลระบบ (System Admin)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#575047]">
              บริหารบัญชีผู้ใช้งาน กำหนด Role อัปเดตราคาสินค้าอาหารตลาด และลบข้อมูลหลัก
            </p>
          </div>
        </div>

        {/* RBAC Matrix Table */}
        <div className="overflow-hidden rounded-xl border border-[#1f1b16]/10 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1f1b16]/10 bg-[#efeae1]/70 text-xs text-[#575047]">
                  <th className="px-5 py-3.5 font-medium">โซน</th>
                  <th className="px-5 py-3.5 font-medium">โมดูลและขอบเขตการทำงาน</th>
                  <th className="px-4 py-3.5 font-medium">Guest</th>
                  <th className="px-4 py-3.5 font-medium">Pet Owner</th>
                  <th className="px-4 py-3.5 font-medium">Vet / Specialist</th>
                  <th className="px-5 py-3.5 font-medium">System Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f1b16]/8">
                {RBAC_MATRIX_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#f7f5f0]/60">
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 ${
                          row.zone === "FRONT"
                            ? "bg-[#efeae1] text-[#575047]"
                            : "bg-[#1f1b16] text-[#f7f5f0]"
                        }`}
                      >
                        {row.zone === "FRONT" ? "หน้าบ้าน" : "หลังบ้าน"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#1f1b16]">{row.module}</div>
                      <div className="mt-0.5 text-xs text-[#787065]">{row.action}</div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#575047]">
                      {row.guest}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#0f766e]">
                      {row.owner}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#1f1b16]">
                      {row.vet}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-[#1f1b16]">
                      {row.admin}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <FrontFooter />
    </div>
  );
}
