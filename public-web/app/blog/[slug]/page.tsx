import Image from "next/image";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/blog";
import { createMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return createMetadata({
      title: "Post not found",
      description: "The requested post could not be found.",
      path: `/blog/${slug}`,
    });
  }

  return createMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="section">
      <div className="shell article-shell">
        <p className="eyebrow">{post.category}</p>
        <h1>{post.title}</h1>
        <p className="article-meta">
          {post.author} · {post.publishedAt} · {post.readTime}
        </p>

        <div className="article-cover">
          <Image
            src={post.coverImageUrl || "/images/nepal/nepal-hero-placeholder.svg"}
            alt={post.coverImageAlt || post.title}
            fill
            className="article-cover-image"
          />
        </div>

        <div className="article-body">
          {post.content.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {post.sections.length > 0 ? (
          <div className="article-section-stack">
            {post.sections.map((section) => (
              <section key={`${post.slug}-${section.heading}`} className="article-section-card">
                {section.imageUrl ? (
                  <div className="article-section-media">
                    <Image
                      src={section.imageUrl}
                      alt={section.imageAlt || section.heading || post.title}
                      fill
                      className="article-section-image"
                    />
                  </div>
                ) : null}

                <div className="article-section-copy">
                  {section.heading ? <h2>{section.heading}</h2> : null}
                  {section.body.map((paragraph) => (
                    <p key={`${section.heading}-${paragraph}`}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
