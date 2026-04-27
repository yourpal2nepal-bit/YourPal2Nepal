import { CommunityEditor } from "@/components/community-editor";
import { requireSignedInUser } from "@/lib/auth";

export default async function CommunityEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSignedInUser();
  return <CommunityEditor id={id} actorUserId={access.user.id} />;
}
