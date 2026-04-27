import { WaitlistForm } from "@/components/waitlist-form";
import { createMetadata } from "@/lib/site";
import { getWaitlistPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Waitlist",
  description: "Get early access to a better way to experience Nepal.",
  path: "/waitlist",
});

export default async function WaitlistPage() {
  const content = await getWaitlistPageContent();
  const benefits = Array.isArray(content.intro.benefits) ? content.intro.benefits : [];

  return (
    <section className="section">
      <div className="shell split-section waitlist-page-grid">
        <div className="section-heading">
          <p className="eyebrow">{String(content.intro.eyebrow ?? "")}</p>
          <h1>{String(content.intro.headline ?? "")}</h1>
          <p>{String(content.intro.body ?? "")}</p>

          <div className="benefit-list">
            {benefits.map((item) => (
              <div key={item} className="benefit-item">
                {item}
              </div>
            ))}
          </div>

          <p className="waitlist-support-copy">{String(content.intro.support_text ?? "")}</p>
        </div>

        <div className="surface-card waitlist-card">
          <WaitlistForm buttonLabel="Join waitlist" />
        </div>
      </div>
    </section>
  );
}
