import Link from "next/link";
import { getTableRows } from "@/lib/dashboard-data";
import { requireSignedInUser } from "@/lib/auth";
import { StatusBadge } from "@/components/status-badge";

export default async function ExperiencesPage() {
  const access = await requireSignedInUser();
  const isSuperadmin = access.roles.includes("superadmin");
  const response = await getTableRows("experiences");
  const rows = response.data ?? [];

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Live Supabase Data</p>
            <h1>Experiences</h1>
          </div>
          {isSuperadmin ? (
            <Link href="/experiences/new" className="primary-link-button">
              Add New Experience
            </Link>
          ) : null}
        </div>
        <p className="muted">
          These are the current rows powering the mobile app. Open any one to
          edit it.
        </p>
      </div>

      {response.error ? <p className="error-text">{response.error.message}</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Status</th>
              <th>Availability</th>
              <th>Days</th>
              <th>Category</th>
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
                <td><StatusBadge status={row.status} /></td>
                <td>{row.is_available === false ? "Unavailable" : "Available"}</td>
                <td>{row.duration_days ?? row.duration_text ?? "—"}</td>
                <td>{row.category ?? "—"}</td>
                <td>{row.price ?? "—"} {row.currency ?? ""}</td>
                <td>{row.capacity ?? "—"}</td>
                <td>
                  <Link href={`/experiences/${row.id}`} className="secondary-link">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
