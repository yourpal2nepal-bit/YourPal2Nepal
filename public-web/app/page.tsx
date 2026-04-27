import { cookies } from "next/headers";
import { HomePageShell } from "@/components/home-page-shell";
import { getAllPosts } from "@/lib/blog";
import { createMetadata } from "@/lib/site";
import { getHomepageContent } from "@/lib/website-content";

export const metadata = createMetadata({
  title: "Discover Nepal beautifully",
  description:
    "A premium launch website for YourPal2Nepal with waitlist signup, product story, preview sections, and blog architecture.",
  path: "/",
});

const HOME_LOADING_VARIANT = "brand" as const;

export default async function HomePage() {
  const cookieStore = await cookies();
  const initialShowLoading = cookieStore.get("ypn_launch_seen")?.value !== "1";
  const featuredPosts = (await getAllPosts()).slice(0, 2);
  const content = await getHomepageContent();

  return (
    <HomePageShell
      featuredPosts={featuredPosts}
      content={content}
      initialShowLoading={initialShowLoading}
      loadingVariant={HOME_LOADING_VARIANT}
    />
  );
}
