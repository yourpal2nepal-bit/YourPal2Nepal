import Link from "next/link";
import { getTableRows } from "@/lib/dashboard-data";
import { requireSignedInUser } from "@/lib/auth";
import { StatusBadge } from "@/components/status-badge";
import { createServiceClient } from "@/lib/supabase/service";

export default async function EventsPage() {
  const access = await requireSignedInUser();
  const isSuperadmin = access.roles.includes("superadmin");
  const supabase = (() => {
    try {
      return createServiceClient();
    } catch {
      return null;
    }
  })();
  const response = await getTableRows("events");
  const rows = response.data ?? [];
  const { data: attendees } = supabase
    ? await supabase.from("event_attendees").select("event_id")
    : { data: [] };
  const attendeeCountByEvent = new Map<string, number>();
  for (const row of attendees ?? []) {
    const key = String((row as any).event_id ?? "");
    if (!key) continue;
    attendeeCountByEvent.set(key, (attendeeCountByEvent.get(key) ?? 0) + 1);
  }

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Live Supabase Data</p>
            <h1>Events</h1>
          </div>
          {isSuperadmin ? (
            <Link href="/events/new" className="primary-link-button">
              Add New Event
            </Link>
          ) : null}
        </div>
        <p className="muted">
          These event rows are shared with the mobile app. Open any one to edit
          it.
        </p>
      </div>

      {response.error ? <p className="error-text">{response.error.message}</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Date</th>
              <th>Time</th>
              <th>Category</th>
              <th>Status</th>
              <th>RSVPs</th>
              <th>Price</th>
              <th>Capacity</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any) => (
              <tr key={row.id}>
                <td>{row.title ?? "—"}</td>
                <td>{row.location ?? "—"}</td>
                <td>{row.event_date ?? "—"}</td>
                <td>{row.event_time ?? "—"}</td>
                <td>{row.category ?? "—"}</td>
                <td><StatusBadge status={row.status} /></td>
                <td>
                  <a href={`/events/${row.id}/attendees`} className="secondary-link">
                    {attendeeCountByEvent.get(String(row.id)) ?? 0}
                  </a>
                </td>
                <td>{row.price ?? "—"} {row.currency ?? ""}</td>
                <td>{row.capacity ?? "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: 10 }}>
                    <Link href={`/events/${row.id}`} className="secondary-link">
                      Edit
                    </Link>
                    <a href={`/events/${row.id}/attendees`} className="secondary-link">
                      RSVPs
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
