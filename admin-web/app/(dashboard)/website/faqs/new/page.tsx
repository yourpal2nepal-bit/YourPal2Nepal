import { FaqForm } from "@/components/faq-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewWebsiteFaqPage() {
  const access = await requireSuperadmin();
  return <FaqForm actorUserId={access.user.id} mode="create" />;
}
