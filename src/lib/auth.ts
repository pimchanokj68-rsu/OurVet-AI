import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import { prisma } from "./prisma";
import { getJwtSecret, SESSION_COOKIE_NAME } from "./jwt";

export { SESSION_COOKIE_NAME };

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: Role;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.role) return null;
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      lineUserId: true,
      avatarUrl: true,
      role: true,
      licenseNo: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

// RBAC Policy Helpers (Separation of Duties)
export const RBAC = {
  canAccessBackoffice: (role?: Role | null) => role === "VET" || role === "ADMIN",
  canManageOwnPets: (role?: Role | null) => role === "OWNER",
  canReviewTriageCases: (role?: Role | null) => role === "VET",
  canEditMedicalMaster: (role?: Role | null) => role === "VET" || role === "ADMIN",
  canVerifyFoodMedical: (role?: Role | null) => role === "VET",
  canManageFoodCatalog: (role?: Role | null) => role === "ADMIN",
  canManageVaccineTemplates: (role?: Role | null) => role === "VET" || role === "ADMIN",
  canDeleteMasterData: (role?: Role | null) => role === "ADMIN",
  canManageUsers: (role?: Role | null) => role === "ADMIN",
};
