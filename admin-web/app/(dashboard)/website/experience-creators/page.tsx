import { requireSuperadmin } from "@/lib/auth";
import { getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";

export default async function WebsiteExperienceCreatorsPage() {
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
        pageKeys={["experience_creators"]}
        eyebrow="Website Experience Creators"
        title="Manage experience creators page"
        description="Edit the hero, host examples, benefits, support copy, and CTA for the Experience Creators page."
      />
    </div>
  );
}
