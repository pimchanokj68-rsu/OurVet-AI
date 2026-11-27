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
    const weightKg = parseFiniteNumber(body.weightKg, { min: 0.2, max: 150 });
    const bcsScoreRaw = parseFiniteNumber(body.bcsScore ?? pet.bcsScore, { min: 1, max: 9 });
    const note = body.note ? String(body.note).trim() : null;

    if (weightKg === null || bcsScoreRaw === null) {
      return NextResponse.json({ error: "กรุณาระบุน้ำหนักและคะแนน BCS ให้ถูกต้อง" }, { status: 400 });
    }
    const bcsScore = Math.round(bcsScoreRaw);

    const [log] = await prisma.$transaction([
      prisma.weightLog.create({
        data: {
          petId,
          weightKg,
          bcsScore,
          note,
        },
      }),
      prisma.pet.update({
        where: { id: petId },
        data: { weightKg, bcsScore },
      }),
    ]);

    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error("Weight log error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกน้ำหนักได้" }, { status: 500 });
  }
}
