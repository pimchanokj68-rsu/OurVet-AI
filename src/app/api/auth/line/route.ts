import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  buildLineAuthorizeUrl,
  getLineLoginConfig,
  LINE_STATE_COOKIE,
} from "@/lib/lineAuth";
import { isHttpsRequest, isSafeInternalPath } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const redirectTarget = req.nextUrl.searchParams.get("redirect");
  const safeRedirect = isSafeInternalPath(redirectTarget) ? redirectTarget : "/dashboard";

  const cfg = await getLineLoginConfig(origin);
  if (!cfg.isConfigured) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", "line_not_configured");
    return NextResponse.redirect(loginUrl);
  }

  const state = crypto.randomBytes(16).toString("hex");
  const authorizeUrl = buildLineAuthorizeUrl(cfg, state);

  const res = NextResponse.redirect(authorizeUrl);
  res.cookies.set(
    LINE_STATE_COOKIE,
    JSON.stringify({ state, redirect: safeRedirect }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req),
      path: "/",
      maxAge: 60 * 10,
    }
  );
  return res;
}
