import { NextResponse } from "next/server";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber, parsePositiveInt } from "@/lib/validation";

export async function POST(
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

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "ไม่พบโปรไฟล์สัตว์เลี้ยงของคุณ" }, { status: 403 });
    }

    const body = await req.json();
    const vaccineTemplateId = parsePositiveInt(body.vaccineTemplateId);
    const administeredDate = new Date(body.administeredDate);
    const clinicName = body.clinicName ? String(body.clinicName).trim() : null;
    const vetNote = body.vetNote ? String(body.vetNote).trim() : null;
    const costPaidThb =
      body.costPaidThb !== undefined && body.costPaidThb !== null && body.costPaidThb !== ""
        ? parseFiniteNumber(body.costPaidThb, { min: 0, max: 100000 })
        : null;

    if (!vaccineTemplateId || isNaN(administeredDate.getTime())) {
      return NextResponse.json({ error: "ข้อมูลวัคซีนหรือวันที่ไม่ถูกต้อง" }, { status: 400 });
    }
    if (body.costPaidThb !== undefined && body.costPaidThb !== null && body.costPaidThb !== "" && costPaidThb === null) {
      return NextResponse.json({ error: "ค่าใช้จ่ายวัคซีนไม่ถูกต้อง" }, { status: 400 });
    }

    const template = await prisma.vaccineTemplate.findUnique({
      where: { id: vaccineTemplateId },
    });

    if (!template) {
      return NextResponse.json({ error: "ไม่พบรายการวัคซีนในระบบ" }, { status: 404 });
    }

    if (template.species !== pet.species) {
      return NextResponse.json(
        { error: "วัคซีนนี้ไม่รองรับชนิดสัตว์เลี้ยงของโปรไฟล์นี้" },
        { status: 400 }
      );
    }

    const nextDueDate = new Date(administeredDate);
    nextDueDate.setMonth(nextDueDate.getMonth() + template.boosterIntervalMonths);

    const record = await prisma.vaccineRecord.create({
      data: {
        petId,
        vaccineTemplateId,
        administeredDate,
        nextDueDate,
        clinicName,
        vetNote,
        costPaidThb,
      },
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("Vaccine record error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกประวัติวัคซีนได้" }, { status: 500 });
  }
}

export async function DELETE(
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
    const { searchParams } = new URL(req.url);
    const recordId = parsePositiveInt(searchParams.get("recordId"));

    if (!petId || !recordId) {
      return NextResponse.json({ error: "รหัสข้อมูลไม่ถูกต้อง" }, { status: 400 });
    }

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "ไม่อนุญาต" }, { status: 403 });
    }

    await prisma.vaccineRecord.deleteMany({
      where: { id: recordId, petId },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete vaccine record error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบประวัติวัคซีนได้" }, { status: 500 });
  }
}
