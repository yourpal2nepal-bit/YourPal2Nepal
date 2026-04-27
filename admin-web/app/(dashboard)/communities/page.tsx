import { getTableRows } from "@/lib/dashboard-data";
import { requireSignedInUser } from "@/lib/auth";
import { StatusBadge } from "@/components/status-badge";
import { createClient } from "@/lib/supabase/server";

export default async function CommunitiesPage() {
  const access = await requireSignedInUser();
  const isSuperadmin = access.roles.includes("superadmin");
  const response = await getTableRows("communities");
  const rows = response.data ?? [];
  const supabase = await createClient();
  const { data: joinClickRows } = await supabase
    .from("community_join_clicks")
    .select("community_id");
  const clickCounts = new Map<string, number>();
  for (const row of joinClickRows ?? []) {
    const communityId = String((row as any).community_id ?? "");
    if (!communityId) continue;
    clickCounts.set(communityId, (clickCounts.get(communityId) ?? 0) + 1);
  }

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Live Supabase Data</p>
            <h1>Communities</h1>
          </div>
          {isSuperadmin ? (
            <a href="/communities/new" className="primary-link-button">
              Add New Community
            </a>
          ) : null}
        </div>
        <p className="muted">
          These community rows are already connected to the mobile app. Open one
          to edit it.
        </p>
      </div>

      {response.error ? <p className="error-text">{response.error.message}</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Emoji</th>
              <th>Members</th>
              <th>Join Clicks</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any) => (
              <tr key={row.id}>
                <td>{row.name ?? "—"}</td>
                <td>{row.category ?? "—"}</td>
                <td>{row.emoji ?? "—"}</td>
                <td>
                  {isSuperadmin ? (
                    <a href={`/communities/${row.id}/engagement`} className="secondary-link">
                      {row.member_count ?? 0}
                    </a>
                  ) : (
                    <>{row.member_count ?? 0}</>
                  )}
                </td>
                <td>
                  {isSuperadmin ? (
                    <a href={`/communities/${row.id}/engagement`} className="secondary-link">
                      {clickCounts.get(String(row.id)) ?? 0}
                    </a>
                  ) : (
                    <>{clickCounts.get(String(row.id)) ?? 0}</>
                  )}
                </td>
                <td><StatusBadge status={row.status} /></td>
                <td>
                  <a href={`/communities/${row.id}`} className="secondary-link">
                    Edit
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
