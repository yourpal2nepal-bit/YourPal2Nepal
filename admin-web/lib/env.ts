const FALLBACK_SUPABASE_URL = "https://uicgijgekumbtjnyoafd.supabase.co";
const FALLBACK_SUPABASE_ANON_KEY =
  "sb_publishable_vFidNMoFlXsnD3Gpb2w3wQ_XpVBywtw";

function clean(value: string | undefined) {
  return value?.trim().replace(/^['"]|['"]$/g, "");
}

export function getSupabaseEnv() {
  const url = clean(process.env.NEXT_PUBLIC_SUPABASE_URL) || FALLBACK_SUPABASE_URL;
  const anonKey =
    clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) || FALLBACK_SUPABASE_ANON_KEY;

  return { url, anonKey };
}

export function getServerEnv() {
  const serviceRoleKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY) || "";
  const resendApiKey = clean(process.env.RESEND_API_KEY) || "";
  const reminderFromEmail =
    clean(process.env.REMINDER_FROM_EMAIL) || "YourPal2Nepal <no-reply@yourpal2nepal.com>";
  const cronSecret = clean(process.env.CRON_SECRET) || "";

  return { serviceRoleKey, resendApiKey, reminderFromEmail, cronSecret };
}
