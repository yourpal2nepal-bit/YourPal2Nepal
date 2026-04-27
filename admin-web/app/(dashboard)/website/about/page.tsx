import { requireSuperadmin } from "@/lib/auth";
import { getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";

export default async function WebsiteAboutPage() {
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
        pageKeys={["about"]}
        eyebrow="Website About"
        title="Manage about page content"
        description="Edit the about page intro and founder-story cards shown on the public website."
      />
    </div>
  );
}
