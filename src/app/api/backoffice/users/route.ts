import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const admin = await getCurrentUser();
    if (!admin || !RBAC.canManageUsers(admin.role)) {
      return NextResponse.json(
        { error: "RBAC Denied: เฉพาะ System Admin เท่านั้นที่จัดการผู้ใช้งานได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = (["OWNER", "VET", "ADMIN"].includes(body.role) ? body.role : "OWNER") as Role;
    const licenseNo = body.licenseNo ? String(body.licenseNo).trim() : null;

    if (!name || !email || password.length < 4) {
      return NextResponse.json(
        { error: "กรุณาระบุชื่อ ชื่อผู้ใช้/อีเมล และรหัสผ่านอย่างน้อย 4 ตัวอักษร" },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "อีเมลนี้มีอยู่ในระบบแล้ว" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        licenseNo: role === "VET" ? licenseNo : null,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        licenseNo: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (error) {
    console.error("Admin create user error:", error);
    return NextResponse.json({ error: "ไม่สามารถสร้างผู้ใช้งานได้" }, { status: 500 });
  }
}
