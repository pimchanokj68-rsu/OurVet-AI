import { redirect } from "next/navigation";
import BackofficeVaccinesClient from "@/components/BackofficeVaccinesClient";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackofficeVaccinesPage() {
  const user = await getCurrentUser();
  if (!user || !RBAC.canAccessBackoffice(user.role)) {
    redirect("/forbidden?zone=backoffice");
  }

  const vaccines = await prisma.vaccineTemplate.findMany({
    orderBy: [{ species: "asc" }, { isCore: "desc" }, { recommendedAgeWeeks: "asc" }],
  });

  return (
    <BackofficeVaccinesClient
      vaccines={vaccines}
      currentRole={user.role as "VET" | "ADMIN"}
    />
  );
}
