"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost } from "@/lib/blog";
import { LoadingScreen } from "@/components/loading-screen";
import type { HomepageContent } from "@/lib/website-content";

type HomePageShellProps = {
  featuredPosts: BlogPost[];
  content: HomepageContent;
  initialShowLoading: boolean;
  loadingVariant?: "brand" | "light";
};

function AppleBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="store-badge-icon">
      <path
        d="M15.2 3.2c-.8.9-1.3 2-1.2 3.2 1.1.1 2.3-.5 3.1-1.4.8-.8 1.3-2 1.2-3.1-1.2 0-2.3.5-3.1 1.3Zm3.1 9.1c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.7-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.2-1.6 2.7-.4 6.8 1.2 9 0 .9 1.4 2.7 2.8 2.6 1.3-.1 1.8-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.3-1.3 2.8-2.2.6-.9.8-1.8.8-1.8-.1 0-2.9-1.1-2.9-4.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PlayBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="store-badge-icon">
      <path d="M4.6 3.8c-.3.3-.6.8-.6 1.6v13.1c0 .8.3 1.3.6 1.6l9.4-8.2L4.6 3.8Z" fill="#34A853" />
      <path d="m16.9 14.7-2.9-2.6 2.9-2.5 3.5 2c1 .6 1 .9 0 1.5l-3.5 1.6Z" fill="#FBBC04" />
      <path d="M4.6 20.1c.4.4 1 .4 1.8 0l10.5-5.4-2.9-2.6-9.4 8Z" fill="#EA4335" />
      <path d="m4.6 3.8 9.4 8.1 2.9-2.5L6.4 4c-.8-.4-1.4-.4-1.8-.1Z" fill="#4285F4" />
    </svg>
  );
}

function getText(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function getList(value: string | string[] | undefined) {
  return Array.isArray(value) ? value : [];
}

function normalizeCreatorsHref(value: string) {
  if (!value || value === "/experience-creators") {
    return "/apply/experience-creator";
  }
  return value;
}

function normalizeVendorsHref(value: string) {
  if (!value || value === "/partners") {
    return "/apply/vendor-partner";
  }
  return value;
}

function getAudienceLabel(label: string) {
  return label === "Returnees" ? "Nepali diaspora" : label;
}

export function HomePageShell({
  featuredPosts,
  content,
  initialShowLoading,
  loadingVariant = "brand",
}: HomePageShellProps) {
  const [isLoadingVisible, setIsLoadingVisible] = useState(initialShowLoading);
  const [isLoadingExiting, setIsLoadingExiting] = useState(false);

  const audienceTypes = getList(content.identityStrip.items);
  const problemPoints = getList(content.problem.bullets);
  const differenceBullets = getList(content.differentiation.bullets);
  const features = [
    {
      emoji: "△",
      label: getText(content.solution.card_1_label),
      title: getText(content.solution.card_1_title),
      description: getText(content.solution.card_1_description),
    },
    {
      emoji: "○",
      label: getText(content.solution.card_2_label),
      title: getText(content.solution.card_2_title),
      description: getText(content.solution.card_2_description),
    },
    {
      emoji: "✦",
      label: getText(content.solution.card_3_label),
      title: getText(content.solution.card_3_title),
      description: getText(content.solution.card_3_description),
    },
  ];
  const steps = [
    {
      number: getText(content.howItWorks.step_1_number),
      title: getText(content.howItWorks.step_1_title),
    },
    {
      number: getText(content.howItWorks.step_2_number),
      title: getText(content.howItWorks.step_2_title),
    },
    {
      number: getText(content.howItWorks.step_3_number),
      title: getText(content.howItWorks.step_3_title),
    },
  ];

  useEffect(() => {
    if (!initialShowLoading) {
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setIsLoadingExiting(true);
      document.cookie = "ypn_launch_seen=1; path=/; max-age=86400";
    }, 1700);

    const removeTimer = window.setTimeout(() => {
      setIsLoadingVisible(false);
    }, 2200);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, [initialShowLoading]);

  return (
    <div className={`home-launch-shell ${isLoadingVisible ? "home-launch-shell-locked" : ""}`}>
      {isLoadingVisible ? (
        <LoadingScreen
          phase={isLoadingExiting ? "exiting" : "entering"}
          variant={loadingVariant}
        />
      ) : null}

      <div
        className={`home-launch-content ${
          isLoadingVisible ? "home-launch-content-hidden" : "home-launch-content-visible"
        }`}
      >
        <section className="hero-section hero-section-conversion">
          <div className="shell hero-grid hero-grid-conversion">
            <div className="hero-copy">
              <h1>{getText(content.hero.headline)}</h1>
              <p className="hero-description">{getText(content.hero.description)}</p>

              <div className="hero-actions">
                <Link className="primary-button" href={getText(content.hero.primary_cta_href) || "/waitlist"}>
                  {getText(content.hero.primary_cta_label)}
                </Link>
                <a
                  className="secondary-button"
                  href={getText(content.hero.secondary_cta_href) || "#identity-strip"}
                >
                  {getText(content.hero.secondary_cta_label)}
                </a>
              </div>

              <p className="hero-microproof">{getText(content.hero.trust_line)}</p>

              <div className="hero-store-row hero-store-row-inline" aria-label="App launch platforms">
                <div className="store-badge store-badge-platform">
                  <AppleBadgeIcon />
                  <div className="store-badge-copy">
                    <span>Coming soon to</span>
                    <strong>App Store</strong>
                  </div>
                </div>
                <div className="store-badge store-badge-platform">
                  <PlayBadgeIcon />
                  <div className="store-badge-copy">
                    <span>Coming soon to</span>
                    <strong>Google Play</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-side-stack">
              <div className="hero-visual-card">
                <div className="hero-visual-frame">
                  <Image
                    src={getText(content.heroVisual.image_url)}
                    alt={getText(content.heroVisual.image_alt)}
                    fill
                    className="hero-visual-image"
                    priority
                  />
                </div>

                <div className="hero-visual-meta">
                  <p className="preview-meta">{getText(content.heroVisual.eyebrow)}</p>
                  <h3>{getText(content.heroVisual.headline)}</h3>
                  <p>{getText(content.heroVisual.description)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-tight" id="identity-strip">
          <div className="shell">
            <div className="identity-strip">
              <span className="identity-strip-label">{getText(content.identityStrip.label)}</span>
              {audienceTypes.map((item) => (
                <span key={item} className="identity-pill">
                  {getAudienceLabel(item)}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell split-section problem-section-grid">
            <div className="section-heading section-heading-compact">
              <p className="eyebrow">{getText(content.problem.eyebrow)}</p>
              <h2>{getText(content.problem.headline)}</h2>
            </div>

            <div className="problem-minimal-card">
              <ul className="problem-bullet-list">
                {problemPoints.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="problem-closing-line">{getText(content.problem.closing)}</p>
            </div>
          </div>
        </section>

        <section className="section section-soft">
          <div className="shell">
            <div className="feature-header">
              <div className="section-heading section-heading-compact">
                <p className="eyebrow">{getText(content.solution.eyebrow)}</p>
                <h2>{getText(content.solution.headline)}</h2>
              </div>
              <p className="feature-header-copy">{getText(content.solution.subtext)}</p>
            </div>

            <div className="feature-grid-varied">
              {features.map((feature, index) => (
                <article
                  key={feature.label}
                  className={`feature-card feature-card-${index === 1 ? "accent" : "default"}`}
                >
                  <div className="feature-icon-wrap" aria-hidden="true">
                    <span>{feature.emoji}</span>
                  </div>
                  <p className="preview-meta">{feature.label}</p>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell difference-panel">
            <div className="difference-intro">
              <p className="eyebrow">{getText(content.differentiation.eyebrow)}</p>
              <h2>{getText(content.differentiation.headline)}</h2>
              <p>{getText(content.differentiation.body)}</p>
            </div>

            <div className="difference-list difference-list-single">
              {differenceBullets.map((item) => (
                <div key={item} className="difference-item">
                  <span className="difference-marker" />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-soft">
          <div className="shell founder-story-grid">
            <div className="founder-story-card">
              <p className="eyebrow">{getText(content.founderPreview.eyebrow)}</p>
              <h2>{getText(content.founderPreview.headline)}</h2>
              <p>{getText(content.founderPreview.intro)}</p>
            </div>

            <div className="founder-story-copy">
              <p>{getText(content.founderPreview.line_1)}</p>
              <p>{getText(content.founderPreview.line_2)}</p>
              <p>{getText(content.founderPreview.line_3)}</p>
              <Link
                className="text-link-brand"
                href={getText(content.founderPreview.link_href) || "/about"}
              >
                {getText(content.founderPreview.link_label)}
              </Link>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <div className="section-heading section-heading-centered">
              <p className="eyebrow">{getText(content.howItWorks.eyebrow)}</p>
              <h2>{getText(content.howItWorks.headline)}</h2>
            </div>

            <div className="steps-row">
              {steps.map((step) => (
                <div key={step.number} className="step-card">
                  <span className="step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-soft">
          <div className="shell early-access-banner">
            <div>
              <p className="eyebrow">{getText(content.earlyWave.eyebrow)}</p>
              <h2>{getText(content.earlyWave.headline)}</h2>
              <p>{getText(content.earlyWave.body)}</p>
            </div>

            <div className="early-access-actions">
              <Link className="primary-button" href={getText(content.earlyWave.cta_href) || "/waitlist"}>
                {getText(content.earlyWave.cta_label)}
              </Link>
              <p className="early-access-note">{getText(content.earlyWave.note)}</p>
            </div>
          </div>
        </section>

        <section className="section" id="blog-preview">
          <div className="shell split-section blog-preview-section">
            <div className="section-heading section-heading-compact">
              <p className="eyebrow">{getText(content.finalCta.eyebrow)}</p>
              <h2>{getText(content.finalCta.headline)}</h2>
              <p>{getText(content.finalCta.body)}</p>
              <div className="hero-actions">
                <Link className="primary-button" href={getText(content.finalCta.primary_cta_href) || "/waitlist"}>
                  {getText(content.finalCta.primary_cta_label)}
                </Link>
                <Link className="secondary-button" href={getText(content.finalCta.secondary_cta_href) || "/blog"}>
                  {getText(content.finalCta.secondary_cta_label)}
                </Link>
              </div>
            </div>

            <div className="blog-preview-list">
              {featuredPosts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-preview-card">
                  <div className="blog-preview-card-image">
                    <Image
                      src={post.coverImageUrl || "/images/nepal/nepal-hero-placeholder.svg"}
                      alt={post.coverImageAlt || post.title}
                      fill
                      className="blog-preview-card-image-media"
                    />
                  </div>
                  <p className="preview-meta">
                    {post.category} · {post.readTime}
                  </p>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <div className="host-vendor-section">
              <div className="section-heading section-heading-compact host-vendor-heading">
                <p className="eyebrow">{getText(content.hostsCreators.section_title)}</p>
                <h2>{getText(content.hostsCreators.headline)}</h2>
                <p>{getText(content.hostsCreators.subtext)}</p>
              </div>

              <div className="host-vendor-grid">
                <article className="surface-card host-vendor-card">
                  <p className="preview-meta">For Experience Creators</p>
                  <h3>{getText(content.hostsCreators.creators_title)}</h3>
                  <p>{getText(content.hostsCreators.creators_body)}</p>
                  <Link
                    className="primary-button"
                    href={normalizeCreatorsHref(getText(content.hostsCreators.creators_cta_href))}
                  >
                    {getText(content.hostsCreators.creators_cta_label)}
                  </Link>
                </article>

                <article className="surface-card host-vendor-card">
                  <p className="preview-meta">For Vendors / Companies</p>
                  <h3>{getText(content.hostsCreators.vendors_title)}</h3>
                  <p>{getText(content.hostsCreators.vendors_body)}</p>
                  <Link
                    className="secondary-button"
                    href={normalizeVendorsHref(getText(content.hostsCreators.vendors_cta_href))}
                  >
                    {getText(content.hostsCreators.vendors_cta_label)}
                  </Link>
                </article>
              </div>

              <p className="host-vendor-trust-line">{getText(content.hostsCreators.trust_line)}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
