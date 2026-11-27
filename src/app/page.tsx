import FrontFooter from "@/components/FrontFooter";
import FrontNavbar from "@/components/FrontNavbar";
import LandingReviewsSection, {
  LandingReviewItem,
} from "@/components/LandingReviewsSection";
import WebLandingPage, { LandingBreedItem } from "@/components/WebLandingPage";
import { getCurrentUser } from "@/lib/auth";
import { GeneticRiskItem } from "@/lib/constants";
import { getBangkokDateIso } from "@/lib/dateUtils";
import { parseJsonArray, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  const [breedsRaw, reviewsRaw, firstPet] = await Promise.all([
    prisma.breed.findMany({
      orderBy: [{ species: "asc" }, { nameTh: "asc" }],
    }),
    prisma.userReview.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 24,
    }),
    user?.role === "OWNER"
      ? prisma.pet.findFirst({
          where: { ownerId: user.id },
          select: { name: true },
          orderBy: { id: "asc" },
        })
      : Promise.resolve(null),
  ]);

  const breeds: LandingBreedItem[] = breedsRaw.map((b) => ({
    id: b.id,
    species: b.species,
    nameTh: b.nameTh,
    nameEn: b.nameEn,
    minWeightKg: b.minWeightKg,
    maxWeightKg: b.maxWeightKg,
    nutritionNote: b.nutritionNote,
    risks: parseJsonArray<GeneticRiskItem>(b.geneticRisks),
  }));

  const reviews: LandingReviewItem[] = reviewsRaw.map((r) => ({
    id: r.id,
    userId: r.userId,
    authorName: r.authorName,
    petLabel: r.petLabel,
    breedLabel: r.breedLabel,
    rating: r.rating,
    comment: r.comment,
    createdAt: getBangkokDateIso(r.createdAt),
  }));

  const defaultPetLabel = firstPet ? `เจ้าของ${firstPet.name.split(" (")[0]}` : "";

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <main>
        <WebLandingPage breeds={breeds} userRole={user?.role ?? null} />
        <LandingReviewsSection
          initialReviews={reviews}
          breedOptions={breeds.map((b) => b.nameEn)}
          userRole={user?.role ?? null}
          currentUserId={user?.id ?? null}
          defaultPetLabel={defaultPetLabel}
        />
      </main>
      <FrontFooter />
    </div>
  );
}
