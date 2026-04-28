"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { BlogPost } from "@/lib/blog";
import { LoadingScreen } from "@/components/loading-screen";
import { WaitlistForm } from "@/components/waitlist-form";
import type { HomepageContent } from "@/lib/website-content";

type HomePageShellProps = {
  featuredPosts: BlogPost[];
  content: HomepageContent;
  initialShowLoading: boolean;
  loadingVariant?: "brand" | "light";
};

function getText(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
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

const comingCards = [
  {
    title: "Experiences",
    body: "Book curated local experiences with real people across Nepal.",
    href: "/waitlist",
  },
  {
    title: "Events",
    body: "See what is happening soon, from social meetups to focused sessions.",
    href: "/waitlist",
  },
  {
    title: "Communities",
    body: "Find your people by interest, city, and vibe. Stay connected after arrival.",
    href: "/waitlist",
  },
] as const;

export function HomePageShell({
  featuredPosts,
  content,
  initialShowLoading,
  loadingVariant = "brand",
}: HomePageShellProps) {
  const [isLoadingVisible, setIsLoadingVisible] = useState(initialShowLoading);
  const [isLoadingExiting, setIsLoadingExiting] = useState(false);

  useEffect(() => {
    if (!initialShowLoading) {
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setIsLoadingExiting(true);
      document.cookie = "ypn_launch_seen=1; path=/; max-age=86400";
    }, 1600);

    const removeTimer = window.setTimeout(() => {
      setIsLoadingVisible(false);
    }, 2100);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, [initialShowLoading]);

  return (
    <div className={`home-launch-shell ${isLoadingVisible ? "home-launch-shell-locked" : ""}`}>
      {isLoadingVisible ? (
        <LoadingScreen phase={isLoadingExiting ? "exiting" : "entering"} variant={loadingVariant} />
      ) : null}

      <div
        className={`home-launch-content ${
          isLoadingVisible ? "home-launch-content-hidden" : "home-launch-content-visible"
        }`}
      >
        <section className="brand-hero">
          <div className="shell brand-hero-grid">
            <div className="brand-hero-copy">
              <p className="eyebrow">YourPal2Nepal</p>
              <h1>Find your people in Nepal.</h1>
              <p className="brand-hero-subcopy">
                Discover experiences, events, and communities that help you feel connected, not just informed.
              </p>

              <div className="brand-hero-actions">
                <Link className="primary-button" href="/waitlist">
                  Join the waitlist
                </Link>
                <a className="secondary-button" href="#whats-coming">
                  See what&apos;s coming
                </a>
              </div>

              <p className="brand-store-line">Coming soon to App Store and Google Play</p>
            </div>

            <article className="brand-hero-visual">
              <div className="brand-hero-image-wrap">
                <Image
                  src={getText(content.heroVisual.image_url) || "/images/nepal/nepal-hero-placeholder.svg"}
                  alt={getText(content.heroVisual.image_alt) || "YourPal2Nepal community preview"}
                  fill
                  priority
                  className="brand-hero-image"
                />
              </div>
              <div className="brand-hero-visual-copy">
                <p className="preview-meta">{getText(content.heroVisual.eyebrow) || "Community-first"}</p>
                <h3>{getText(content.heroVisual.headline) || "Travel with people, not just plans."}</h3>
                <p>
                  {getText(content.heroVisual.description) ||
                    "A calmer way to discover Nepal through trusted local experiences and communities."}
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="brand-section" id="waitlist">
          <div className="shell">
            <article className="brand-waitlist-card">
              <div className="brand-waitlist-heading">
                <p className="eyebrow">Early access</p>
                <h2>Get invited first.</h2>
                <p>Join the first wave of travelers, expats, and locals shaping this community.</p>
              </div>
              <WaitlistForm buttonLabel="Join the waitlist" />
            </article>
          </div>
        </section>

        <section className="brand-section" id="whats-coming">
          <div className="shell">
            <div className="brand-heading">
              <p className="eyebrow">What&apos;s coming</p>
              <h2>One simple app, three clear layers.</h2>
            </div>
            <div className="brand-coming-grid">
              {comingCards.map((card) => (
                <article key={card.title} className="brand-coming-card">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <Link href={card.href} className="text-link-brand">
                    Join waitlist
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="brand-section brand-section-soft" id="blog-preview">
          <div className="shell">
            <div className="brand-heading brand-heading-row">
              <div>
                <p className="eyebrow">From the blog</p>
                <h2>Real context before you land in Nepal.</h2>
              </div>
              <Link href="/blog" className="secondary-button">
                See all posts
              </Link>
            </div>
            <div className="brand-blog-grid">
              {featuredPosts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="brand-blog-card">
                  <div className="brand-blog-card-image-wrap">
                    <Image
                      src={post.coverImageUrl || "/images/nepal/nepal-hero-placeholder.svg"}
                      alt={post.coverImageAlt || post.title}
                      fill
                      className="brand-blog-card-image"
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

        <section className="brand-section">
          <div className="shell brand-about-card">
            <div>
              <p className="eyebrow">Founder note</p>
              <h2>Built from lived experience in Nepal.</h2>
              <p>
                YourPal2Nepal is designed to help people feel they belong faster, through better discovery and real
                communities.
              </p>
            </div>
            <Link href="/about" className="primary-button">
              Read our mission
            </Link>
          </div>
        </section>

        <section className="brand-section">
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

