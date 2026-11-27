import { NextResponse } from "next/server";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !RBAC.canReviewTriageCases(user.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะสัตวแพทย์ (VET) เท่านั้นที่สามารถบันทึกความเห็นทางการแพทย์ได้" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const caseId = parsePositiveInt(id);
    if (!caseId) {
      return NextResponse.json({ error: "รหัสเคสไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.triageCase.findUnique({ where: { id: caseId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบเคสที่ระบุ" }, { status: 404 });
    }

    const body = await req.json();
    const vetReviewNote = String(body.vetReviewNote || "").trim();

    if (!vetReviewNote) {
      return NextResponse.json({ error: "กรุณาระบุความเห็นสัตวแพทย์" }, { status: 400 });
    }

    const updated = await prisma.triageCase.update({
      where: { id: caseId },
      data: {
        vetStatus: "REVIEWED",
        vetReviewNote,
        reviewedById: user.id,
      },
    });

    return NextResponse.json({ triageCase: updated });
  } catch (error) {
    console.error("Review triage case error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกการตรวจทานได้" }, { status: 500 });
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
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่ลบรายการเคสออกจากฐานข้อมูลได้" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const caseId = parsePositiveInt(id);
    if (!caseId) {
      return NextResponse.json({ error: "รหัสเคสไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.triageCase.findUnique({ where: { id: caseId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบเคสที่ระบุ" }, { status: 404 });
    }

    await prisma.triageCase.delete({ where: { id: caseId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete triage case error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบเคสได้" }, { status: 500 });
  }
}
