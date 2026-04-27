import { requireSuperadmin } from "@/lib/auth";
import { getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";

export default async function WebsiteContactPage() {
  const access = await requireSuperadmin();
  const { rows, error } = await getWebsiteContentSections("website");

  return (
    <div className="page-stack">
      {error ? (
        <div className="card">
          <p className="error-text">{error}</p>
        </div>
      ) : null}

      <WebsiteContentManager
        actorUserId={access.user.id}
        rows={rows}
        pageKeys={["contact"]}
        eyebrow="Website Contact"
        title="Manage contact page content"
        description="Edit the contact page heading, body copy, and direct email shown on the public website."
      />
    </div>
  );
}
