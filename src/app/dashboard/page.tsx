import { redirect } from "next/navigation";
import OurVetWebWorkspace from "@/components/OurVetWebWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { parsePositiveInt } from "@/lib/validation";
import { loadOwnerWorkspaceData } from "@/lib/workspaceData";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ pet?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/backoffice");

  const resolvedSearch = await searchParams;
  const initialPetId = parsePositiveInt(resolvedSearch.pet);
  const { pets } = await loadOwnerWorkspaceData(user.id);

  return (
    <OurVetWebWorkspace
      ownerName={user.name}
      ownerAvatarUrl={user.avatarUrl}
      isLineConnected={Boolean(user.lineUserId)}
      pets={pets}
      initialPetId={initialPetId}
    />
  );
}
