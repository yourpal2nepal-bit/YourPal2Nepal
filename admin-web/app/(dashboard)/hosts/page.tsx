import Link from "next/link";
import { requireSignedInUser } from "@/lib/auth";
import { getTableRows } from "@/lib/dashboard-data";

export default async function HostsPage() {
  const access = await requireSignedInUser();
  const isSuperadmin = access.roles.includes("superadmin");
  const response = await getTableRows("hosts");
  const rows = response.data ?? [];

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Live Supabase Data</p>
            <h1>Hosts</h1>
          </div>
          {isSuperadmin ? (
            <Link href="/hosts/new" className="primary-link-button">
              Add New Host
            </Link>
          ) : null}
        </div>
        <p className="muted">Manage host profiles from the shared database.</p>
      </div>

      {response.error ? <p className="error-text">{response.error.message}</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>User ID</th>
              <th>Location</th>
              <th>Rating</th>
              <th>Verified</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any) => (
              <tr key={row.id}>
                <td>
                  {row.photo_url ? (
                    <img
                      src={row.photo_url}
                      alt={row.name || "Host"}
                      style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td>{row.name ?? "—"}</td>
                <td>{row.user_id ?? "—"}</td>
                <td>{row.location ?? "—"}</td>
                <td>{row.rating ?? "—"}</td>
                <td>{row.verified ? "Yes" : "No"}</td>
                <td>
                  {isSuperadmin ? (
                    <Link href={`/hosts/${row.id}`} className="secondary-link">
                      Edit
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
