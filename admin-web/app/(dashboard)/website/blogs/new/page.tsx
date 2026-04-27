import { BlogPostForm } from "@/components/blog-post-form";
import { requireSuperadmin } from "@/lib/auth";

export default async function NewWebsiteBlogPage() {
  const access = await requireSuperadmin();
  return <BlogPostForm actorUserId={access.user.id} mode="create" />;
}
