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
    if (!user || !RBAC.canManageVaccineTemplates(user.role)) {
      return NextResponse.json({ error: "RBAC Denied" }, { status: 403 });
    }

    const { id } = await context.params;
    const vaccineId = parsePositiveInt(id);
    if (!vaccineId) {
      return NextResponse.json({ error: "รหัสเกณฑ์วัคซีนไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.vaccineTemplate.findUnique({ where: { id: vaccineId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบเกณฑ์วัคซีน" }, { status: 404 });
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

    const vaccine = await prisma.vaccineTemplate.update({
      where: { id: vaccineId },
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

    return NextResponse.json({ vaccine });
  } catch (error) {
    console.error("Update vaccine error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตเกณฑ์วัคซีนได้" }, { status: 500 });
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
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่ลบรายการเกณฑ์วัคซีนหลักได้" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const vaccineId = parsePositiveInt(id);
    if (!vaccineId) {
      return NextResponse.json({ error: "รหัสเกณฑ์วัคซีนไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.vaccineTemplate.findUnique({ where: { id: vaccineId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบเกณฑ์วัคซีน" }, { status: 404 });
    }

    const recordCount = await prisma.vaccineRecord.count({
      where: { vaccineTemplateId: vaccineId },
    });
    if (recordCount > 0) {
      return NextResponse.json(
        {
          error: `ไม่สามารถลบได้ เนื่องจากมีประวัติการฉีดวัคซีนของสัตว์เลี้ยงอ้างอิงอยู่ ${recordCount} รายการ`,
        },
        { status: 409 }
      );
    }

    await prisma.vaccineTemplate.delete({ where: { id: vaccineId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete vaccine error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบเกณฑ์วัคซีนได้" }, { status: 500 });
  }
}
