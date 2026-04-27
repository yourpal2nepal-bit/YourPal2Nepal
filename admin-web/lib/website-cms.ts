export type WebsitePlatform = "website" | "mobile_app";
export type WebsiteFieldType = "text" | "textarea" | "url" | "list";

export type WebsiteFieldDefinition = {
  key: string;
  label: string;
  type: WebsiteFieldType;
  help?: string;
  placeholder?: string;
};

export type WebsiteSectionDefinition = {
  pageKey: string;
  sectionKey: string;
  label: string;
  description: string;
  fields: WebsiteFieldDefinition[];
};

export type WebsiteAdminPage = {
  key: string;
  href: string;
  label: string;
  description: string;
  pageKeys: string[];
};

export type WebsiteSectionContent = Record<string, string | string[]>;

export type WebsiteContentRow = {
  id: string;
  platform: WebsitePlatform;
  page_key: string;
  section_key: string;
  status: "draft" | "published";
  content: WebsiteSectionContent | null;
};

export const websiteAdminPages: WebsiteAdminPage[] = [
  {
    key: "home",
    href: "/website/home",
    label: "Website Home",
    description: "Hero, homepage sections, and launch messaging.",
    pageKeys: ["homepage"],
  },
  {
    key: "blogs",
    href: "/website/blogs",
    label: "Website Blogs",
    description: "Blog landing content and individual posts.",
    pageKeys: ["blog"],
  },
  {
    key: "faqs",
    href: "/website/faqs",
    label: "Website FAQs",
    description: "Homepage FAQ intro and individual FAQ entries.",
    pageKeys: ["faq"],
  },
  {
    key: "about",
    href: "/website/about",
    label: "Website About",
    description: "Founder story and about page cards.",
    pageKeys: ["about"],
  },
  {
    key: "contact",
    href: "/website/contact",
    label: "Website Contact",
    description: "Contact page intro and email.",
    pageKeys: ["contact"],
  },
  {
    key: "experience-creators",
    href: "/website/experience-creators",
    label: "Website Experience Creators",
    description: "Dedicated page for independent hosts and creators.",
    pageKeys: ["experience_creators"],
  },
  {
    key: "partners",
    href: "/website/partners",
    label: "Website Vendors & Partners",
    description: "Dedicated page for operators, vendors, and partners.",
    pageKeys: ["partners"],
  },
  {
    key: "waitlist",
    href: "/website/waitlist",
    label: "Website Waitlist",
    description: "Dedicated waitlist page copy and benefits.",
    pageKeys: ["waitlist"],
  },
];

export const websiteSectionDefinitions: WebsiteSectionDefinition[] = [
  {
    pageKey: "homepage",
    sectionKey: "hero",
    label: "Homepage · Hero",
    description: "Main launch headline, CTAs, and trust line.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "primary_cta_label", label: "Primary CTA label", type: "text" },
      { key: "primary_cta_href", label: "Primary CTA link", type: "text" },
      { key: "secondary_cta_label", label: "Secondary CTA label", type: "text" },
      { key: "secondary_cta_href", label: "Secondary CTA link", type: "text" },
      { key: "trust_line", label: "Trust line", type: "text" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "hero_visual",
    label: "Homepage · Hero visual",
    description: "Hero image URL and supporting copy.",
    fields: [
      { key: "image_url", label: "Image URL", type: "url" },
      { key: "image_alt", label: "Image alt text", type: "text" },
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "hosts_creators",
    label: "Homepage · For hosts & experience creators",
    description: "Split conversion section for creators and vendors.",
    fields: [
      { key: "section_title", label: "Section title", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "subtext", label: "Subtext", type: "textarea" },
      { key: "creators_title", label: "Creators card title", type: "text" },
      { key: "creators_body", label: "Creators card body", type: "textarea" },
      { key: "creators_cta_label", label: "Creators CTA label", type: "text" },
      { key: "creators_cta_href", label: "Creators CTA link", type: "text" },
      { key: "vendors_title", label: "Vendors card title", type: "text" },
      { key: "vendors_body", label: "Vendors card body", type: "textarea" },
      { key: "vendors_cta_label", label: "Vendors CTA label", type: "text" },
      { key: "vendors_cta_href", label: "Vendors CTA link", type: "text" },
      { key: "trust_line", label: "Trust line", type: "text" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "identity_strip",
    label: "Homepage · Identity strip",
    description: "Audience pills shown below the hero.",
    fields: [
      { key: "label", label: "Label", type: "text" },
      { key: "items", label: "Items", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "problem",
    label: "Homepage · Problem",
    description: "Problem framing with three short bullets.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "bullets", label: "Bullets", type: "list", help: "Exactly three lines works best." },
      { key: "closing", label: "Closing line", type: "textarea" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "solution",
    label: "Homepage · Solution cards",
    description: "Short solution intro and three cards.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "subtext", label: "Subtext", type: "text" },
      { key: "card_1_label", label: "Card 1 label", type: "text" },
      { key: "card_1_title", label: "Card 1 title", type: "text" },
      { key: "card_1_description", label: "Card 1 description", type: "text" },
      { key: "card_2_label", label: "Card 2 label", type: "text" },
      { key: "card_2_title", label: "Card 2 title", type: "text" },
      { key: "card_2_description", label: "Card 2 description", type: "text" },
      { key: "card_3_label", label: "Card 3 label", type: "text" },
      { key: "card_3_title", label: "Card 3 title", type: "text" },
      { key: "card_3_description", label: "Card 3 description", type: "text" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "differentiation",
    label: "Homepage · Why this feels different",
    description: "Premium positioning section with supporting bullets.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "bullets", label: "Bullets", type: "list" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "founder_preview",
    label: "Homepage · Founder preview",
    description: "Short founder story teaser before how it works.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "intro", label: "Intro", type: "text" },
      { key: "line_1", label: "Line 1", type: "textarea" },
      { key: "line_2", label: "Line 2", type: "textarea" },
      { key: "line_3", label: "Line 3", type: "text" },
      { key: "link_label", label: "Link label", type: "text" },
      { key: "link_href", label: "Link href", type: "text" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "how_it_works",
    label: "Homepage · How it works",
    description: "Three-step explainer row.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "step_1_number", label: "Step 1 number", type: "text" },
      { key: "step_1_title", label: "Step 1 title", type: "text" },
      { key: "step_2_number", label: "Step 2 number", type: "text" },
      { key: "step_2_title", label: "Step 2 title", type: "text" },
      { key: "step_3_number", label: "Step 3 number", type: "text" },
      { key: "step_3_title", label: "Step 3 title", type: "text" },
    ],
  },
  {
    pageKey: "faq",
    sectionKey: "homepage_intro",
    label: "FAQ · Homepage intro",
    description: "Heading and intro copy above the homepage FAQ accordion.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "early_wave",
    label: "Homepage · Join the first wave",
    description: "Pre-launch social proof banner.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "cta_label", label: "CTA label", type: "text" },
      { key: "cta_href", label: "CTA link", type: "text" },
      { key: "note", label: "Side note", type: "text" },
    ],
  },
  {
    pageKey: "homepage",
    sectionKey: "final_cta",
    label: "Homepage · Final CTA",
    description: "Last conversion section above the blog preview.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "primary_cta_label", label: "Primary CTA label", type: "text" },
      { key: "primary_cta_href", label: "Primary CTA link", type: "text" },
      { key: "secondary_cta_label", label: "Secondary CTA label", type: "text" },
      { key: "secondary_cta_href", label: "Secondary CTA link", type: "text" },
    ],
  },
  {
    pageKey: "about",
    sectionKey: "intro",
    label: "About · Intro",
    description: "Founder-led story opener for the About page.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      {
        key: "body",
        label: "Body",
        type: "textarea",
        help: "Use blank lines to separate paragraphs for the story layout.",
      },
    ],
  },
  {
    pageKey: "about",
    sectionKey: "cards",
    label: "About · Story continuation",
    description: "Continuation, closing line, founder signature, and image.",
    fields: [
      {
        key: "body_continued",
        label: "Story continuation",
        type: "textarea",
        help: "Use blank lines to separate paragraphs for the story layout.",
      },
      { key: "closing", label: "Closing", type: "textarea" },
      { key: "image_url", label: "Image URL", type: "url" },
      { key: "image_alt", label: "Image alt text", type: "text" },
      { key: "signature_prefix", label: "Signature prefix", type: "text" },
      { key: "signature_name", label: "Signature name", type: "text" },
    ],
  },
  {
    pageKey: "blog",
    sectionKey: "intro",
    label: "Blog · Intro",
    description: "Blog headline and categories.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "categories", label: "Categories", type: "list" },
    ],
  },
  {
    pageKey: "contact",
    sectionKey: "intro",
    label: "Contact · Intro",
    description: "Contact page intro and direct email.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "email", label: "Direct email", type: "text" },
    ],
  },
  {
    pageKey: "waitlist",
    sectionKey: "intro",
    label: "Waitlist · Intro",
    description: "Waitlist headline, benefits, and supporting copy.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "benefits", label: "Benefits", type: "list" },
      { key: "support_text", label: "Support text", type: "textarea" },
    ],
  },
  {
    pageKey: "experience_creators",
    sectionKey: "hero",
    label: "Experience Creators · Hero",
    description: "Hero section for experience creators page.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "subtext", label: "Subtext", type: "textarea" },
    ],
  },
  {
    pageKey: "experience_creators",
    sectionKey: "what_you_can_host",
    label: "Experience Creators · What you can host",
    description: "Relatable hosting ideas list.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "items", label: "Items", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "experience_creators",
    sectionKey: "why_join",
    label: "Experience Creators · Why join",
    description: "Benefits for creators.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "items", label: "Items", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "experience_creators",
    sectionKey: "keep_it_simple",
    label: "Experience Creators · Keep it simple",
    description: "Supportive message for first-time hosts.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
    ],
  },
  {
    pageKey: "experience_creators",
    sectionKey: "cta",
    label: "Experience Creators · CTA",
    description: "Final conversion CTA.",
    fields: [
      { key: "cta_label", label: "CTA label", type: "text" },
      { key: "cta_href", label: "CTA link", type: "text" },
      { key: "subtext", label: "Subtext", type: "text" },
    ],
  },
  {
    pageKey: "partners",
    sectionKey: "hero",
    label: "Partners · Hero",
    description: "Hero section for vendors/partners page.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headline", label: "Headline", type: "textarea" },
      { key: "subtext", label: "Subtext", type: "textarea" },
    ],
  },
  {
    pageKey: "partners",
    sectionKey: "why_partner",
    label: "Partners · Why partner",
    description: "Why vendors should partner with YourPal2Nepal.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "items", label: "Items", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "partners",
    sectionKey: "what_you_can_list",
    label: "Partners · What you can list",
    description: "Types of offerings partners can list.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "items", label: "Items", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "partners",
    sectionKey: "platform_difference",
    label: "Partners · Platform difference",
    description: "How the platform approach is different.",
    fields: [
      { key: "headline", label: "Headline", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "items", label: "Focus bullets", type: "list", help: "One item per line." },
    ],
  },
  {
    pageKey: "partners",
    sectionKey: "cta",
    label: "Partners · CTA",
    description: "Final partner onboarding CTA.",
    fields: [
      { key: "cta_label", label: "CTA label", type: "text" },
      { key: "cta_href", label: "CTA link", type: "text" },
      { key: "subtext", label: "Subtext", type: "text" },
    ],
  },
];

export const websiteSectionDefaults: Record<string, WebsiteSectionContent> = {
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

export function getSectionId(pageKey: string, sectionKey: string) {
  return `${pageKey}.${sectionKey}`;
}

export function getDefaultSectionContent(pageKey: string, sectionKey: string) {
  return websiteSectionDefaults[getSectionId(pageKey, sectionKey)] ?? {};
}

export function getSectionDefinition(pageKey: string, sectionKey: string) {
  return websiteSectionDefinitions.find(
    (section) => section.pageKey === pageKey && section.sectionKey === sectionKey
  );
}

export function getSectionDefinitionsForPages(pageKeys: string[]) {
  return websiteSectionDefinitions.filter((section) => pageKeys.includes(section.pageKey));
}
