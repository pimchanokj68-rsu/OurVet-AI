import { NextResponse } from "next/server";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

const VALID_CATEGORIES = new Set(["MEDICATION", "GROOMING", "DEWORMING", "CHECKUP"]);

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json({ error: "ไม่อนุญาต" }, { status: 403 });
    }

    const { id } = await context.params;
    const petId = parsePositiveInt(id);
    if (!petId) {
      return NextResponse.json({ error: "รหัสสัตว์เลี้ยงไม่ถูกต้อง" }, { status: 400 });
    }

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "ไม่อนุญาต" }, { status: 403 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "กรุณาระบุหัวข้อการแจ้งเตือน" }, { status: 400 });
    }

    const rawCategory = String(body.category || "MEDICATION").toUpperCase();
    const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "MEDICATION";
    const dueDate = new Date(body.dueDate || new Date());
    if (isNaN(dueDate.getTime())) {
      return NextResponse.json({ error: "วันที่แจ้งเตือนไม่ถูกต้อง" }, { status: 400 });
    }

    const reminder = await prisma.careReminder.create({
      data: {
        petId,
        category,
        title,
        dueDate,
        timeLabel: String(body.timeLabel || "09:00").trim().slice(0, 10) || "09:00",
        isCompleted: false,
      },
    });

    return NextResponse.json({ reminder }, { status: 201 });
  } catch (error) {
    console.error("Reminder create error:", error);
    return NextResponse.json({ error: "ไม่สามารถสร้างการแจ้งเตือนได้" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canManageOwnPets(user.role)) {
      return NextResponse.json({ error: "ไม่อนุญาต" }, { status: 403 });
    }

    const { id } = await context.params;
    const petId = parsePositiveInt(id);
    if (!petId) {
      return NextResponse.json({ error: "รหัสสัตว์เลี้ยงไม่ถูกต้อง" }, { status: 400 });
    }

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet || pet.ownerId !== user.id) {
      return NextResponse.json({ error: "ไม่อนุญาต" }, { status: 403 });
    }

    const body = await req.json();
    const reminderId = parsePositiveInt(body.reminderId);
    if (!reminderId) {
      return NextResponse.json({ error: "รหัสการแจ้งเตือนไม่ถูกต้อง" }, { status: 400 });
    }

    if (body.action === "DELETE") {
      await prisma.careReminder.deleteMany({ where: { id: reminderId, petId } });
      return NextResponse.json({ ok: true });
    }

    await prisma.careReminder.updateMany({
      where: { id: reminderId, petId },
      data: { isCompleted: Boolean(body.isCompleted) },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reminder patch error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตการแจ้งเตือนได้" }, { status: 500 });
  }
}
