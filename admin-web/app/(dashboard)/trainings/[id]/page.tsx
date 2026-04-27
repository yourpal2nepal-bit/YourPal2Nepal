import { TrainingEditor } from "@/components/training-editor";
import { requireSignedInUser } from "@/lib/auth";

export default async function TrainingEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSignedInUser();
  return <TrainingEditor id={id} actorUserId={access.user.id} />;
}
