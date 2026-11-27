export const SESSION_COOKIE_NAME = "pawplan_session";

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET environment variable must be configured with at least 16 characters."
    );
  }
  return new TextEncoder().encode(secret);
}
