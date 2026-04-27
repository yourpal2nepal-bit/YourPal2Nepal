import { CommunityCreateForm } from "@/components/community-create-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewCommunityPage() {
  const access = await requireSuperadmin();
  return <CommunityCreateForm actorUserId={access.user.id} />;
}
