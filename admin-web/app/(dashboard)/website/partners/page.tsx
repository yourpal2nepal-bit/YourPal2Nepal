import { requireSuperadmin } from "@/lib/auth";
import { getWebsiteContentSections } from "@/lib/dashboard-data";
import { WebsiteContentManager } from "@/components/website-content-manager";

export default async function WebsitePartnersPage() {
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
        pageKeys={["partners"]}
        eyebrow="Website Vendors & Partners"
        title="Manage vendors and partners page"
        description="Edit partner positioning, listable offerings, platform difference, and CTA for vendors."
      />
    </div>
  );
}
