import { getDetailedBookings } from "@/lib/dashboard-data";

export default async function BookingsPage() {
  const response = await getDetailedBookings();
  const rows = response.data ?? [];
  const totalRevenue = rows.reduce(
    (sum, row) => sum + Number(row.total_price ?? 0),
    0
  );

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Bookings</p>
        <h1>All bookings so far</h1>
        <p className="muted">
          This page shows the live booking rows coming from the shared Supabase
          database.
        </p>
      </section>

      <section className="metrics-grid">
        <article className="card metric-card">
          <p className="eyebrow">Booking Rows</p>
          <div className="metric-value">{rows.length}</div>
          <p className="muted">Loaded from the bookings table</p>
        </article>
        <article className="card metric-card">
          <p className="eyebrow">Visible Revenue</p>
          <div className="metric-value">${totalRevenue.toFixed(2)}</div>
          <p className="muted">Sum of the loaded booking rows</p>
        </article>
      </section>

      <section className="card">
        {response.error ? <p className="error-text">{response.error.message}</p> : null}

        {rows.length === 0 ? (
          <div className="empty-state">
            <p>No bookings found yet in the database.</p>
            <p className="muted">
              If you expected bookings here, it likely means there are no rows in
              the shared <code className="inline">bookings</code> table yet.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Experience</th>
                  <th>Date</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.content_type ?? "experience"}</td>
                    <td>{row.experience_title ?? "—"}</td>
                    <td>{row.booking_date ?? "—"}</td>
                    <td>{row.num_people ?? "—"}</td>
                    <td>${Number(row.total_price ?? 0).toFixed(2)}</td>
                    <td>{row.status ?? "—"}</td>
                    <td>
                      {row.payment_status ?? "—"}
                      {row.payment_status === "pending" ? " (test)" : ""}
                    </td>
                    <td>{row.user_id ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
