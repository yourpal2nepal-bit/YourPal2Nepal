import { requireSignedInUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

export default async function EventAttendeesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSignedInUser();
  const { id } = await params;
  const supabase = (() => {
    try {
      return createServiceClient();
    } catch {
      return null;
    }
  })();
  const fallbackSupabase = await createClient();
  const db = supabase ?? fallbackSupabase;

  const [eventRes, attendeesRes, reminderLogsRes] = await Promise.all([
    db.from("events").select("id, title, event_date, event_time, location").eq("id", id).maybeSingle(),
    db.from("event_attendees").select("id, user_id").eq("event_id", id),
    db
      .from("event_reminder_logs")
      .select("id, user_id, reminder_type, sent_at, recipient_email_snapshot")
      .eq("event_id", id)
      .order("sent_at", { ascending: false })
      .limit(200),
  ]);

  const userIds = Array.from(
    new Set((attendeesRes.data ?? []).map((row: any) => String(row.user_id ?? "")).filter(Boolean))
  );
  const { data: users } =
    userIds.length > 0
      ? await db
          .from("users")
          .select("id, first_name, last_name, full_name, username")
          .in("id", userIds)
      : { data: [] };

  const userMap = new Map<string, any>((users ?? []).map((user: any) => [String(user.id), user]));

  const reminderCountByUser = new Map<string, number>();
  for (const log of reminderLogsRes.data ?? []) {
    const key = String((log as any).user_id ?? "");
    if (!key) continue;
    reminderCountByUser.set(key, (reminderCountByUser.get(key) ?? 0) + 1);
  }

  const attendeeRows = (attendeesRes.data ?? []).map((row: any) => {
    const userId = String(row.user_id ?? "");
    const profile = userMap.get(userId);
    const displayName =
      profile?.full_name ||
      [profile?.first_name, profile?.last_name].filter(Boolean).join(" ").trim() ||
      profile?.username ||
      userId;

    return {
      id: String(row.id),
      userId,
      displayName,
      username: profile?.username || "—",
      reminderCount: reminderCountByUser.get(userId) ?? 0,
    };
  });

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Event RSVPs</p>
        <h1>{eventRes.data?.title || "Event attendees"}</h1>
        <p className="muted">
          Date: {eventRes.data?.event_date || "—"} {eventRes.data?.event_time || ""}
          {" · "}
          Location: {eventRes.data?.location || "—"}
        </p>
        <p className="muted">
          RSVP count: <strong>{attendeeRows.length}</strong>
        </p>
      </section>

      <section className="card">
        <h2>Attendees</h2>
        {attendeesRes.error ? <p className="error-text">{attendeesRes.error.message}</p> : null}
        {attendeeRows.length === 0 ? (
          <p className="muted">No RSVPs yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>User ID</th>
                  <th>Reminders Sent</th>
                </tr>
              </thead>
              <tbody>
                {attendeeRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.displayName}</td>
                    <td>{row.username}</td>
                    <td><code className="inline">{row.userId}</code></td>
                    <td>{row.reminderCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Reminder Send Log</h2>
        {reminderLogsRes.error ? <p className="error-text">{reminderLogsRes.error.message}</p> : null}
        {(reminderLogsRes.data ?? []).length === 0 ? (
          <p className="muted">No reminders sent yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sent At</th>
                  <th>Reminder</th>
                  <th>Email</th>
                  <th>User ID</th>
                </tr>
              </thead>
              <tbody>
                {(reminderLogsRes.data ?? []).map((row: any) => (
                  <tr key={row.id}>
                    <td>{row.sent_at ? new Date(row.sent_at).toLocaleString() : "—"}</td>
                    <td>{row.reminder_type}</td>
                    <td>{row.recipient_email_snapshot || "—"}</td>
                    <td><code className="inline">{row.user_id}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <a href="/events" className="secondary-link">
          Back to Events
        </a>
      </section>
    </div>
  );
}
