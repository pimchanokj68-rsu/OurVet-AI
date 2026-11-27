export const LINE_STATE_COOKIE = "pawplan_line_oauth_state";

export interface LineLoginConfig {
  channelId: string;
  channelSecret: string;
  botPrompt: "normal" | "aggressive" | "none";
  callbackUrl: string;
  isConfigured: boolean;
}

export interface LineUserProfile {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  statusMessage?: string;
  email?: string;
}

export async function getLineLoginConfig(requestOrigin?: string): Promise<LineLoginConfig> {
  const channelId = (process.env.LINE_CHANNEL_ID || "").trim();
  const channelSecret = (process.env.LINE_CHANNEL_SECRET || "").trim();
  const rawBotPrompt = (process.env.LINE_BOT_PROMPT || "normal").trim();
  const botPrompt: "normal" | "aggressive" | "none" =
    rawBotPrompt === "aggressive"
      ? "aggressive"
      : rawBotPrompt === "none"
      ? "none"
      : "normal";

  const baseOrigin = requestOrigin || "http://localhost:3000";
  const callbackUrl =
    (process.env.LINE_CALLBACK_URL || "").trim() ||
    `${baseOrigin.replace(/\/$/, "")}/api/auth/line/callback`;

  return {
    channelId,
    channelSecret,
    botPrompt,
    callbackUrl,
    isConfigured: Boolean(channelId && channelSecret),
  };
}

export function buildLineAuthorizeUrl(cfg: LineLoginConfig, state: string): string {
  const url = new URL("https://access.line.me/oauth2/v2.1/authorize");
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", cfg.channelId);
  url.searchParams.set("redirect_uri", cfg.callbackUrl);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", "profile openid");
  if (cfg.botPrompt !== "none") {
    url.searchParams.set("bot_prompt", cfg.botPrompt);
  }
  return url.toString();
}

export async function exchangeLineCodeForProfile(
  code: string,
  cfg: LineLoginConfig
): Promise<LineUserProfile> {
  const tokenParams = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: cfg.callbackUrl,
    client_id: cfg.channelId,
    client_secret: cfg.channelSecret,
  });

  const tokenRes = await fetch("https://api.line.me/oauth2/v2.1/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenParams.toString(),
    cache: "no-store",
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    const desc = tokenData.error_description || tokenData.error || "Token exchange failed";
    throw new Error(`LINE OAuth Token Error: ${desc}`);
  }

  const profileRes = await fetch("https://api.line.me/v2/profile", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
    cache: "no-store",
  });

  const profileData = await profileRes.json();
  if (!profileRes.ok || !profileData.userId) {
    throw new Error("ไม่สามารถดึงข้อมูลโปรไฟล์จาก LINE ได้");
  }

  // Verify id_token with LINE's official verify endpoint before trusting email
  let emailFromIdToken: string | undefined;
  if (typeof tokenData.id_token === "string" && tokenData.id_token.length > 0) {
    try {
      const verifyParams = new URLSearchParams({
        id_token: tokenData.id_token,
        client_id: cfg.channelId,
      });
      const verifyRes = await fetch("https://api.line.me/oauth2/v2.1/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: verifyParams.toString(),
        cache: "no-store",
      });
      if (verifyRes.ok) {
        const verified = await verifyRes.json();
        if (
          verified.sub === String(profileData.userId) &&
          typeof verified.email === "string" &&
          verified.email.includes("@")
        ) {
          emailFromIdToken = verified.email.toLowerCase();
        }
      }
    } catch {
      // Ignore id_token verify failure; profileData.userId from /v2/profile is authoritative
    }
  }

  return {
    userId: String(profileData.userId),
    displayName: String(profileData.displayName || "สมาชิก LINE"),
    pictureUrl: profileData.pictureUrl ? String(profileData.pictureUrl) : undefined,
    statusMessage: profileData.statusMessage ? String(profileData.statusMessage) : undefined,
    email: emailFromIdToken,
  };
}
