const ALLOWED_IMAGE_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_IMAGE_DATA_URL_LENGTH = 2_500_000;

export function parsePositiveInt(raw: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isInteger(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const n = Number(trimmed);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return null;
}

export function parseFiniteNumber(
  raw: unknown,
  opts?: { min?: number; max?: number; allowZero?: boolean }
): number | null {
  let n: number;
  if (typeof raw === "number") {
    n = raw;
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    n = Number(trimmed);
  } else {
    return null;
  }
  if (!Number.isFinite(n)) return null;
  if (opts?.allowZero === false && n === 0) return null;
  if (opts?.min !== undefined && n < opts.min) return null;
  if (opts?.max !== undefined && n > opts.max) return null;
  return n;
}

export function isSafeInternalPath(path: unknown): path is string {
  if (typeof path !== "string") return false;
  if (/[\x00-\x1f\x7f]/.test(path)) return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/")) return false;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return false;
  try {
    const parsed = new URL(trimmed, "http://ourvet.local");
    return parsed.origin === "http://ourvet.local";
  } catch {
    return false;
  }
}

export function isHttpsRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function validateImageDataUrl(
  raw: unknown
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: true, value: null };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: "รูปแบบข้อมูลรูปภาพไม่ถูกต้อง" };
  }
  const trimmed = raw.trim();
  if (trimmed.length > MAX_IMAGE_DATA_URL_LENGTH) {
    return { ok: false, error: "ไฟล์รูปภาพมีขนาดใหญ่เกินกำหนด (สูงสุด ~1.8 MB)" };
  }
  if (!ALLOWED_IMAGE_DATA_URL.test(trimmed)) {
    return { ok: false, error: "รองรับเฉพาะรูปภาพนามสกุล JPEG, PNG หรือ WebP เท่านั้น" };
  }
  return { ok: true, value: trimmed };
}
