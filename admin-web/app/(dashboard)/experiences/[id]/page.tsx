import { ExperienceEditor } from "@/components/experience-editor";
import { requireSignedInUser } from "@/lib/auth";

export default async function ExperienceEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSignedInUser();
  return <ExperienceEditor id={id} actorUserId={access.user.id} />;
}
