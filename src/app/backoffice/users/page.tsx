import { redirect } from "next/navigation";
import BackofficeUsersClient from "@/components/BackofficeUsersClient";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { getBangkokDateIso } from "@/lib/dateUtils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackofficeUsersPage() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canManageUsers(user.role)) {
    redirect("/forbidden?zone=admin-users");
  }

  const usersRaw = await prisma.user.findMany({
    include: { _count: { select: { pets: true } } },
    orderBy: { id: "asc" },
  });

  const users = usersRaw.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    lineUserId: u.lineUserId,
    avatarUrl: u.avatarUrl,
    role: u.role,
    licenseNo: u.licenseNo,
    isActive: u.isActive,
    petCount: u._count.pets,
    createdAt: getBangkokDateIso(u.createdAt),
  }));

  return <BackofficeUsersClient users={users} currentAdminId={user.id} />;
}
