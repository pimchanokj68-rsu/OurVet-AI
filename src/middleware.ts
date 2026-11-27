import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { getJwtSecret, SESSION_COOKIE_NAME } from "@/lib/jwt";

async function readSessionRole(req: NextRequest): Promise<string | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload.role ? String(payload.role) : null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = await readSessionRole(req);

  // Dedicated Back-office Login URL (/backoffice/login -> renders /staff/login without sidebar)
  if (pathname === "/backoffice/login") {
    if (req.nextUrl.searchParams.get("expired") === "1") {
      const res = NextResponse.rewrite(new URL("/staff/login", req.url));
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }
    if (role === "VET" || role === "ADMIN") {
      return NextResponse.redirect(new URL("/backoffice", req.url));
    }
    return NextResponse.rewrite(new URL("/staff/login", req.url));
  }

  // 1. Protect Pet Owner Front-office routes (/dashboard, /pets)
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/pets")) {
    if (!role) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "OWNER") {
      const forbiddenUrl = new URL("/forbidden", req.url);
      forbiddenUrl.searchParams.set("zone", "owner-only");
      return NextResponse.redirect(forbiddenUrl);
    }
  }

  // 2. Protect Back-office Portal (/backoffice/*)
  if (pathname.startsWith("/backoffice")) {
    if (!role) {
      return NextResponse.redirect(new URL("/backoffice/login", req.url));
    }

    if (role !== "VET" && role !== "ADMIN") {
      const forbiddenUrl = new URL("/forbidden", req.url);
      forbiddenUrl.searchParams.set("zone", "backoffice");
      return NextResponse.redirect(forbiddenUrl);
    }

    // Admin-only User & Role Management
    if (pathname.startsWith("/backoffice/users") && role !== "ADMIN") {
      const forbiddenUrl = new URL("/forbidden", req.url);
      forbiddenUrl.searchParams.set("zone", "admin-users");
      return NextResponse.redirect(forbiddenUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/pets/:path*", "/backoffice", "/backoffice/:path*"],
};
