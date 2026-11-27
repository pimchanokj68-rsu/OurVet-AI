import { redirect } from "next/navigation";
import BackofficeFoodsClient from "@/components/BackofficeFoodsClient";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { parseJsonArray, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackofficeFoodsPage() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canAccessBackoffice(user.role)) {
    redirect("/forbidden?zone=backoffice");
  }

  const foodsRaw = await prisma.foodProduct.findMany({
    include: {
      verifiedBy: { select: { name: true } },
    },
    orderBy: [{ vetVerified: "asc" }, { species: "asc" }, { brand: "asc" }],
  });

  const foods = foodsRaw.map((f) => ({
    id: f.id,
    brand: f.brand,
    name: f.name,
    species: f.species,
    lifeStage: f.lifeStage,
    foodType: f.foodType,
    kcalPerKg: f.kcalPerKg,
    proteinPct: f.proteinPct,
    fatPct: f.fatPct,
    fiberPct: f.fiberPct,
    bagSizeKg: f.bagSizeKg,
    priceThb: f.priceThb,
    allergens: parseJsonArray<string>(f.allergens),
    suitableConditions: parseJsonArray<string>(f.suitableConditions),
    highlights: f.highlights,
    vetVerified: f.vetVerified,
    vetClinicalNote: f.vetClinicalNote,
    verifiedByName: f.verifiedBy?.name || null,
  }));

  return (
    <BackofficeFoodsClient
      foods={foods}
      currentRole={user.role as "VET" | "ADMIN"}
    />
  );
}
