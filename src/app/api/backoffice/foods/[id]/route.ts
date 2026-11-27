import { NextResponse } from "next/server";
import { LifeStage, Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber, parsePositiveInt } from "@/lib/validation";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canAccessBackoffice(user.role)) {
      return NextResponse.json({ error: "RBAC Denied" }, { status: 403 });
    }

    const { id } = await context.params;
    const foodId = parsePositiveInt(id);
    if (!foodId) {
      return NextResponse.json({ error: "รหัสรายการอาหารไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.foodProduct.findUnique({ where: { id: foodId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบรายการอาหาร" }, { status: 404 });
    }

    const body = await req.json();

    // Case 1: Medical Verification & Allergen Audit -> Strictly VET only!
    if (body.mode === "VET_VERIFY") {
      if (!RBAC.canVerifyFoodMedical(user.role)) {
        return NextResponse.json(
          { error: "RBAC Denied: เฉพาะสัตวแพทย์ (Vet / Specialist) เท่านั้นที่สามารถกดรับรอง Vet Verified ได้" },
          { status: 403 }
        );
      }

      const vetVerified = Boolean(body.vetVerified);
      const updated = await prisma.foodProduct.update({
        where: { id: foodId },
        data: {
          vetVerified,
          vetClinicalNote: body.vetClinicalNote ? String(body.vetClinicalNote).trim() : null,
          allergens: Array.isArray(body.allergens) ? JSON.stringify(body.allergens) : undefined,
          suitableConditions: Array.isArray(body.suitableConditions)
            ? JSON.stringify(body.suitableConditions)
            : undefined,
          contraindications: Array.isArray(body.contraindications)
            ? JSON.stringify(body.contraindications)
            : undefined,
          verifiedById: vetVerified ? user.id : null,
        },
      });
      return NextResponse.json({ food: updated });
    }

    // Case 2: Commercial Catalog & Market Price Update -> Strictly ADMIN only!
    if (!RBAC.canManageFoodCatalog(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่แก้ไขข้อมูลสินค้าและราคาตลาดได้" },
        { status: 403 }
      );
    }

    const brand = String(body.brand ?? existing.brand).trim();
    const name = String(body.name ?? existing.name).trim();
    const species = body.species
      ? body.species === "CAT"
        ? Species.CAT
        : Species.DOG
      : existing.species;
    const lifeStage = (["JUNIOR", "ADULT", "SENIOR", "ALL_STAGES"].includes(body.lifeStage)
      ? body.lifeStage
      : existing.lifeStage) as LifeStage;
    const foodType = String(body.foodType ?? existing.foodType).trim() || "DRY";
    const kcalPerKg = parseFiniteNumber(body.kcalPerKg ?? existing.kcalPerKg, { min: 500, max: 10000 });
    const proteinPct = parseFiniteNumber(body.proteinPct ?? existing.proteinPct, { min: 0, max: 100 });
    const fatPct = parseFiniteNumber(body.fatPct ?? existing.fatPct, { min: 0, max: 100 });
    const fiberPct = parseFiniteNumber(body.fiberPct ?? existing.fiberPct, { min: 0, max: 100 });
    const bagSizeKg = parseFiniteNumber(body.bagSizeKg ?? existing.bagSizeKg, { min: 0.05, max: 100 });
    const priceThb = parseFiniteNumber(body.priceThb ?? existing.priceThb, { min: 1, max: 100000 });

    if (
      !brand ||
      !name ||
      kcalPerKg === null ||
      proteinPct === null ||
      fatPct === null ||
      fiberPct === null ||
      bagSizeKg === null ||
      priceThb === null
    ) {
      return NextResponse.json(
        { error: "ข้อมูลโภชนาการ ขนาดถุง หรือราคาสินค้าไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const nextAllergens = Array.isArray(body.allergens)
      ? JSON.stringify(body.allergens)
      : existing.allergens;
    const nextSuitable = Array.isArray(body.suitableConditions)
      ? JSON.stringify(body.suitableConditions)
      : existing.suitableConditions;

    // Preserve separation of duties: changing clinical/nutrition specs invalidates prior Vet Verified sign-off
    const clinicalChanged =
      species !== existing.species ||
      lifeStage !== existing.lifeStage ||
      Math.round(kcalPerKg) !== existing.kcalPerKg ||
      proteinPct !== existing.proteinPct ||
      fatPct !== existing.fatPct ||
      fiberPct !== existing.fiberPct ||
      nextAllergens !== existing.allergens ||
      nextSuitable !== existing.suitableConditions;

    const updated = await prisma.foodProduct.update({
      where: { id: foodId },
      data: {
        brand,
        name,
        species,
        lifeStage,
        foodType,
        kcalPerKg: Math.round(kcalPerKg),
        proteinPct,
        fatPct,
        fiberPct,
        bagSizeKg,
        priceThb,
        highlights: String(body.highlights ?? existing.highlights).trim(),
        allergens: nextAllergens,
        suitableConditions: nextSuitable,
        ...(clinicalChanged
          ? { vetVerified: false, verifiedById: null, vetClinicalNote: null }
          : {}),
      },
    });

    return NextResponse.json({ food: updated, verificationReset: clinicalChanged && existing.vetVerified });
  } catch (error) {
    console.error("Update food error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตข้อมูลอาหารได้" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canDeleteMasterData(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่มีสิทธิ์ลบสินค้าออกจากระบบ" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const foodId = parsePositiveInt(id);
    if (!foodId) {
      return NextResponse.json({ error: "รหัสรายการอาหารไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.foodProduct.findUnique({ where: { id: foodId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบรายการอาหาร" }, { status: 404 });
    }

    await prisma.foodProduct.delete({ where: { id: foodId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete food error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบรายการอาหารได้" }, { status: 500 });
  }
}
