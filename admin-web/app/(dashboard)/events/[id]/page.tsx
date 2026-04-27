import { EventEditor } from "@/components/event-editor";
import { requireSignedInUser } from "@/lib/auth";

export default async function EventEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSignedInUser();
  return <EventEditor id={id} actorUserId={access.user.id} />;
}
