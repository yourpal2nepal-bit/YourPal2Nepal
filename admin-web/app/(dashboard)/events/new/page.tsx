import { EventCreateForm } from "@/components/event-create-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewEventPage() {
  const access = await requireSuperadmin();
  return <EventCreateForm actorUserId={access.user.id} />;
}
