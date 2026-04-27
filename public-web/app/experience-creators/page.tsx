import Link from "next/link";
import { createMetadata } from "@/lib/site";
import { getExperienceCreatorsPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Experience Creators",
  description:
    "Host your own experiences on YourPal2Nepal — from local walks to cultural gatherings.",
  path: "/experience-creators",
});

function asText(value: unknown) {
  return String(value ?? "");
}

function asList(value: unknown) {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

function normalizeCtaHref(value: string) {
  if (!value || value === "/contact") {
    return "/apply/experience-creator";
  }
  return value;
}

export default async function ExperienceCreatorsPage() {
  const content = await getExperienceCreatorsPageContent();
  const hostList = asList(content.whatYouCanHost.items);
  const whyJoinList = asList(content.whyJoin.items);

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
            <p className="eyebrow">What you can host</p>
            <h2>{asText(content.whatYouCanHost.headline)}</h2>
            <ul className="feature-bullet-list">
              {hostList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="surface-card creator-section-card">
            <p className="eyebrow">Why join</p>
            <h2>{asText(content.whyJoin.headline)}</h2>
            <ul className="feature-bullet-list">
              {whyJoinList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="section section-compact">
        <div className="shell creator-page-shell">
          <article className="surface-card creator-simple-card">
            <p className="eyebrow">Keep it simple</p>
            <h2>{asText(content.keepItSimple.headline)}</h2>
            <p>{asText(content.keepItSimple.body)}</p>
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
