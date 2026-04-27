export default function SetupPage() {
  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Setup</p>
        <h1>Finish the first admin setup</h1>
        <p className="muted">
          The app scaffold is ready. The remaining step is to run the SQL file in
          Supabase so your account gets a role system, publish workflow columns,
          and audit logs.
        </p>
      </section>

      <section className="card">
        <div className="notice">
          After you run the SQL, add yourself to <code className="inline">user_roles</code>{" "}
          as <code className="inline">superadmin</code>. Then this admin becomes role-aware.
        </div>
      </section>

      <section className="card">
        <p className="eyebrow">Founder Steps</p>
        <ol className="steps">
          <li>Open Supabase SQL Editor.</li>
          <li>Run the SQL file at <code className="inline">supabase/sql/001_admin_foundation.sql</code>.</li>
          <li>Run the SQL file at <code className="inline">supabase/sql/006_final_content_access_policies.sql</code> (this is the final all-in-one policy reset).</li>
          <li>Run the SQL file at <code className="inline">supabase/sql/007_backfill_publish_status.sql</code> to convert old legacy rows so they show in mobile.</li>
          <li>If mobile is still empty, run <code className="inline">supabase/sql/008_mobile_read_hotfix.sql</code>.</li>
          <li>Run <code className="inline">supabase/sql/009_hosts_public_read_policy.sql</code> if you want host cards to be visible in the user app.</li>
          <li>Run <code className="inline">supabase/sql/010_add_community_whatsapp_link.sql</code> to store WhatsApp invite links per community.</li>
          <li>Optionally run <code className="inline">supabase/sql/011_seed_community_whatsapp_links.sql</code> to auto-fill community WhatsApp links by community name.</li>
          <li>If Supabase says it cannot find a new column in schema cache, run <code className="inline">supabase/sql/012_refresh_postgrest_schema_cache.sql</code>.</li>
          <li>Run <code className="inline">supabase/sql/013_add_experience_availability_fields.sql</code> for duration-days and availability management.</li>
          <li>Run <code className="inline">supabase/sql/014_experience_availability_ranges.sql</code> for multi-range booking windows (seasonal dates + skipped periods).</li>
          <li>Run <code className="inline">supabase/sql/015_auto_sync_community_member_count.sql</code> so community member counts auto-sync from join/leave actions.</li>
          <li>Run <code className="inline">supabase/sql/016_track_community_join_clicks.sql</code> to track each Join click for superadmin analytics.</li>
          <li>Run <code className="inline">supabase/sql/017_experience_price_tiers.sql</code> for tiered experience pricing by group size.</li>
          <li>Run <code className="inline">supabase/sql/018_trainings_foundation.sql</code> to create and manage trainings in both admin and mobile app.</li>
          <li>Run <code className="inline">supabase/sql/019_trainings_availability_and_pricing.sql</code> for training date ranges and group pricing tiers.</li>
          <li>Run <code className="inline">supabase/sql/020_bookings_support_trainings.sql</code> so test/live bookings can reference trainings without foreign-key errors.</li>
          <li>Run <code className="inline">supabase/sql/021_event_reminder_logs.sql</code> to track automated reminder sends and prevent duplicate emails.</li>
          <li>Optionally run <code className="inline">supabase/sql/022_backfill_test_bookings.sql</code> so older test bookings appear under test booking metrics.</li>
          <li>Run <code className="inline">supabase/sql/023_event_attendees_foundation.sql</code> to make event RSVP tracking consistent for mobile + admin.</li>
          <li>Run <code className="inline">supabase/sql/041_host_vendor_applications_foundation.sql</code> for host/vendor application forms and admin inbox tracking.</li>
          <li>Find your auth user id in Supabase Authentication.</li>
          <li>Insert your role as <code className="inline">superadmin</code>.</li>
          <li>Copy <code className="inline">admin-web/.env.example</code> to <code className="inline">admin-web/.env.local</code>.</li>
          <li>Fill in the Supabase URL and anon key.</li>
          <li>Add <code className="inline">SUPABASE_SERVICE_ROLE_KEY</code>, <code className="inline">RESEND_API_KEY</code>, <code className="inline">REMINDER_FROM_EMAIL</code>, and <code className="inline">CRON_SECRET</code> in Vercel project env vars.</li>
          <li>Deploy admin-web to Vercel so <code className="inline">vercel.json</code> cron can trigger reminder emails hourly.</li>
          <li>Run <code className="inline">npm install</code> inside <code className="inline">admin-web</code>.</li>
          <li>Run <code className="inline">npm run dev</code> inside <code className="inline">admin-web</code>.</li>
        </ol>
      </section>
    </div>
  );
}
