import { ExperienceCreatorApplicationForm } from "@/components/experience-creator-application-form";
import { createMetadata } from "@/lib/site";

export const metadata = createMetadata({
  title: "Apply to host an experience",
  description: "Apply as an early experience creator with YourPal2Nepal.",
  path: "/apply/experience-creator",
});

export default function ApplyExperienceCreatorPage() {
  return (
    <section className="section">
      <div className="shell application-page-shell">
        <div className="application-page-intro">
          <p className="eyebrow">Experience Creator Application</p>
          <h1>Apply to host an experience</h1>
          <p>
            We’re onboarding a small group of early hosts.
            {"\n"}
            If you have something unique to share — we’d love to hear about it.
          </p>
        </div>

        <article className="surface-card application-card">
          <ExperienceCreatorApplicationForm />
          <p className="application-footer-note">
            We’ll review and get back to you personally.
            {"\n"}
            We’re starting small to keep quality high.
          </p>
        </article>
      </div>
    </section>
  );
}
