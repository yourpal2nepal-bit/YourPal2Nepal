import Link from "next/link";
import { createMetadata } from "@/lib/site";
import { getPartnersPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Vendors & Partners",
  description:
    "Partner with YourPal2Nepal to showcase tours, treks, trainings, and services to the right audience.",
  path: "/partners",
});

function asText(value: unknown) {
  return String(value ?? "");
}

function asList(value: unknown) {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

function normalizeCtaHref(value: string) {
  if (!value || value === "/contact") {
    return "/apply/vendor-partner";
  }
  return value;
}

export default async function PartnersPage() {
  const content = await getPartnersPageContent();
  const whyPartner = asList(content.whyPartner.items);
  const listables = asList(content.whatYouCanList.items);
  const focus = asList(content.platformDifference.items);

  return (
    <div className="page-stack-site">
      <section className="section section-compact">
        <div className="shell creator-page-shell creator-hero">
          <div className="section-heading">
            <p className="eyebrow">{asText(content.hero.eyebrow)}</p>
            <h1>{asText(content.hero.headline)}</h1>
            <p>{asText(content.hero.subtext)}</p>
          </div>
        </div>
      </section>

      <section className="section section-soft section-compact">
        <div className="shell creator-page-shell creator-section-grid">
          <article className="surface-card creator-section-card">
            <p className="eyebrow">Why partner</p>
            <h2>{asText(content.whyPartner.headline)}</h2>
            <ul className="feature-bullet-list">
              {whyPartner.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="surface-card creator-section-card">
            <p className="eyebrow">What you can list</p>
            <h2>{asText(content.whatYouCanList.headline)}</h2>
            <ul className="feature-bullet-list">
              {listables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="section section-compact">
        <div className="shell creator-page-shell">
          <article className="surface-card creator-simple-card">
            <p className="eyebrow">Different approach</p>
            <h2>{asText(content.platformDifference.headline)}</h2>
            <p>{asText(content.platformDifference.body)}</p>
            <ul className="feature-bullet-list">
              {focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="creator-cta-wrap">
              <Link className="primary-button" href={normalizeCtaHref(asText(content.cta.cta_href))}>
                {asText(content.cta.cta_label)}
              </Link>
              <p className="muted-note">{asText(content.cta.subtext)}</p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
