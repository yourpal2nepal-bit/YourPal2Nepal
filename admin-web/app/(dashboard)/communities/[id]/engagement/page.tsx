import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Params = Promise<{ id: string }>;

export default async function CommunityEngagementPage({ params }: { params: Params }) {
  const { id } = await params;
  await requireSuperadmin();
  const supabase = await createClient();

  const [communityRes, membersRes, clicksRes] = await Promise.all([
    supabase
      .from("communities")
      .select("id, name, member_count")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("community_members")
      .select("user_id")
      .eq("community_id", id),
    supabase
      .from("community_join_clicks")
      .select("id, user_id, source, clicked_at")
      .eq("community_id", id)
      .order("clicked_at", { ascending: false }),
  ]);

  const memberIds = new Set<string>((membersRes.data ?? []).map((row: any) => String(row.user_id)));
  const clickUserIds = new Set<string>(
    (clicksRes.data ?? [])
      .map((row: any) => String(row.user_id ?? ""))
      .filter((userId) => userId.length > 0)
  );

  const allUserIds = [...new Set([...memberIds, ...clickUserIds])];
  const { data: users } =
    allUserIds.length > 0
      ? await supabase
          .from("users")
          .select("id, first_name, last_name, username")
          .in("id", allUserIds)
      : { data: [] as any[] };

  const userMap = new Map<string, any>((users ?? []).map((user: any) => [String(user.id), user]));

  const clicksByUser = new Map<string, number>();
  for (const row of clicksRes.data ?? []) {
    const key = String((row as any).user_id ?? "");
    if (!key) continue;
    clicksByUser.set(key, (clicksByUser.get(key) ?? 0) + 1);
  }

  const memberRows = [...memberIds].map((userId) => ({
    userId,
    profile: userMap.get(userId),
    clickCount: clicksByUser.get(userId) ?? 0,
  }));

  const clickRows = (clicksRes.data ?? []).map((row: any) => ({
    id: String(row.id),
    userId: String(row.user_id ?? ""),
    source: String(row.source ?? "unknown"),
    clickedAt: String(row.clicked_at ?? ""),
    profile: userMap.get(String(row.user_id ?? "")),
  }));

  const totalMembers = memberRows.length;
  const totalJoinClicks = clickRows.length;

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Community Analytics</p>
        <h1>{communityRes.data?.name || "Community"}</h1>
        <p className="muted">
          Compare total join clicks vs actual community members.
        </p>
        <p className="muted">
          Current DB member_count: <strong>{communityRes.data?.member_count ?? 0}</strong> · Joined users:{" "}
          <strong>{totalMembers}</strong> · Join clicks tracked: <strong>{totalJoinClicks}</strong>
        </p>
      </section>

      {communityRes.error ? <p className="error-text">{communityRes.error.message}</p> : null}
      {membersRes.error ? <p className="error-text">{membersRes.error.message}</p> : null}
      {clicksRes.error ? <p className="error-text">{clicksRes.error.message}</p> : null}

      <section className="card">
        <h2>Joined Members</h2>
        <p className="muted">People currently in this community and how many join clicks they made.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>User ID</th>
                <th>Join Clicks</th>
              </tr>
            </thead>
            <tbody>
              {memberRows.length === 0 ? (
                <tr>
                  <td colSpan={4}>No members found yet.</td>
                </tr>
              ) : (
                memberRows.map((row) => (
                  <tr key={row.userId}>
                    <td>
                      {row.profile
                        ? `${row.profile.first_name || ""} ${row.profile.last_name || ""}`.trim() || "—"
                        : "—"}
                    </td>
                    <td>{row.profile?.username ?? "—"}</td>
                    <td><code className="inline">{row.userId}</code></td>
                    <td>{row.clickCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Join Click Events</h2>
        <p className="muted">Every time someone clicked Join.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Clicked At</th>
                <th>Name</th>
                <th>Username</th>
                <th>Source</th>
                <th>User ID</th>
              </tr>
            </thead>
            <tbody>
              {clickRows.length === 0 ? (
                <tr>
                  <td colSpan={5}>No join clicks tracked yet.</td>
                </tr>
              ) : (
                clickRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.clickedAt ? new Date(row.clickedAt).toLocaleString() : "—"}</td>
                    <td>
                      {row.profile
                        ? `${row.profile.first_name || ""} ${row.profile.last_name || ""}`.trim() || "—"
                        : "—"}
                    </td>
                    <td>{row.profile?.username ?? "—"}</td>
                    <td>{row.source}</td>
                    <td>{row.userId ? <code className="inline">{row.userId}</code> : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <a href="/communities" className="secondary-link">
          Back to Communities
        </a>
      </section>
    </div>
  );
}
