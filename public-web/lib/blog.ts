import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export type BlogPost = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  author: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  content: string[];
  sections: BlogPostSection[];
};

export type BlogPostSection = {
  heading: string;
  body: string[];
  imageUrl?: string;
  imageAlt?: string;
};

const fallbackPosts: BlogPost[] = [
  {
    slug: "what-travelers-dont-realize-about-nepal",
    title: "What travelers don’t realize about Nepal",
    excerpt:
      "Nepal isn’t just mountains and temples. It’s early morning tea with strangers, unexpected conversations, and moments that never make it onto itineraries.",
    category: "Culture & Local Life",
    publishedAt: "2026-04-10",
    readTime: "3 min read",
    author: "YourPal2Nepal Team",
    coverImageUrl: "/images/nepal/nepal-hero-placeholder.svg",
    coverImageAlt: "Travelers sharing tea and conversation in Nepal",
    content: [
      "Nepal isn’t just mountains and temples.",
      "It’s early morning tea with strangers. It’s conversations that go deeper than expected. It’s moments that don’t show up on itineraries.",
      "Most travelers come for Everest. But what they remember is everything else.",
    ],
    sections: [],
  },
  {
    slug: "how-to-actually-meet-people-while-traveling",
    title: "How to actually meet people while traveling",
    excerpt:
      "Hostels help. Tours help. But real connection is different. The trick is not just proximity, it’s shared intention.",
    category: "Social Travel",
    publishedAt: "2026-04-12",
    readTime: "4 min read",
    author: "YourPal2Nepal Team",
    coverImageUrl: "/images/nepal/nepal-hero-placeholder.svg",
    coverImageAlt: "People meeting while traveling in Nepal",
    content: [
      "Let’s be honest, it’s harder than it looks.",
      "Hostels help. Tours help. But real connection is different.",
      "When you show up where people are open to connect, everything changes.",
    ],
    sections: [],
  },
  {
    slug: "why-nepal-is-more-than-just-mountains",
    title: "Why Nepal is more than just mountains",
    excerpt:
      "The Himalayas are breathtaking, but Nepal is also Kathmandu chaos, Pokhara calm, festivals, food, and everyday culture.",
    category: "Hidden Gems",
    publishedAt: "2026-04-15",
    readTime: "5 min read",
    author: "YourPal2Nepal Team",
    coverImageUrl: "/images/nepal/nepal-hero-placeholder.svg",
    coverImageAlt: "A quiet Nepal landscape beyond the mountain postcard",
    content: [
      "Yes, the Himalayas are breathtaking.",
      "But Nepal is also chaotic city life in Kathmandu, quiet lakes in Pokhara, festivals, food, and everyday culture.",
      "If you only see the mountains, you’re only seeing half the story.",
    ],
    sections: [],
  },
];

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

function normalizeBlogPost(row: Record<string, unknown>): BlogPost {
  const contentBlocks = Array.isArray(row.content_blocks)
    ? row.content_blocks.filter((item): item is string => typeof item === "string")
    : [];
  const rawSections = Array.isArray(row.content_sections)
    ? row.content_sections.filter(
        (item): item is Record<string, unknown> => typeof item === "object" && item !== null
      )
    : [];
  const sections: BlogPostSection[] = rawSections
    .map((section) => {
      const body = Array.isArray(section.body)
        ? section.body.filter((item): item is string => typeof item === "string")
        : [];

      return {
        heading: typeof section.heading === "string" ? section.heading : "",
        body,
        imageUrl: typeof section.image_url === "string" ? section.image_url : undefined,
        imageAlt: typeof section.image_alt === "string" ? section.image_alt : undefined,
      };
    })
    .filter((section) => section.heading || section.body.length > 0 || section.imageUrl);

  return {
    id: typeof row.id === "string" ? row.id : undefined,
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    excerpt: String(row.excerpt ?? ""),
    category: String(row.category ?? ""),
    publishedAt: String(row.published_at ?? "").slice(0, 10),
    readTime: String(row.read_time ?? "3 min read"),
    author: String(row.author_name ?? "YourPal2Nepal Team"),
    coverImageUrl: typeof row.cover_image_url === "string" ? row.cover_image_url : undefined,
    coverImageAlt: typeof row.cover_image_alt === "string" ? row.cover_image_alt : undefined,
    content: contentBlocks,
    sections,
  };
}

async function getPublishedPostsFromSupabase() {
  noStore();
  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .select(
      "id, slug, title, excerpt, category, published_at, read_time, author_name, cover_image_url, cover_image_alt, content_blocks, content_sections"
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error || !data) {
    return null;
  }

  return data.map((row) => normalizeBlogPost(row as Record<string, unknown>));
}

export async function getAllPosts() {
  const posts = await getPublishedPostsFromSupabase();
  const base = posts && posts.length > 0 ? posts : fallbackPosts;
  return [...base].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export async function getPostBySlug(slug: string) {
  const posts = await getAllPosts();
  return posts.find((post) => post.slug === slug);
}
