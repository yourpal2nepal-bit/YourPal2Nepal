import { TrainingCreateForm } from "@/components/training-create-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewTrainingPage() {
  const access = await requireSuperadmin();
  return <TrainingCreateForm actorUserId={access.user.id} />;
}
