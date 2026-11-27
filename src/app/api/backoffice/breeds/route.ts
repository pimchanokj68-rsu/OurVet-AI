import { NextResponse } from "next/server";
import { Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canEditMedicalMaster(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะสัตวแพทย์ (Vet) หรือ Admin เท่านั้นที่เพิ่มข้อมูลสายพันธุ์ได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const nameTh = String(body.nameTh || "").trim();
    const nameEn = String(body.nameEn || "").trim();
    const minWeightKg = parseFiniteNumber(body.minWeightKg, { min: 0.2, max: 150 });
    const maxWeightKg = parseFiniteNumber(body.maxWeightKg, { min: 0.2, max: 150 });

    if (!nameTh || !nameEn || minWeightKg === null || maxWeightKg === null || minWeightKg > maxWeightKg) {
      return NextResponse.json(
        { error: "ข้อมูลชื่อสายพันธุ์หรือช่วงน้ำหนักไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const sizeCategory = ["SMALL", "MEDIUM", "LARGE"].includes(body.sizeCategory)
      ? String(body.sizeCategory)
      : "MEDIUM";

    const breed = await prisma.breed.create({
      data: {
        species: body.species === "CAT" ? Species.CAT : Species.DOG,
        nameTh,
        nameEn,
        sizeCategory,
        minWeightKg,
        maxWeightKg,
        lifespanYears: String(body.lifespanYears || "10 - 14 ปี").trim(),
        overview: String(body.overview || "").trim(),
        nutritionNote: String(body.nutritionNote || "").trim(),
        geneticRisks: JSON.stringify(Array.isArray(body.geneticRisks) ? body.geneticRisks : []),
        careChecklist: JSON.stringify(Array.isArray(body.careChecklist) ? body.careChecklist : []),
        updatedByRole: user.role,
      },
    });

    return NextResponse.json({ breed }, { status: 201 });
  } catch (error) {
    console.error("Create breed error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกสายพันธุ์ได้" }, { status: 500 });
  }
}
