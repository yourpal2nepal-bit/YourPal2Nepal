import Link from "next/link";
import { requireSuperadmin } from "@/lib/auth";
import { getBlogPosts, getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";
import { StatusBadge } from "@/components/status-badge";

export default async function WebsiteBlogsPage() {
  const access = await requireSuperadmin();
  const { rows: websiteRows, error: websiteError } = await getWebsiteContentSections("website");
  const blogResponse = await getBlogPosts();
  const blogRows = blogResponse.data ?? [];
  const missingBlogTable =
    blogResponse.error?.message?.includes("public.blog_posts") ||
    blogResponse.error?.message?.includes("schema cache");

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
        pageKeys={["blog"]}
        eyebrow="Website Blogs"
        title="Manage blog landing page"
        description="Edit the blog intro copy and categories shown on the public website."
      />

      <section className="card">
        <div className="section-heading">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">Blog posts</p>
              <h1>Manage articles</h1>
            </div>
            <Link href="/website/blogs/new" className="primary-link-button">
              Add New Blog
            </Link>
          </div>
          <p className="muted">
            Create and publish blog posts for the public website. Each post supports a cover image
            URL, excerpt, and multi-paragraph content.
          </p>
        </div>

        {missingBlogTable ? (
          <div className="notice">
            <p className="muted" style={{ margin: 0 }}>
              Blog posts table is not available in the Supabase API yet. Run
              <code className="inline"> supabase/sql/025_blog_posts_foundation.sql </code>
              and then
              <code className="inline"> notify pgrst, &apos;reload schema&apos;; </code>
              in the SQL editor.
            </p>
          </div>
        ) : null}
        {!missingBlogTable && blogResponse.error ? (
          <p className="error-text">{blogResponse.error.message}</p>
        ) : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Category</th>
                <th>Status</th>
                <th>Published</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {blogRows.length === 0 && !blogResponse.error ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No blog posts yet. Add your first article to get started.
                  </td>
                </tr>
              ) : null}
              {blogRows.map((row: any) => (
                <tr key={row.id}>
                  <td>{row.title ?? "—"}</td>
                  <td>{row.slug ?? "—"}</td>
                  <td>{row.category ?? "—"}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>{row.published_at ? String(row.published_at).slice(0, 10) : "—"}</td>
                  <td>
                    <Link href={`/website/blogs/${row.id}`} className="secondary-link">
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
