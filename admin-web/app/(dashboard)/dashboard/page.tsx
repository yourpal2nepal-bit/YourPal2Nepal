import Link from "next/link";
import { getFounderDashboardData } from "@/lib/dashboard-data";

export default async function DashboardPage() {
  const data = await getFounderDashboardData();
  const appMetricLabels = new Set(["Users", "Experiences", "Trainings", "Events", "Communities"]);
  const businessMetricLabels = new Set([
    "Bookings",
    "Test Bookings",
    "Revenue Today",
    "Booked This Month",
    "Revenue This Month",
    "Experience Guests",
    "Event RSVPs This Month",
  ]);

  const appMetrics = data.metrics.filter((metric) => appMetricLabels.has(metric.label));
  const businessMetrics = data.metrics.filter((metric) => businessMetricLabels.has(metric.label));

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Founder Dashboard</p>
        <h1>One place to manage app data, website content, and business metrics</h1>
        <p className="muted">
          Use the sections below: App Content for mobile data, Website Content for public pages,
          and Operations for users, bookings, and setup.
        </p>
      </section>

      <section className="admin-sections-grid">
        <article className="card section-card">
          <p className="eyebrow">App Content</p>
          <h2>Mobile app collections</h2>
          <p className="muted">Experiences, trainings, events, hosts, and communities.</p>
          <div className="quick-links">
            <Link href="/experiences" className="secondary-link">Experiences</Link>
            <Link href="/trainings" className="secondary-link">Trainings</Link>
            <Link href="/events" className="secondary-link">Events</Link>
            <Link href="/hosts" className="secondary-link">Hosts</Link>
            <Link href="/communities" className="secondary-link">Communities</Link>
          </div>
        </article>

        <article className="card section-card">
          <p className="eyebrow">Website Content</p>
          <h2>Public website pages</h2>
          <p className="muted">Landing page, blogs, FAQs, about, contact, and lead inbox.</p>
          <div className="quick-links">
            <Link href="/website/home" className="secondary-link">Home</Link>
            <Link href="/website/experience-creators" className="secondary-link">Experience Creators</Link>
            <Link href="/website/partners" className="secondary-link">Vendors & Partners</Link>
            <Link href="/website/blogs" className="secondary-link">Blogs</Link>
            <Link href="/website/faqs" className="secondary-link">FAQs</Link>
            <Link href="/website/about" className="secondary-link">About</Link>
            <Link href="/website/contact" className="secondary-link">Contact</Link>
            <Link href="/website/waitlist" className="secondary-link">Waitlist</Link>
            <Link href="/website/inbox" className="secondary-link">Inbox</Link>
          </div>
        </article>

        <article className="card section-card">
          <p className="eyebrow">Operations</p>
          <h2>Accounts and bookings</h2>
          <p className="muted">User management, booking logs, and setup checklist.</p>
          <div className="quick-links">
            <Link href="/users" className="secondary-link">Users</Link>
            <Link href="/bookings" className="secondary-link">Bookings</Link>
            <Link href="/setup" className="secondary-link">Setup Guide</Link>
          </div>
        </article>
      </section>

      <section className="card">
        <p className="eyebrow">App Content Metrics</p>
        <h2>Mobile app data health</h2>
      </section>
      <section className="metrics-grid">
        {appMetrics.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href || "/dashboard"}
            className="card metric-card metric-link"
          >
            <p className="eyebrow">{metric.label}</p>
            <div className="metric-value">{metric.value}</div>
            <p className="muted">{metric.help}</p>
          </Link>
        ))}
      </section>

      <section className="card">
        <p className="eyebrow">Business Metrics</p>
        <h2>Bookings, revenue, and RSVPs</h2>
      </section>
      <section className="metrics-grid">
        {businessMetrics.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href || "/dashboard"}
            className="card metric-card metric-link"
          >
            <p className="eyebrow">{metric.label}</p>
            <div className="metric-value">{metric.value}</div>
            <p className="muted">{metric.help}</p>
          </Link>
        ))}
      </section>

      <section className="split-grid">
        <article className="card">
          <p className="eyebrow">Today</p>
          <h2>New users today</h2>
          <div className="list">
            {data.recentUsers.length === 0 ? (
              <p className="muted">No new user rows found for today yet.</p>
            ) : (
              data.recentUsers.map((user) => (
                <div className="list-row" key={user.id}>
                  <div>
                    <strong>
                      {user.first_name || user.last_name
                        ? `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim()
                        : user.username || user.id}
                    </strong>
                    <p className="muted">
                      Type: {user.user_type || "not set"}
                    </p>
                  </div>
                  <div>{user.created_at ? new Date(user.created_at).toLocaleString() : "—"}</div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="card">
          <p className="eyebrow">Recent</p>
          <h2>Bookings</h2>
          <div className="list">
            {data.recentBookings.length === 0 ? (
              <p className="muted">No bookings found yet.</p>
            ) : (
              data.recentBookings.map((booking) => (
                <div className="list-row" key={booking.id}>
                  <div>
                    <strong>{booking.experience_title || "Untitled experience"}</strong>
                    <p className="muted">
                      {(booking.content_type || "experience")} • {booking.num_people ?? 0} guest(s) • {booking.status || "unknown"} • payment: {booking.payment_status || "unknown"}
                    </p>
                  </div>
                  <div>${Number(booking.total_price ?? 0).toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="split-grid">
        <article className="card">
          <p className="eyebrow">This Month</p>
          <h2>Top booked experiences</h2>
          <div className="list">
            {data.topExperiences.length === 0 ? (
              <p className="muted">No experience bookings found for this month yet.</p>
            ) : (
              data.topExperiences.map((item) => (
                <div className="list-row" key={item.title}>
                  <div>
                    <strong>{item.title}</strong>
                    <p className="muted">
                      {item.bookings} booking(s) • {item.guests} guest(s)
                    </p>
                  </div>
                  <div>${item.revenue.toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="card">
          <p className="eyebrow">This Month</p>
          <h2>Top event RSVPs</h2>
          <div className="list">
            {data.topEvents.length === 0 ? (
              <p className="muted">No event RSVPs found for this month yet.</p>
            ) : (
              data.topEvents.map((item) => (
                <div className="list-row" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p className="muted">Event happening this month</p>
                  </div>
                  <div>{item.rsvps} RSVP(s)</div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
