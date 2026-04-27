import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminAccess = {
  user: {
    id: string;
    email: string;
  };
  roles: string[];
  canAccessAdmin: boolean;
  roleCheckReady: boolean;
};

export async function getAdminAccess(): Promise<AdminAccess | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  const roleResponse = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (roleResponse.error) {
    return {
      user: { id: user.id, email: user.email },
      roles: [],
      canAccessAdmin: false,
      roleCheckReady: false,
    };
  }

  const roles = (roleResponse.data ?? []).map((row) => row.role as string);

  return {
    user: { id: user.id, email: user.email },
    roles,
    canAccessAdmin: roles.includes("superadmin") || roles.includes("admin"),
    roleCheckReady: true,
  };
}

export async function requireSignedInUser() {
  const access = await getAdminAccess();

  if (!access) {
    redirect("/login");
  }

  return access;
}

export async function requireSuperadmin() {
  const access = await requireSignedInUser();

  if (!access.roles.includes("superadmin")) {
    redirect("/events");
  }

  return access;
}
