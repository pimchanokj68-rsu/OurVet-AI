import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { getDefaultPortalForRole } from "@/lib/constants";
import { isHttpsRequest } from "@/lib/validation";

const ALIAS_MAP: Record<string, string> = {
  "admin@pawplan.th": "admin",
  "vet@pawplan.th": "vet",
  "owner@pawplan.th": "owner",
  "owner2@pawplan.th": "owner2",
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawLogin = String(body.email || "").trim().toLowerCase();
    const loginId = ALIAS_MAP[rawLogin] || rawLogin;
    const password = String(body.password || "");
    const portal = body.portal === "BACKOFFICE" ? "BACKOFFICE" : "FRONT";

    if (!loginId || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: loginId } });
    if (!user) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ" },
        { status: 403 }
      );
    }

    if (portal === "BACKOFFICE" && user.role !== "VET" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "บัญชีสมาชิกทั่วไปไม่มีสิทธิ์เข้าใช้งานระบบหลังบ้าน" },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const redirectTo = getDefaultPortalForRole(user.role);

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      redirectTo,
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" },
      { status: 500 }
    );
  }
}
