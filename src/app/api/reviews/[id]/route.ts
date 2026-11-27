import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
    }

    const { id } = await context.params;
    const reviewId = parsePositiveInt(id);
    if (!reviewId) {
      return NextResponse.json({ error: "รหัสรีวิวไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.userReview.findUnique({ where: { id: reviewId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบรีวิวที่ต้องการลบ" }, { status: 404 });
    }

    if (existing.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "RBAC Denied: สามารถลบได้เฉพาะรีวิวของตนเอง หรือโดย System Admin" },
        { status: 403 }
      );
    }

    await prisma.userReview.delete({ where: { id: reviewId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json({ error: "ไม่สามารถลบรีวิวได้" }, { status: 500 });
  }
}
