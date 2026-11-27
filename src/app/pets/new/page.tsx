import { redirect } from "next/navigation";
import FrontNavbar from "@/components/FrontNavbar";
import FrontFooter from "@/components/FrontFooter";
import PetProfileForm from "@/components/PetProfileForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewPetPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/forbidden?zone=owner-only");

  const breeds = await prisma.breed.findMany({
    select: { id: true, species: true, nameTh: true, nameEn: true },
    orderBy: { nameTh: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <main className="mx-auto max-w-4xl px-6 py-10 lg:px-8">
        <div className="mb-6">
          <div className="text-xs font-medium text-[#0f766e]">เวชระเบียนสัตว์เลี้ยงใหม่</div>
          <h1 className="mt-1.5 text-[28px] leading-[1.15] font-semibold tracking-tight text-[#1f1b16]">
            เพิ่มโปรไฟล์สัตว์เลี้ยงตัวใหม่
          </h1>
          <p className="mt-1.5 text-sm text-[#575047]">
            ระบุสายพันธุ์ น้ำหนัก ดัชนีหุ่น (BCS) ประวัติแพ้อาหาร และงบประมาณ เพื่อให้ระบบคำนวณแผนอาหารและวัคซีนเฉพาะตัว
          </p>
        </div>

        <PetProfileForm breeds={breeds} mode="create" />
      </main>
      <FrontFooter />
    </div>
  );
}
