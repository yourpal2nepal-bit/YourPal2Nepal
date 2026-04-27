import { HostEditor } from "@/components/host-editor";
import { requireSuperadmin } from "@/lib/auth";

export default async function HostEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireSuperadmin();
  return <HostEditor id={id} />;
}
