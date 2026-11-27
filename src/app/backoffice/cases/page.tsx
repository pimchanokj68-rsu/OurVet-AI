import { redirect } from "next/navigation";
import BackofficeCasesClient, { TriageCaseItem } from "@/components/BackofficeCasesClient";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { parseJsonArray, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackofficeCasesPage() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canAccessBackoffice(user.role)) {
    redirect("/forbidden?zone=backoffice");
  }

  const rawCases = await prisma.triageCase.findMany({
    include: {
      pet: {
        include: {
          breed: true,
          owner: { select: { name: true, email: true } },
        },
      },
      reviewedBy: {
        select: { name: true, licenseNo: true },
      },
    },
    orderBy: [{ vetStatus: "asc" }, { createdAt: "desc" }],
  });

  const formatted: TriageCaseItem[] = rawCases.map((c) => ({
    id: c.id,
    scanMode: c.scanMode,
    category: c.category,
    symptomNote: c.symptomNote,
    imageDataUrl: c.imageDataUrl,
    urgencyLevel: c.urgencyLevel,
    aiAssessment: c.aiAssessment,
    vetStatus: c.vetStatus,
    vetReviewNote: c.vetReviewNote,
    createdAt: c.createdAt.toISOString(),
    pet: {
      id: c.pet.id,
      name: c.pet.name,
      species: c.pet.species,
      weightKg: c.pet.weightKg,
      avatarEmoji: c.pet.avatarEmoji,
      allergies: parseJsonArray<string>(c.pet.allergies),
      breedName: c.pet.breed.nameTh,
      ownerName: c.pet.owner.name,
      ownerEmail: c.pet.owner.email,
    },
    reviewedBy: c.reviewedBy
      ? {
          name: c.reviewedBy.name,
          licenseNo: c.reviewedBy.licenseNo,
        }
      : null,
  }));

  return (
    <BackofficeCasesClient
      cases={formatted}
      userRole={user.role === "VET" ? "VET" : "ADMIN"}
    />
  );
}
