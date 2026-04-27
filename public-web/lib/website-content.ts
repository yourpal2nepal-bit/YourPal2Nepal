import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@supabase/supabase-js";

type ContentValue = string | string[];
type SectionContent = Record<string, ContentValue>;
type SectionMap = Record<string, SectionContent>;

type HomepageContent = {
  hero: SectionContent;
  heroVisual: SectionContent;
  hostsCreators: SectionContent;
  identityStrip: SectionContent;
  problem: SectionContent;
  solution: SectionContent;
  differentiation: SectionContent;
  founderPreview: SectionContent;
  howItWorks: SectionContent;
  faqIntro: SectionContent;
  earlyWave: SectionContent;
  finalCta: SectionContent;
};

type AboutContent = {
  intro: SectionContent;
  cards: SectionContent;
};

type BlogPageContent = {
  intro: SectionContent;
};

type ContactPageContent = {
  intro: SectionContent;
};

type WaitlistPageContent = {
  intro: SectionContent;
};

type ExperienceCreatorsPageContent = {
  hero: SectionContent;
  whatYouCanHost: SectionContent;
  whyJoin: SectionContent;
  keepItSimple: SectionContent;
  cta: SectionContent;
};

type PartnersPageContent = {
  hero: SectionContent;
  whyPartner: SectionContent;
  whatYouCanList: SectionContent;
  platformDifference: SectionContent;
  cta: SectionContent;
};

const defaultSections: SectionMap = {
  "homepage.hero": {
    eyebrow: "YourPal2Nepal",
    headline: "Find your people in Nepal.",
    description:
      "See what’s happening. Join what matters.\nExperiences, events, and community — all in one place.",
    primary_cta_label: "Join the waitlist",
    primary_cta_href: "/waitlist",
    secondary_cta_label: "See what’s coming",
    secondary_cta_href: "#identity-strip",
    trust_line: "Early access for travelers, locals, and community hosts.",
  },
  "homepage.hero_visual": {
    image_url:
      "https://uicgijgekumbtjnyoafd.supabase.co/storage/v1/object/sign/website/ChatGPT%20Image%20Apr%2019,%202026,%2002_52_13%20PM.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82ZGFmZTE2Mi1kZTFjLTQ5NjYtYTA1NC0xY2RmMjIxNmYwNzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ3ZWJzaXRlL0NoYXRHUFQgSW1hZ2UgQXByIDE5LCAyMDI2LCAwMl81Ml8xMyBQTS5wbmciLCJpYXQiOjE3NzY1ODU1MzIsImV4cCI6NDkzMDE4NTUzMn0.acptDcJSbFwD7HVzamhKl0mKAWxihcvK9wAEZGBy07U",
    image_alt: "People gathering and connecting in Nepal as part of the YourPal2Nepal community",
    eyebrow: "What’s actually happening",
    headline: "Not everyone is in the same place.\nThat’s the point.",
    description:
      "Different conversations. Different people.\nAll happening at once.\n\nYou just need to know where to go.",
  },
  "homepage.hosts_creators": {
    section_title: "For Hosts & Experience Creators",
    headline: "Turn what you know into something people experience.",
    subtext:
      "If you know Nepal — its food, places, people, or stories —\nyou can host something here.\n\nWe’re building a platform where locals and creators can share experiences, meet people, and earn.",
    creators_title: "Host your own experiences",
    creators_body:
      "From small gatherings to unique local activities —\nyou don’t need to be a company to start.",
    creators_cta_label: "Start hosting",
    creators_cta_href: "/apply/experience-creator",
    vendors_title: "List your tours and services",
    vendors_body:
      "Reach travelers already looking for what you offer —\nwith better visibility and direct bookings.",
    vendors_cta_label: "Partner with us",
    vendors_cta_href: "/apply/vendor-partner",
    trust_line: "We’re onboarding our first creators and partners carefully.",
  },
  "homepage.identity_strip": {
    label: "Made for",
    items: ["Travelers", "Expats", "Digital nomads", "Nepali diaspora", "Curious locals"],
  },
  "homepage.problem": {
    eyebrow: "The problem",
    headline: "Nepal has always had the people.\nIt just never had the platform.",
    bullets: [
      "Where do I meet people?",
      "What’s actually worth doing?",
      "What’s happening tonight?",
    ],
    closing:
      "You don’t miss out because nothing’s happening.\nYou miss out because the right things are scattered.",
  },
  "homepage.solution": {
    eyebrow: "The solution",
    headline: "One place to experience Nepal socially.",
    subtext: "Less searching. More living.",
    card_1_label: "Experiences",
    card_1_title: "Curated things to do",
    card_1_description: "With real people",
    card_2_label: "Events",
    card_2_title: "See what’s happening",
    card_2_description: "Right now",
    card_3_label: "Community",
    card_3_title: "Meet people",
    card_3_description: "You’d actually want to know",
  },
  "homepage.differentiation": {
    eyebrow: "Why this feels different",
    headline: "A more social way to experience Nepal.",
    body:
      "YourPal2Nepal helps you meet, explore, and belong more easily through experiences, events, and community.",
    bullets: [
      "Designed around people, not just places.",
      "Built locally, for how Nepal actually feels.",
      "Made to connect locals and global explorers.",
    ],
  },
  "homepage.founder_preview": {
    eyebrow: "Founder story",
    headline: "Built from a local perspective.",
    intro: "I’m from Nepal — someone who loves traveling, meeting new people, and sharing experiences that feel real.",
    line_1:
      "When I traveled, I saw how easy it was to meet people and discover communities in other places.",
    line_2:
      "Back home, I knew that same energy already existed — it just wasn’t easy to access.",
    line_3: "So I started building the bridge.",
    link_label: "Read the story",
    link_href: "/about",
  },
  "homepage.how_it_works": {
    eyebrow: "How it works",
    headline: "Open. Discover. Join. Connect.",
    step_1_number: "01",
    step_1_title: "See what’s happening around you",
    step_2_number: "02",
    step_2_title: "Join an experience or event",
    step_3_number: "03",
    step_3_title: "Meet people and make it real",
  },
  "faq.homepage_intro": {
    eyebrow: "FAQs",
    headline: "Questions people ask about YourPal2Nepal",
    body: "Short answers for travelers, locals, and early users who want to know what’s coming.",
  },
  "homepage.early_wave": {
    eyebrow: "Join the first wave",
    headline: "Join the first wave.",
    body: "Travelers, locals, and creators shaping a new way to experience Nepal.",
    cta_label: "Join the waitlist",
    cta_href: "/waitlist",
    note: "Early access is opening carefully.",
  },
  "homepage.final_cta": {
    eyebrow: "Early access",
    headline: "Be part of something early.",
    body: "Find out what’s happening in Nepal through stories, guides, and local perspectives from people who actually know it.",
    primary_cta_label: "Join the waitlist",
    primary_cta_href: "/waitlist",
    secondary_cta_label: "See what’s happening",
    secondary_cta_href: "/blog",
  },
  "about.intro": {
    eyebrow: "About",
    headline: "I found this while traveling.\nI couldn’t find it in Nepal.",
    body:
      "In other countries, it felt easy.\n\nYou could meet people.\nFind communities.\nBe part of something — without trying too hard.\n\nBack in Nepal, I knew it existed too.\n\nBut it wasn’t easy to access.",
  },
  "about.cards": {
    body_continued:
      "You had to know someone.\nOr just get lucky.\n\nSo I decided to build it.\n\nA way to connect, discover, and belong — all in one place.",
    closing:
      "Nepal isn’t just a place you visit.\nIt’s something you’re meant to feel part of.",
    image_url:
      "https://uicgijgekumbtjnyoafd.supabase.co/storage/v1/object/sign/website/24d577a9-ae15-4d44-9b2d-31554234f0be.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV82ZGFmZTE2Mi1kZTFjLTQ5NjYtYTA1NC0xY2RmMjIxNmYwNzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ3ZWJzaXRlLzI0ZDU3N2E5LWFlMTUtNGQ0NC05YjJkLTMxNTU0MjM0ZjBiZS5wbmciLCJpYXQiOjE3NzY1OTUzNDIsImV4cCI6MzMzMTI1OTUzNDJ9.aDjyDC8sICl6xpmaVztU-4gYYYaqk1tjalMlHu0droA",
    image_alt: "Founder visual for YourPal2Nepal with a circular composition",
    signature_prefix: "—",
    signature_name: "Pree",
  },
  "blog.intro": {
    eyebrow: "Blog",
    headline: "Stories, insights, and real perspectives on traveling Nepal — beyond the obvious.",
    body: "Find out what’s hot in Nepal through blogs, guides, and local perspectives written with real context.",
    categories: [
      "Travel Tips",
      "Culture & Local Life",
      "Experiences",
      "Social Travel",
      "Hidden Gems",
    ],
  },
  "contact.intro": {
    eyebrow: "Contact",
    headline: "Let’s talk.",
    body:
      "Got a question? Want to collaborate? Or just curious about what we’re building? We’d love to hear from you.",
    email: "yourpal2nepal@gmail.com",
  },
  "waitlist.intro": {
    eyebrow: "Waitlist",
    headline: "Get early access to a better way to experience Nepal.",
    body: "Be part of the first community redefining how people travel, meet, and explore.",
    benefits: [
      "🌍 Early access to the platform",
      "🎉 Invitations to exclusive events",
      "🧭 Curated experiences before public launch",
      "🤝 First access to the community",
    ],
    support_text:
      "We’re building a platform where you don’t just visit Nepal. You experience it — with people.",
  },
  "experience_creators.hero": {
    eyebrow: "Experience Creators",
    headline: "You don’t need a company to host an experience.",
    subtext:
      "If you know something special about Nepal —\nyou can turn it into something people remember.",
  },
  "experience_creators.what_you_can_host": {
    headline: "What you can host",
    items: [
      "Cooking with your family",
      "Local food walks",
      "Hidden places in your city",
      "Cultural experiences",
      "Small group meetups",
      "Creative or social gatherings",
    ],
  },
  "experience_creators.why_join": {
    headline: "Start small. Grow naturally.",
    items: [
      "Meet people from around the world",
      "Earn from what you already know",
      "Share your culture your way",
      "Be part of a growing community",
    ],
  },
  "experience_creators.keep_it_simple": {
    headline: "Keep it simple",
    body:
      "No complicated setup.\nNo need to be “professional.”\n\nWe’ll help you shape your experience.",
  },
  "experience_creators.cta": {
    cta_label: "Start hosting",
    cta_href: "/apply/experience-creator",
    subtext: "We’ll guide you step by step",
  },
  "partners.hero": {
    eyebrow: "Vendors / Partners",
    headline: "Bring your experiences to the right audience.",
    subtext:
      "We help tour operators and travel businesses in Nepal reach a new generation of travelers —\nthose looking for more than just bookings.",
  },
  "partners.why_partner": {
    headline: "Why partner",
    items: [
      "Get discovered by global travelers",
      "Increase direct bookings",
      "Showcase your experiences better",
      "Build long-term visibility",
    ],
  },
  "partners.what_you_can_list": {
    headline: "What you can list",
    items: [
      "Treks",
      "Safari",
      "Day tours",
      "Multi-day packages",
      "Adventure activities",
      "Trainings",
    ],
  },
  "partners.platform_difference": {
    headline: "Different approach",
    body: "We’re not just another listing platform.\n\nWe focus on:",
    items: ["Community-driven discovery", "Real experiences", "Quality over volume"],
  },
  "partners.cta": {
    cta_label: "Partner with us",
    cta_href: "/apply/vendor-partner",
    subtext: "We’re onboarding a few operators first",
  },
};

function getSupabasePublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function mergeSectionContent(
  defaults: SectionMap,
  rows: { page_key: string; section_key: string; content: SectionContent | null }[]
) {
  const merged: SectionMap = { ...defaults };

  for (const row of rows) {
    const sectionId = `${row.page_key}.${row.section_key}`;
    merged[sectionId] = {
      ...(defaults[sectionId] ?? {}),
      ...(row.content ?? {}),
    };
  }

  return merged;
}

async function getWebsiteSectionMap() {
  noStore();
  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return defaultSections;
  }

  const { data, error } = await supabase
    .from("website_content_sections")
    .select("page_key, section_key, content")
    .eq("platform", "website")
    .eq("status", "published");

  if (error || !data) {
    return defaultSections;
  }

  return mergeSectionContent(
    defaultSections,
    data as { page_key: string; section_key: string; content: SectionContent | null }[]
  );
}

export async function getHomepageContent(): Promise<HomepageContent> {
  const sections = await getWebsiteSectionMap();

  return {
    hero: sections["homepage.hero"],
    heroVisual: sections["homepage.hero_visual"],
    hostsCreators: sections["homepage.hosts_creators"],
    identityStrip: sections["homepage.identity_strip"],
    problem: sections["homepage.problem"],
    solution: sections["homepage.solution"],
    differentiation: sections["homepage.differentiation"],
    founderPreview: sections["homepage.founder_preview"],
    howItWorks: sections["homepage.how_it_works"],
    faqIntro: sections["faq.homepage_intro"],
    earlyWave: sections["homepage.early_wave"],
    finalCta: sections["homepage.final_cta"],
  };
}

export async function getAboutPageContent(): Promise<AboutContent> {
  const sections = await getWebsiteSectionMap();
  return {
    intro: sections["about.intro"],
    cards: sections["about.cards"],
  };
}

export async function getBlogPageContent(): Promise<BlogPageContent> {
  const sections = await getWebsiteSectionMap();
  return {
    intro: sections["blog.intro"],
  };
}

export async function getContactPageContent(): Promise<ContactPageContent> {
  const sections = await getWebsiteSectionMap();
  return {
    intro: sections["contact.intro"],
  };
}

export async function getWaitlistPageContent(): Promise<WaitlistPageContent> {
  const sections = await getWebsiteSectionMap();
  return {
    intro: sections["waitlist.intro"],
  };
}

export async function getExperienceCreatorsPageContent(): Promise<ExperienceCreatorsPageContent> {
  const sections = await getWebsiteSectionMap();
  return {
    hero: sections["experience_creators.hero"],
    whatYouCanHost: sections["experience_creators.what_you_can_host"],
    whyJoin: sections["experience_creators.why_join"],
    keepItSimple: sections["experience_creators.keep_it_simple"],
    cta: sections["experience_creators.cta"],
  };
}

export async function getPartnersPageContent(): Promise<PartnersPageContent> {
  const sections = await getWebsiteSectionMap();
  return {
    hero: sections["partners.hero"],
    whyPartner: sections["partners.why_partner"],
    whatYouCanList: sections["partners.what_you_can_list"],
    platformDifference: sections["partners.platform_difference"],
    cta: sections["partners.cta"],
  };
}

export type {
  HomepageContent,
  AboutContent,
  BlogPageContent,
  ContactPageContent,
  WaitlistPageContent,
  ExperienceCreatorsPageContent,
  PartnersPageContent,
};
