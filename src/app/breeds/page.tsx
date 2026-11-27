import FrontNavbar from "@/components/FrontNavbar";
import FrontFooter from "@/components/FrontFooter";
import BreedExplorerClient, { BreedViewItem } from "@/components/BreedExplorerClient";
import { GeneticRiskItem } from "@/lib/constants";
import { parseJsonArray, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BreedsPage() {
  const breedsRaw = await prisma.breed.findMany({
    orderBy: [{ species: "asc" }, { nameTh: "asc" }],
  });

  const breeds: BreedViewItem[] = breedsRaw.map((b) => ({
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
  }));

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <main className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10">
        <div className="mb-8">
          <p className="text-[12px] font-medium text-[#787065]">คลังข้อมูลอ้างอิง</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-[#1f1b16]">
            คลังสายพันธุ์และโรคเสี่ยง
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14px] text-[#575047]">
            น้ำหนักมาตรฐานและโรคประจำสายพันธุ์ที่สัตวแพทย์ดูแล เพื่อช่วยวางแผนดูแลเชิงป้องกัน
          </p>
        </div>

        <BreedExplorerClient breeds={breeds} />
      </main>
      <FrontFooter />
    </div>
  );
}
