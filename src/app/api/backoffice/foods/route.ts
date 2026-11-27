import { NextResponse } from "next/server";
import { LifeStage, Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageFoodCatalog(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่เพิ่มรายการสินค้าและราคาตลาดได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const brand = String(body.brand || "").trim();
    const name = String(body.name || "").trim();
    const kcalPerKg = parseFiniteNumber(body.kcalPerKg ?? 3600, { min: 500, max: 10000 });
    const proteinPct = parseFiniteNumber(body.proteinPct ?? 26, { min: 0, max: 100 });
    const fatPct = parseFiniteNumber(body.fatPct ?? 14, { min: 0, max: 100 });
    const fiberPct = parseFiniteNumber(body.fiberPct ?? 4, { min: 0, max: 100 });
    const bagSizeKg = parseFiniteNumber(body.bagSizeKg ?? 2.5, { min: 0.05, max: 100 });
    const priceThb = parseFiniteNumber(body.priceThb ?? 690, { min: 1, max: 100000 });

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
        { error: "กรุณากรอกยี่ห้อ ชื่อสูตร พลังงาน ขนาดถุง และราคาให้ถูกต้อง" },
        { status: 400 }
      );
    }

    const food = await prisma.foodProduct.create({
      data: {
        brand,
        name,
        species: body.species === "CAT" ? Species.CAT : Species.DOG,
        lifeStage: (["JUNIOR", "ADULT", "SENIOR", "ALL_STAGES"].includes(body.lifeStage)
          ? body.lifeStage
          : "ADULT") as LifeStage,
        foodType: String(body.foodType || "DRY"),
        kcalPerKg: Math.round(kcalPerKg),
        proteinPct,
        fatPct,
        fiberPct,
        bagSizeKg,
        priceThb,
        allergens: JSON.stringify(Array.isArray(body.allergens) ? body.allergens : []),
        suitableConditions: JSON.stringify(
          Array.isArray(body.suitableConditions) ? body.suitableConditions : []
        ),
        contraindications: JSON.stringify(
          Array.isArray(body.contraindications) ? body.contraindications : []
        ),
        highlights: String(body.highlights || "").trim(),
        vetVerified: false, // Must be verified by VET role (Separation of Duties!)
      },
    });

    return NextResponse.json({ food }, { status: 201 });
  } catch (error) {
    console.error("Create food error:", error);
    return NextResponse.json({ error: "ไม่สามารถเพิ่มรายการอาหารได้" }, { status: 500 });
  }
}
