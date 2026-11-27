import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentUser();
    if (!admin || !RBAC.canManageUsers(admin.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่ปรับสิทธิ์ผู้ใช้งานได้" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const targetId = parsePositiveInt(id);
    if (!targetId) {
      return NextResponse.json({ error: "รหัสผู้ใช้งานไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { id: targetId } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบผู้ใช้งานที่ระบุ" }, { status: 404 });
    }

    const body = await req.json();

    if (targetId === admin.id && (body.isActive === false || (body.role && body.role !== "ADMIN"))) {
      return NextResponse.json(
        { error: "ไม่สามารถระงับบัญชีหรือลดระดับสิทธิ์บัญชี Admin ที่คุณกำลังใช้งานอยู่ได้" },
        { status: 400 }
      );
    }

    const data: { role?: Role; isActive?: boolean; licenseNo?: string | null } = {};
    if (body.role && ["OWNER", "VET", "ADMIN"].includes(body.role)) {
      data.role = body.role as Role;
    }
    if (typeof body.isActive === "boolean") {
      data.isActive = body.isActive;
    }
    if (body.licenseNo !== undefined) {
      data.licenseNo = body.licenseNo ? String(body.licenseNo).trim() : null;
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        licenseNo: true,
        isActive: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Patch user error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตสิทธิ์ผู้ใช้งานได้" }, { status: 500 });
  }
}
