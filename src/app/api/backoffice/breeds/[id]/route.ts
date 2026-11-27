import { NextResponse } from "next/server";
import { Species } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber, parsePositiveInt } from "@/lib/validation";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canEditMedicalMaster(user.role)) {
      return NextResponse.json({ error: "RBAC Denied: ไม่มีสิทธิ์แก้ไขข้อมูลสายพันธุ์" }, { status: 403 });
    }

    const { id } = await context.params;
    const breedId = parsePositiveInt(id);
    if (!breedId) {
      return NextResponse.json({ error: "รหัสสายพันธุ์ไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.breed.findUnique({ where: { id: breedId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลสายพันธุ์" }, { status: 404 });
    }

    const body = await req.json();
    const nameTh = String(body.nameTh || "").trim();
    const nameEn = String(body.nameEn || "").trim();
    const minWeightKg = parseFiniteNumber(body.minWeightKg, { min: 0.2, max: 150 });
    const maxWeightKg = parseFiniteNumber(body.maxWeightKg, { min: 0.2, max: 150 });

    if (!nameTh || !nameEn || minWeightKg === null || maxWeightKg === null || minWeightKg > maxWeightKg) {
      return NextResponse.json({ error: "ข้อมูลชื่อสายพันธุ์หรือช่วงน้ำหนักไม่ถูกต้อง" }, { status: 400 });
    }

    const breed = await prisma.breed.update({
      where: { id: breedId },
      data: {
        species: body.species === "CAT" ? Species.CAT : Species.DOG,
        nameTh,
        nameEn,
        sizeCategory: String(body.sizeCategory || "MEDIUM"),
        minWeightKg,
        maxWeightKg,
        lifespanYears: String(body.lifespanYears || ""),
        overview: String(body.overview || ""),
        nutritionNote: String(body.nutritionNote || ""),
        geneticRisks: JSON.stringify(Array.isArray(body.geneticRisks) ? body.geneticRisks : []),
        careChecklist: JSON.stringify(Array.isArray(body.careChecklist) ? body.careChecklist : []),
        updatedByRole: user.role,
      },
    });

    return NextResponse.json({ breed });
  } catch (error) {
    console.error("Update breed error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตสายพันธุ์ได้" }, { status: 500 });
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
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่มีสิทธิ์ลบข้อมูลหลักออกจากระบบ" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const breedId = parsePositiveInt(id);
    if (!breedId) {
      return NextResponse.json({ error: "รหัสสายพันธุ์ไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.breed.findUnique({ where: { id: breedId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลสายพันธุ์" }, { status: 404 });
    }

    const count = await prisma.pet.count({ where: { breedId } });
    if (count > 0) {
      return NextResponse.json(
        { error: `ไม่สามารถลบได้ เนื่องจากมีโปรไฟล์สัตว์เลี้ยงใช้งานสายพันธุ์นี้อยู่ ${count} ตัว` },
        { status: 409 }
      );
    }

    await prisma.breed.delete({ where: { id: breedId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete breed error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบข้อมูลสายพันธุ์ได้" }, { status: 500 });
  }
}
