import { ExperienceCreateForm } from "@/components/experience-create-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewExperiencePage() {
  const access = await requireSuperadmin();
  return <ExperienceCreateForm actorUserId={access.user.id} />;
}
