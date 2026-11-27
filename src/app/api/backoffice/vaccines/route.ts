import { NextResponse } from "next/server";
import { Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageVaccineTemplates(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: ไม่มีสิทธิ์จัดการเกณฑ์ตารางวัคซีน" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const nameTh = String(body.nameTh || "").trim();
    const nameEn = String(body.nameEn || "").trim();
    const recommendedAgeWeeks = parseFiniteNumber(body.recommendedAgeWeeks, { min: 1, max: 520 });
    const boosterIntervalMonths = parseFiniteNumber(body.boosterIntervalMonths, { min: 1, max: 120 });
    const estimatedCostThb = parseFiniteNumber(body.estimatedCostThb, { min: 0, max: 100000 });

    if (
      !nameTh ||
      !nameEn ||
      recommendedAgeWeeks === null ||
      boosterIntervalMonths === null ||
      estimatedCostThb === null
    ) {
      return NextResponse.json({ error: "ข้อมูลเกณฑ์วัคซีนไม่ถูกต้อง" }, { status: 400 });
    }

    const vaccine = await prisma.vaccineTemplate.create({
      data: {
        species: body.species === "CAT" ? Species.CAT : Species.DOG,
        nameTh,
        nameEn,
        isCore: Boolean(body.isCore),
        recommendedAgeWeeks: Math.round(recommendedAgeWeeks),
        boosterIntervalMonths: Math.round(boosterIntervalMonths),
        description: String(body.description || "").trim(),
        estimatedCostThb: Math.round(estimatedCostThb),
      },
    });

    return NextResponse.json({ vaccine }, { status: 201 });
  } catch (error) {
    console.error("Create vaccine template error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกเกณฑ์วัคซีนได้" }, { status: 500 });
  }
}
