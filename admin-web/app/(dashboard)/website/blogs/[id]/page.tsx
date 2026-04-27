import { BlogPostForm } from "@/components/blog-post-form";
import { requireSuperadmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

export default async function WebsiteBlogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSuperadmin();
  const supabase = (() => {
    try {
      return createServiceClient();
    } catch {
      return null;
    }
  })() ?? (await createClient());

  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("id", id)
    .single();

  if (error?.message?.includes("public.blog_posts") || error?.message?.includes("schema cache")) {
    return (
      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website Blogs</p>
          <h1>Blog table not ready yet</h1>
          <p className="muted">
            Run <code className="inline">supabase/sql/025_blog_posts_foundation.sql</code> and then{" "}
            <code className="inline">notify pgrst, &apos;reload schema&apos;;</code> in Supabase SQL Editor.
          </p>
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="card">
        <p className="error-text">{error?.message || "Could not load this blog post."}</p>
      </section>
    );
  }

  return (
    <BlogPostForm
      actorUserId={access.user.id}
      mode="edit"
      postId={id}
      initialRecord={data as any}
    />
  );
}
