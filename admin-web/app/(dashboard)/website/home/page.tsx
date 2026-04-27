import { requireSuperadmin } from "@/lib/auth";
import { getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";

export default async function WebsiteHomePage() {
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
        pageKeys={["homepage"]}
        eyebrow="Website Home"
        title="Manage homepage content"
        description="Edit the homepage hero, image block, CTA copy, feature sections, and launch messaging."
      />
    </div>
  );
}
