import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { getDefaultPortalForRole } from "@/lib/constants";
import {
  exchangeLineCodeForProfile,
  getLineLoginConfig,
  LINE_STATE_COOKIE,
} from "@/lib/lineAuth";
import { isHttpsRequest, isSafeInternalPath } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const oauthError = req.nextUrl.searchParams.get("error");

  if (oauthError) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set(
      "error",
      oauthError === "access_denied" ? "line_cancelled" : "line_oauth_failed"
    );
    return NextResponse.redirect(loginUrl);
  }

  const stateCookieRaw = req.cookies.get(LINE_STATE_COOKIE)?.value;
  let expectedState = "";
  let redirectPath = "/dashboard";

  if (stateCookieRaw) {
    try {
      const parsed = JSON.parse(stateCookieRaw);
      expectedState = String(parsed.state || "");
      if (isSafeInternalPath(parsed.redirect)) {
        redirectPath = parsed.redirect;
      }
    } catch {
      expectedState = "";
    }
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", "line_state_mismatch");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const cfg = await getLineLoginConfig(origin);
    if (!cfg.isConfigured) {
      const loginUrl = new URL("/login", origin);
      loginUrl.searchParams.set("error", "line_not_configured");
      return NextResponse.redirect(loginUrl);
    }

    const lineProfile = await exchangeLineCodeForProfile(code, cfg);

    // 1. Check existing user linked by lineUserId
    let user = await prisma.user.findUnique({
      where: { lineUserId: lineProfile.userId },
    });

    // 2. If not linked yet, check if email from LINE matches an existing OWNER account
    if (!user && lineProfile.email) {
      const existingByEmail = await prisma.user.findUnique({
        where: { email: lineProfile.email },
      });
      if (existingByEmail && existingByEmail.role === "OWNER") {
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            lineUserId: lineProfile.userId,
            avatarUrl: lineProfile.pictureUrl || existingByEmail.avatarUrl,
          },
        });
      }
    }

    // 3. Otherwise create a brand-new Pet Owner account linked to LINE
    if (!user) {
      const randomPasswordHash = await bcrypt.hash(
        crypto.randomBytes(24).toString("hex"),
        10
      );
      const fallbackEmail = `line_${lineProfile.userId.toLowerCase()}@line.ourvet.local`;
      const chosenEmail = lineProfile.email || fallbackEmail;

      // Ensure email uniqueness even if lineProfile.email belonged to a staff user
      const emailCollision = await prisma.user.findUnique({
        where: { email: chosenEmail },
      });

      user = await prisma.user.create({
        data: {
          name: lineProfile.displayName,
          email: emailCollision ? fallbackEmail : chosenEmail,
          passwordHash: randomPasswordHash,
          lineUserId: lineProfile.userId,
          avatarUrl: lineProfile.pictureUrl || null,
          role: "OWNER",
          isActive: true,
        },
      });
    } else if (lineProfile.pictureUrl && user.avatarUrl !== lineProfile.pictureUrl) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { avatarUrl: lineProfile.pictureUrl },
      });
    }

    if (!user.isActive) {
      const loginUrl = new URL("/login", origin);
      loginUrl.searchParams.set("error", "account_disabled");
      return NextResponse.redirect(loginUrl);
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const destination =
      user.role === "ADMIN" || user.role === "VET"
        ? getDefaultPortalForRole(user.role)
        : redirectPath;

    const res = NextResponse.redirect(new URL(destination, origin));
    res.cookies.delete(LINE_STATE_COOKIE);
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("LINE OAuth Callback Error:", err);
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", "line_oauth_failed");
    return NextResponse.redirect(loginUrl);
  }
}
