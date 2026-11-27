import { notFound, redirect } from "next/navigation";
import FrontNavbar from "@/components/FrontNavbar";
import FrontFooter from "@/components/FrontFooter";
import PetProfileForm from "@/components/PetProfileForm";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { getBangkokDateIso } from "@/lib/dateUtils";
import { parseJsonArray, prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

export default async function EditPetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!RBAC.canManageOwnPets(user.role)) redirect("/forbidden?zone=owner-only");

  const { id } = await params;
  const petId = parsePositiveInt(id);
  if (!petId) notFound();
  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) notFound();
  if (pet.ownerId !== user.id) redirect("/forbidden?zone=owner-only");

  const breeds = await prisma.breed.findMany({
    select: { id: true, species: true, nameTh: true, nameEn: true },
    orderBy: { nameTh: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <main className="mx-auto max-w-4xl px-6 py-10 lg:px-8">
        <div className="mb-6">
          <div className="text-xs font-medium text-[#0f766e]">แก้ไขเวชระเบียน</div>
          <h1 className="mt-1.5 text-[28px] leading-[1.15] font-semibold tracking-tight text-[#1f1b16]">
            แก้ไขโปรไฟล์ของ {pet.name}
          </h1>
          <p className="mt-1.5 text-sm text-[#575047]">
            เมื่ออัปเดตน้ำหนัก คะแนน BCS ประวัติแพ้อาหาร หรืองบต่อเดือน ระบบจะคำนวณแผนโภชนาการใหม่ทันที
          </p>
        </div>

        <PetProfileForm
          breeds={breeds}
          mode="edit"
          initialData={{
            id: pet.id,
            name: pet.name,
            species: pet.species,
            breedId: pet.breedId,
            gender: pet.gender,
            birthDate: getBangkokDateIso(pet.birthDate),
            weightKg: pet.weightKg,
            bcsScore: pet.bcsScore,
            isNeutered: pet.isNeutered,
            activityLevel: pet.activityLevel,
            mealsPerDay: pet.mealsPerDay,
            allergies: parseJsonArray<string>(pet.allergies),
            chronicConditions: parseJsonArray<string>(pet.chronicConditions),
            monthlyBudgetThb: pet.monthlyBudgetThb,
            avatarEmoji: pet.avatarEmoji,
            notes: pet.notes || "",
          }}
        />
      </main>
      <FrontFooter />
    </div>
  );
}
