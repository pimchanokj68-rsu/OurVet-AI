import { NextResponse } from "next/server";
import { ActivityLevel, Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { calculatePetNutrition, evaluateFoodsForPet } from "@/lib/nutrition";
import { parseJsonArray, prisma } from "@/lib/prisma";
import {
  parseFiniteNumber,
  parsePositiveInt,
  validateImageDataUrl,
} from "@/lib/validation";

async function handlePetMutation(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json({ error: "สิทธิ์การเข้าถึงถูกปฏิเสธ" }, { status: 403 });
    }

    const { id } = await context.params;
    const petId = parsePositiveInt(id);
    if (!petId) {
      return NextResponse.json({ error: "รหัสสัตว์เลี้ยงไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.pet.findUnique({
      where: { id: petId },
      include: { breed: { select: { sizeCategory: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลสัตว์เลี้ยง" }, { status: 404 });
    }

    // Strict Row-Level RBAC ownership enforcement
    if (existing.ownerId !== user.id) {
      return NextResponse.json(
        { error: "RBAC Violation: ไม่สามารถแก้ไขข้อมูลสัตว์เลี้ยงของผู้ใช้งานท่านอื่นได้" },
        { status: 403 }
      );
    }

    const body = await req.json();

    // Quick update for selecting primary food formula
    if (body.action === "SELECT_FOOD" || (body.selectedFoodId !== undefined && Object.keys(body).length === 1)) {
      let selectedFoodId: number | null = null;
      if (body.selectedFoodId !== null && body.selectedFoodId !== "") {
        selectedFoodId = parsePositiveInt(body.selectedFoodId);
        if (!selectedFoodId) {
          return NextResponse.json({ error: "รหัสสูตรอาหารไม่ถูกต้อง" }, { status: 400 });
        }
        const food = await prisma.foodProduct.findUnique({ where: { id: selectedFoodId } });
        if (!food || food.species !== existing.species) {
          return NextResponse.json({ error: "สูตรอาหารนี้ไม่รองรับชนิดสัตว์เลี้ยงนี้" }, { status: 400 });
        }
        const calc = calculatePetNutrition({
          species: existing.species,
          weightKg: existing.weightKg,
          birthDate: existing.birthDate,
          bcsScore: existing.bcsScore,
          isNeutered: existing.isNeutered,
          activityLevel: existing.activityLevel,
          mealsPerDay: existing.mealsPerDay,
          sizeCategory: existing.breed.sizeCategory,
        });
        const evalResult = evaluateFoodsForPet({
          foods: [food],
          species: existing.species,
          lifeStage: calc.lifeStage,
          merKcal: calc.merKcal,
          mealsPerDay: existing.mealsPerDay,
          petAllergies: parseJsonArray<string>(existing.allergies),
          petConditions: parseJsonArray<string>(existing.chronicConditions),
          monthlyBudgetThb: existing.monthlyBudgetThb,
        });
        if (evalResult.recommended.length === 0) {
          return NextResponse.json(
            { error: "สูตรอาหารนี้ไม่เหมาะกับช่วงวัย ประวัติแพ้อาหาร หรือโรคประจำตัวของสัตว์เลี้ยง" },
            { status: 400 }
          );
        }
      }
      const updated = await prisma.pet.update({
        where: { id: petId },
        data: { selectedFoodId },
      });
      return NextResponse.json({ pet: updated });
    }

    // Quick photo update
    if (body.action === "UPDATE_PHOTO") {
      const photoCheck = validateImageDataUrl(body.photoDataUrl);
      if (!photoCheck.ok) {
        return NextResponse.json({ error: photoCheck.error }, { status: 400 });
      }
      const updated = await prisma.pet.update({
        where: { id: petId },
        data: { photoDataUrl: photoCheck.value },
      });
      return NextResponse.json({ pet: updated });
    }

    const name = body.name !== undefined ? String(body.name || "").trim() : existing.name;
    if (!name) {
      return NextResponse.json({ error: "กรุณาระบุชื่อสัตว์เลี้ยง" }, { status: 400 });
    }

    const species = body.species
      ? body.species === "CAT"
        ? Species.CAT
        : Species.DOG
      : existing.species;

    const breedId =
      body.breedId !== undefined ? parsePositiveInt(body.breedId) : existing.breedId;
    if (!breedId) {
      return NextResponse.json({ error: "รหัสสายพันธุ์ไม่ถูกต้อง" }, { status: 400 });
    }
    let sizeCategory = existing.breed.sizeCategory;
    if (breedId !== existing.breedId || species !== existing.species) {
      const breed = await prisma.breed.findUnique({ where: { id: breedId } });
      if (!breed || breed.species !== species) {
        return NextResponse.json({ error: "สายพันธุ์ไม่ตรงกับชนิดสัตว์เลี้ยง" }, { status: 400 });
      }
      sizeCategory = breed.sizeCategory;
    }

    const birthDate = body.birthDate ? new Date(body.birthDate) : existing.birthDate;
    if (isNaN(birthDate.getTime()) || birthDate.getTime() > Date.now()) {
      return NextResponse.json({ error: "วันเกิดไม่ถูกต้อง (ต้องไม่เกินวันปัจจุบัน)" }, { status: 400 });
    }

    const weightKg =
      body.weightKg !== undefined
        ? parseFiniteNumber(body.weightKg, { min: 0.2, max: 150 })
        : existing.weightKg;
    if (weightKg === null) {
      return NextResponse.json({ error: "น้ำหนักต้องอยู่ระหว่าง 0.2 – 150 กก." }, { status: 400 });
    }

    const bcsScoreRaw =
      body.bcsScore !== undefined
        ? parseFiniteNumber(body.bcsScore, { min: 1, max: 9 })
        : existing.bcsScore;
    if (bcsScoreRaw === null) {
      return NextResponse.json({ error: "คะแนน BCS ต้องอยู่ระหว่าง 1 – 9" }, { status: 400 });
    }
    const bcsScore = Math.round(bcsScoreRaw);

    const mealsPerDayRaw =
      body.mealsPerDay !== undefined
        ? parseFiniteNumber(body.mealsPerDay, { min: 1, max: 5 })
        : existing.mealsPerDay;
    if (mealsPerDayRaw === null) {
      return NextResponse.json({ error: "จำนวนมื้อต่อวันต้องอยู่ระหว่าง 1 – 5 มื้อ" }, { status: 400 });
    }
    const mealsPerDay = Math.round(mealsPerDayRaw);

    const monthlyBudgetThb =
      body.monthlyBudgetThb !== undefined
        ? parseFiniteNumber(body.monthlyBudgetThb, { min: 200, max: 100000 })
        : existing.monthlyBudgetThb;
    if (monthlyBudgetThb === null) {
      return NextResponse.json({ error: "งบอาหารต่อเดือนต้องอยู่ระหว่าง 200 – 100,000 บาท" }, { status: 400 });
    }

    let nextPhotoDataUrl = existing.photoDataUrl;
    if (body.photoDataUrl !== undefined) {
      const photoCheck = validateImageDataUrl(body.photoDataUrl);
      if (!photoCheck.ok) {
        return NextResponse.json({ error: photoCheck.error }, { status: 400 });
      }
      nextPhotoDataUrl = photoCheck.value;
    }

    const nextAllergiesJson = Array.isArray(body.allergies)
      ? JSON.stringify(body.allergies)
      : existing.allergies;
    const nextConditionsJson = Array.isArray(body.chronicConditions)
      ? JSON.stringify(body.chronicConditions)
      : existing.chronicConditions;
    const nextIsNeutered =
      body.isNeutered !== undefined ? Boolean(body.isNeutered) : existing.isNeutered;
    const nextActivityLevel = (["LOW", "MODERATE", "HIGH"].includes(body.activityLevel)
      ? body.activityLevel
      : existing.activityLevel) as ActivityLevel;

    // Clear selectedFoodId if updated allergies/conditions/species/age now exclude that food
    let nextSelectedFoodId = existing.selectedFoodId;
    if (existing.selectedFoodId) {
      const currentFood = await prisma.foodProduct.findUnique({
        where: { id: existing.selectedFoodId },
      });
      if (!currentFood) {
        nextSelectedFoodId = null;
      } else {
        const calc = calculatePetNutrition({
          species,
          weightKg,
          birthDate,
          bcsScore,
          isNeutered: nextIsNeutered,
          activityLevel: nextActivityLevel,
          mealsPerDay,
          sizeCategory,
        });
        const evalResult = evaluateFoodsForPet({
          foods: [currentFood],
          species,
          lifeStage: calc.lifeStage,
          merKcal: calc.merKcal,
          mealsPerDay,
          petAllergies: parseJsonArray<string>(nextAllergiesJson),
          petConditions: parseJsonArray<string>(nextConditionsJson),
          monthlyBudgetThb,
        });
        if (evalResult.recommended.length === 0) {
          nextSelectedFoodId = null;
        }
      }
    }

    const cleanNullable = (val: unknown, fallback: string | null) =>
      val !== undefined ? (val && String(val).trim() ? String(val).trim() : null) : fallback;

    const weightOrBcsChanged =
      Math.abs(weightKg - existing.weightKg) > 0.001 || bcsScore !== existing.bcsScore;

    const updated = await prisma.$transaction(async (tx) => {
      const petRow = await tx.pet.update({
        where: { id: petId },
        data: {
          name,
          species,
          breedId,
          gender:
            body.gender !== undefined
              ? body.gender === "FEMALE"
                ? "FEMALE"
                : "MALE"
              : existing.gender,
          birthDate,
          weightKg,
          bcsScore,
          isNeutered: nextIsNeutered,
          activityLevel: nextActivityLevel,
          mealsPerDay,
          allergies: nextAllergiesJson,
          chronicConditions: nextConditionsJson,
          monthlyBudgetThb,
          selectedFoodId: nextSelectedFoodId,
          avatarEmoji: body.avatarEmoji ? String(body.avatarEmoji) : existing.avatarEmoji,
          photoDataUrl: nextPhotoDataUrl,
          microchipNo: cleanNullable(body.microchipNo, existing.microchipNo),
          coatColor: cleanNullable(body.coatColor, existing.coatColor),
          bloodType: cleanNullable(body.bloodType, existing.bloodType),
          primaryClinic: cleanNullable(body.primaryClinic, existing.primaryClinic),
          clinicPhone: cleanNullable(body.clinicPhone, existing.clinicPhone),
          notes: cleanNullable(body.notes, existing.notes),
        },
      });

      if (weightOrBcsChanged) {
        await tx.weightLog.create({
          data: {
            petId,
            weightKg,
            bcsScore,
            note: "อัปเดตจากหน้าแก้ไขข้อมูลประจำตัว",
          },
        });
      }

      return petRow;
    });

    return NextResponse.json({ pet: updated });
  } catch (error) {
    console.error("Update pet error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return handlePetMutation(req, context);
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return handlePetMutation(req, context);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json({ error: "สิทธิ์การเข้าถึงถูกปฏิเสธ" }, { status: 403 });
    }

    const { id } = await context.params;
    const petId = parsePositiveInt(id);
    if (!petId) {
      return NextResponse.json({ error: "รหัสสัตว์เลี้ยงไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.pet.findUnique({
      where: { id: petId },
      include: { breed: { select: { sizeCategory: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลสัตว์เลี้ยง" }, { status: 404 });
    }

    if (existing.ownerId !== user.id) {
      return NextResponse.json(
        { error: "RBAC Violation: ไม่สามารถลบโปรไฟล์สัตว์เลี้ยงของผู้ใช้งานท่านอื่นได้" },
        { status: 403 }
      );
    }

    await prisma.pet.delete({ where: { id: petId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete pet error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบโปรไฟล์สัตว์เลี้ยงได้" }, { status: 500 });
  }
}
