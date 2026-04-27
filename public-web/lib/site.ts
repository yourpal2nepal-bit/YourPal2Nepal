import type { Metadata } from "next";

export const siteConfig = {
  name: "YourPal2Nepal",
  shortName: "YPN",
  description:
    "Find your people in Nepal. Experiences, events, and a social layer for travelers, expats, and curious locals.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: "yourpal2nepal@gmail.com",
  tagline: "Find your people in Nepal",
  nav: [
    { href: "/", label: "Home" },
    { href: "/experience-creators", label: "Creators" },
    { href: "/partners", label: "Partners" },
    { href: "/waitlist", label: "Waitlist" },
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
  footerNav: [
    { href: "/", label: "Home" },
    { href: "/experience-creators", label: "Creators" },
    { href: "/partners", label: "Partners" },
    { href: "/waitlist", label: "Waitlist" },
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/faqs", label: "FAQs" },
  ],
} as const;

export function createMetadata({
  title,
  description,
  path = "",
}: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = `${siteConfig.url}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
