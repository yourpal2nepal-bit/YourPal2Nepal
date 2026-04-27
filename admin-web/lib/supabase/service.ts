import { createClient } from "@supabase/supabase-js";
import { getServerEnv, getSupabaseEnv } from "@/lib/env";

export function createServiceClient() {
  const { url } = getSupabaseEnv();
  const { serviceRoleKey } = getServerEnv();

  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
