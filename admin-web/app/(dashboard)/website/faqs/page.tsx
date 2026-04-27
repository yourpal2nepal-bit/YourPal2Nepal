import Link from "next/link";
import { requireSuperadmin } from "@/lib/auth";
import { getFaqs, getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";
import { StatusBadge } from "@/components/status-badge";

export default async function WebsiteFaqsPage() {
  const access = await requireSuperadmin();
  const { rows: websiteRows, error: websiteError } = await getWebsiteContentSections("website");
  const faqResponse = await getFaqs();
  const faqRows = faqResponse.data ?? [];
  const missingFaqTable =
    faqResponse.error?.message?.includes("public.faqs") ||
    faqResponse.error?.message?.includes("schema cache");

  return (
    <div className="page-stack">
      {websiteError ? (
        <div className="card">
          <p className="error-text">{websiteError}</p>
        </div>
      ) : null}

      <WebsiteContentManager
        actorUserId={access.user.id}
        rows={websiteRows}
        pageKeys={["faq"]}
        eyebrow="Website FAQs"
        title="Manage FAQ page"
        description="Edit the FAQ page intro copy, then manage category-based questions below."
      />

      <section className="card">
        <div className="section-heading">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">FAQs</p>
              <h1>Manage FAQ entries</h1>
            </div>
            <Link href="/website/faqs/new" className="primary-link-button">
              Add FAQ
            </Link>
          </div>
          <p className="muted">
            Bulk upload with SQL or manage each FAQ here. Categories help organize large batches on
            the public FAQ page and in search.
          </p>
        </div>

        {missingFaqTable ? (
          <div className="notice">
            <p className="muted" style={{ margin: 0 }}>
              FAQ table is not available in the Supabase API yet. Run
              <code className="inline"> supabase/sql/032_faqs_foundation.sql </code>
              and then
              <code className="inline"> notify pgrst, &apos;reload schema&apos;; </code>
              in the SQL editor.
            </p>
          </div>
        ) : null}
        {!missingFaqTable && faqResponse.error ? (
          <p className="error-text">{faqResponse.error.message}</p>
        ) : null}

        {faqRows.length > 0 ? (
          <div className="notice" style={{ marginBottom: 20 }}>
            <p className="muted" style={{ margin: 0 }}>
              Categories in use:{" "}
              {Array.from(
                new Set(faqRows.map((row: any) => row.category).filter(Boolean))
              ).join(", ")}
            </p>
          </div>
        ) : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>Category</th>
                <th>Featured</th>
                <th>Order</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {faqRows.length === 0 && !faqResponse.error ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No FAQs yet. Add your first FAQ or bulk import them in Supabase.
                  </td>
                </tr>
              ) : null}
              {faqRows.map((row: any) => (
                <tr key={row.id}>
                  <td>{row.question ?? "—"}</td>
                  <td>{row.category ?? "—"}</td>
                  <td>{row.is_featured ? "Yes" : "No"}</td>
                  <td>{row.sort_order ?? "—"}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>
                    <Link href={`/website/faqs/${row.id}`} className="secondary-link">
                      Edit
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
