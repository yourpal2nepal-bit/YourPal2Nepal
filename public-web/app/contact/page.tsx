import { ContactForm } from "@/components/contact-form";
import { createMetadata, siteConfig } from "@/lib/site";
import { getContactPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Contact",
  description: "Contact YourPal2Nepal for partnerships, launch questions, and collaborations.",
  path: "/contact",
});

export default async function ContactPage() {
  const content = await getContactPageContent();
  const email = String(content.intro.email ?? siteConfig.email);

  return (
    <section className="section">
      <div className="shell split-section">
        <div className="section-heading">
          <p className="eyebrow">{String(content.intro.eyebrow ?? "")}</p>
          <h1>{String(content.intro.headline ?? "")}</h1>
          <p>{String(content.intro.body ?? "")}</p>
        </div>

        <div className="surface-card contact-card">
          <ContactForm />
          <p className="contact-direct">
            Prefer email? <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
