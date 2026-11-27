import { redirect } from "next/navigation";
import BackofficeBreedsClient from "@/components/BackofficeBreedsClient";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { GeneticRiskItem } from "@/lib/constants";
import { parseJsonArray, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackofficeBreedsPage() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canAccessBackoffice(user.role)) {
    redirect("/forbidden?zone=backoffice");
  }

  const breedsRaw = await prisma.breed.findMany({
    include: { _count: { select: { pets: true } } },
    orderBy: [{ species: "asc" }, { nameTh: "asc" }],
  });

  const breeds = breedsRaw.map((b) => ({
    id: b.id,
    species: b.species,
    nameTh: b.nameTh,
    nameEn: b.nameEn,
    sizeCategory: b.sizeCategory,
    minWeightKg: b.minWeightKg,
    maxWeightKg: b.maxWeightKg,
    lifespanYears: b.lifespanYears,
    overview: b.overview,
    nutritionNote: b.nutritionNote,
    risks: parseJsonArray<GeneticRiskItem>(b.geneticRisks),
    checklist: parseJsonArray<string>(b.careChecklist),
    petCount: b._count.pets,
  }));

  return (
    <BackofficeBreedsClient
      breeds={breeds}
      currentRole={user.role as "VET" | "ADMIN"}
    />
  );
}
