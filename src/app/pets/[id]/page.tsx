import { notFound, redirect } from "next/navigation";
import { getCurrentUser, RBAC } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePositiveInt } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function PetDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!RBAC.canManageOwnPets(user.role)) redirect("/forbidden?zone=owner-only");

  const { id } = await params;
  const petId = parsePositiveInt(id);
  if (!petId) notFound();

  const pet = await prisma.pet.findUnique({
    where: { id: petId },
    select: { id: true, ownerId: true },
  });

  if (!pet) notFound();
  if (pet.ownerId !== user.id) redirect("/forbidden?zone=owner-only");

  redirect(`/dashboard?pet=${pet.id}`);
}
