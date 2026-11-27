import { NextResponse } from "next/server";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { GeneticRiskItem } from "@/lib/constants";
import { parseJsonArray, prisma } from "@/lib/prisma";
import { screenPetCase } from "@/lib/triageRules";
import { parsePositiveInt, validateImageDataUrl } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json(
        { error: "เฉพาะสมาชิกเจ้าของสัตว์เลี้ยงเท่านั้นที่ส่งเคสตรวจได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const petId = parsePositiveInt(body.petId);
    const scanMode = body.scanMode === "FOOD_LABEL" ? "FOOD_LABEL" : "SYMPTOM";
    const category = String(body.category || "general").trim().slice(0, 40);
    const symptomNote = String(body.symptomNote || "").trim();
    const imageCheck = validateImageDataUrl(body.imageDataUrl);
    if (!imageCheck.ok) {
      return NextResponse.json({ error: imageCheck.error }, { status: 400 });
    }
    const imageDataUrl = imageCheck.value;

    if (!petId || (!symptomNote && !imageDataUrl)) {
      return NextResponse.json(
        { error: "กรุณาอัปโหลดรูปภาพ หรือระบุรายละเอียดอย่างน้อย 1 อย่าง" },
        { status: 400 }
      );
    }

    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: { breed: true },
    });

    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "ไม่พบโปรไฟล์สัตว์เลี้ยงของคุณ" }, { status: 403 });
    }

    const allergies = parseJsonArray<string>(pet.allergies);
    const risks = parseJsonArray<GeneticRiskItem>(pet.breed.geneticRisks);

    const analysis = screenPetCase({
      petContext: {
        name: pet.name,
        species: pet.species,
        breedName: pet.breed.nameTh,
        weightKg: pet.weightKg,
        bcsScore: pet.bcsScore,
        allergies,
        geneticRisksText: risks.map((r) => r.name).join(", ") || "-",
      },
      scanMode,
      category,
      symptomNote,
      hasImage: Boolean(imageDataUrl),
    });

    const createdCase = await prisma.triageCase.create({
      data: {
        petId,
        userId: user.id,
        scanMode,
        category,
        symptomNote: symptomNote || "แนบรูปถ่ายเพื่อให้สัตวแพทย์ตรวจสอบ",
        imageDataUrl,
        urgencyLevel: analysis.urgencyLevel,
        aiAssessment: analysis.formattedAssessment,
        vetStatus: "PENDING",
      },
    });

    return NextResponse.json({ triageCase: createdCase }, { status: 201 });
  } catch (error: unknown) {
    console.error("Case Submission Error:", error);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกเคสตรวจได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
