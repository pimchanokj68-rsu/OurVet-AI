import { NextResponse } from "next/server";
import { ActivityLevel, Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber, parsePositiveInt } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canManageOwnPets(user.role)) {
    return NextResponse.json({ error: "สิทธิ์การเข้าถึงถูกปฏิเสธ (เฉพาะ Pet Owner)" }, { status: 403 });
  }

  const pets = await prisma.pet.findMany({
    where: { ownerId: user.id },
    include: { breed: true, selectedFood: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ pets });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json(
        { error: "เฉพาะบทบาทเจ้าของสัตว์เลี้ยง (Pet Owner) เท่านั้นที่สามารถสร้างโปรไฟล์สัตว์เลี้ยงได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const species = body.species === "CAT" ? Species.CAT : Species.DOG;
    const breedId = parsePositiveInt(body.breedId);
    const gender = body.gender === "FEMALE" ? "FEMALE" : "MALE";
    const birthDate = new Date(body.birthDate);
    const weightKg = parseFiniteNumber(body.weightKg, { min: 0.2, max: 150 });
    const bcsScoreRaw = parseFiniteNumber(body.bcsScore ?? 5, { min: 1, max: 9 });
    const isNeutered = Boolean(body.isNeutered);
    const activityLevel = (["LOW", "MODERATE", "HIGH"].includes(body.activityLevel)
      ? body.activityLevel
      : "MODERATE") as ActivityLevel;
    const mealsPerDayRaw = parseFiniteNumber(body.mealsPerDay ?? 2, { min: 1, max: 5 });
    const allergies = Array.isArray(body.allergies) ? body.allergies : [];
    const chronicConditions = Array.isArray(body.chronicConditions) ? body.chronicConditions : [];
    const monthlyBudgetThb = parseFiniteNumber(body.monthlyBudgetThb ?? 1200, { min: 200, max: 100000 });
    const avatarEmoji = species === "CAT" ? "CAT" : "DOG";
    const notes = body.notes ? String(body.notes).trim() : null;

    if (
      !name ||
      !breedId ||
      weightKg === null ||
      bcsScoreRaw === null ||
      mealsPerDayRaw === null ||
      monthlyBudgetThb === null ||
      isNaN(birthDate.getTime()) ||
      birthDate.getTime() > Date.now()
    ) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลชื่อ สายพันธุ์ วันเกิด และน้ำหนักให้ถูกต้อง" },
        { status: 400 }
      );
    }

    const breed = await prisma.breed.findUnique({ where: { id: breedId } });
    if (!breed || breed.species !== species) {
      return NextResponse.json(
        { error: "สายพันธุ์ที่เลือกไม่ตรงกับชนิดสัตว์เลี้ยง" },
        { status: 400 }
      );
    }

    const bcsScore = Math.round(bcsScoreRaw);
    const mealsPerDay = Math.round(mealsPerDayRaw);

    const pet = await prisma.pet.create({
      data: {
        ownerId: user.id,
        name,
        species,
        breedId,
        gender,
        birthDate,
        weightKg,
        bcsScore,
        isNeutered,
        activityLevel,
        mealsPerDay,
        allergies: JSON.stringify(allergies),
        chronicConditions: JSON.stringify(chronicConditions),
        monthlyBudgetThb,
        avatarEmoji,
        notes,
        weightLogs: {
          create: {
            weightKg,
            bcsScore,
            note: "น้ำหนักเริ่มต้นเมื่อสร้างโปรไฟล์",
          },
        },
      },
    });

    return NextResponse.json({ pet }, { status: 201 });
  } catch (error) {
    console.error("Create pet error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกโปรไฟล์สัตว์เลี้ยงได้" }, { status: 500 });
  }
}
