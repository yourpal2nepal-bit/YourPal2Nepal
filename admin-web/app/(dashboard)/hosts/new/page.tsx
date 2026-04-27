import { HostCreateForm } from "@/components/host-create-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewHostPage() {
  await requireSuperadmin();
  return <HostCreateForm />;
}
