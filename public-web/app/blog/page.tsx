import Image from "next/image";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import { createMetadata } from "@/lib/site";
import { getBlogPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Blog",
  description:
    "Stories, insights, and real perspectives on traveling Nepal beyond the obvious.",
  path: "/blog",
});

export default async function BlogIndexPage() {
  const posts = await getAllPosts();
  const content = await getBlogPageContent();
  const categories = Array.isArray(content.intro.categories) ? content.intro.categories : [];

  return (
    <section className="section">
      <div className="shell split-section blog-hero-grid">
        <div className="page-intro">
          <p className="eyebrow">{String(content.intro.eyebrow ?? "")}</p>
          <h1>{String(content.intro.headline ?? "")}</h1>
          <p>{String(content.intro.body ?? "")}</p>
        </div>

        <div className="surface-copy blog-side-card">
          <p className="preview-meta">What you’ll find</p>
          <h3>Useful, local, and written with real context.</h3>
          <p>
            Explore what’s happening in Nepal through stories, social travel notes, hidden gems,
            and practical local perspective.
          </p>
          <div className="category-pill-row">
            {categories.map((category) => (
              <span key={category} className="identity-pill">
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="shell blog-list">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-list-item">
            <div className="blog-list-item-copy">
              <p className="preview-meta">
                {post.category} · {post.publishedAt}
              </p>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
            </div>
            <div className="blog-list-thumb">
              <Image
                src={post.coverImageUrl || "/images/nepal/nepal-hero-placeholder.svg"}
                alt={post.coverImageAlt || post.title}
                fill
                className="blog-list-thumb-image"
              />
            </div>
            <span className="read-link">Read article</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
