import { requireSignedInUser } from "@/lib/auth";
import { getWebsiteLeads } from "@/lib/dashboard-data";
import Link from "next/link";

export default async function WebsiteInboxPage() {
  await requireSignedInUser();
  const { waitlist, contact, creatorApplications, vendorApplications } = await getWebsiteLeads();
  const waitlistRows = waitlist.data ?? [];
  const contactRows = contact.data ?? [];
  const creatorRows = creatorApplications.data ?? [];
  const vendorRows = vendorApplications.data ?? [];
  const missingLeadsTables =
    waitlist.error?.message?.includes("waitlist_signups") ||
    contact.error?.message?.includes("contact_inquiries") ||
    creatorApplications.error?.message?.includes("experience_creator_applications") ||
    vendorApplications.error?.message?.includes("vendor_partner_applications") ||
    waitlist.error?.message?.includes("schema cache") ||
    contact.error?.message?.includes("schema cache") ||
    creatorApplications.error?.message?.includes("schema cache") ||
    vendorApplications.error?.message?.includes("schema cache");

  return (
    <div className="page-stack">
      {missingLeadsTables ? (
        <section className="card">
          <div className="notice">
            <p className="muted" style={{ margin: 0 }}>
              Website leads tables are not ready in Supabase yet. Run
              <code className="inline"> supabase/sql/026_public_leads_foundation.sql </code>
              , <code className="inline">supabase/sql/041_host_vendor_applications_foundation.sql</code>
              and then
              <code className="inline"> notify pgrst, &apos;reload schema&apos;; </code>
              in the SQL editor.
            </p>
          </div>
        </section>
      ) : null}

      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website inbox</p>
          <h1>Waitlist signups</h1>
          <p className="muted">These are leads submitted from the public website waitlist form.</p>
        </div>

        {!missingLeadsTables && waitlist.error ? <p className="error-text">{waitlist.error.message}</p> : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Audience</th>
                <th>Source</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {waitlistRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    No waitlist signups yet.
                  </td>
                </tr>
              ) : null}
              {waitlistRows.map((row: any) => (
                <tr key={row.id}>
                  <td>{row.full_name ?? "—"}</td>
                  <td>{row.email ?? "—"}</td>
                  <td>{row.audience_type ?? "—"}</td>
                  <td>{row.source ?? "—"}</td>
                  <td>{row.created_at ? String(row.created_at).slice(0, 16).replace("T", " ") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website inbox</p>
          <h1>Contact messages</h1>
          <p className="muted">These are messages submitted from the public website contact form.</p>
        </div>

        {!missingLeadsTables && contact.error ? <p className="error-text">{contact.error.message}</p> : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Message</th>
                <th>Source</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {contactRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    No contact messages yet.
                  </td>
                </tr>
              ) : null}
              {contactRows.map((row: any) => (
                <tr key={row.id}>
                  <td>{row.name ?? "—"}</td>
                  <td>{row.email ?? "—"}</td>
                  <td style={{ maxWidth: 420 }}>{row.message ?? "—"}</td>
                  <td>{row.source ?? "—"}</td>
                  <td>{row.created_at ? String(row.created_at).slice(0, 16).replace("T", " ") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website inbox</p>
          <h1>Experience creator applications</h1>
          <p className="muted">These are applications submitted from the Start Hosting form.</p>
        </div>

        {!missingLeadsTables && creatorApplications.error ? (
          <p className="error-text">{creatorApplications.error.message}</p>
        ) : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Experience idea</th>
                <th>Audience</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {creatorRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No creator applications yet.
                  </td>
                </tr>
              ) : null}
              {creatorRows.map((row: any) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/website/inbox/creators/${row.id}`} className="row-primary-link">
                      {row.full_name ?? "—"}
                    </Link>
                  </td>
                  <td>{row.email ?? "—"}</td>
                  <td>{row.phone ?? "—"}</td>
                  <td style={{ maxWidth: 280 }}>{row.experience_title ?? "—"}</td>
                  <td>{row.audience ?? "—"}</td>
                  <td>{row.status ?? "new"}</td>
                  <td>{row.created_at ? String(row.created_at).slice(0, 16).replace("T", " ") : "—"}</td>
                  <td>
                    <Link href={`/website/inbox/creators/${row.id}`} className="secondary-link">
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website inbox</p>
          <h1>Vendor / partner applications</h1>
          <p className="muted">These are applications submitted from the Partner with us form.</p>
        </div>

        {!missingLeadsTables && vendorApplications.error ? (
          <p className="error-text">{vendorApplications.error.message}</p>
        ) : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Location</th>
                <th>Types</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {vendorRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No vendor applications yet.
                  </td>
                </tr>
              ) : null}
              {vendorRows.map((row: any) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/website/inbox/vendors/${row.id}`} className="row-primary-link">
                      {row.company_name ?? "—"}
                    </Link>
                  </td>
                  <td>{row.contact_person ?? "—"}</td>
                  <td>{row.email ?? "—"}</td>
                  <td>{row.location ?? "—"}</td>
                  <td style={{ maxWidth: 280 }}>
                    {Array.isArray(row.experience_types) ? row.experience_types.join(", ") : "—"}
                  </td>
                  <td>{row.status ?? "new"}</td>
                  <td>{row.created_at ? String(row.created_at).slice(0, 16).replace("T", " ") : "—"}</td>
                  <td>
                    <Link href={`/website/inbox/vendors/${row.id}`} className="secondary-link">
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
