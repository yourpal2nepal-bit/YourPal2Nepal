import { DataTable } from "@/components/data-table";
import { getTableRows } from "@/lib/dashboard-data";

export default async function UsersPage() {
  const response = await getTableRows("users");

  return (
    <DataTable
      title="Users"
      description="Profile rows from the shared Supabase database."
      rows={response.data ?? []}
      error={response.error?.message}
    />
  );
}
