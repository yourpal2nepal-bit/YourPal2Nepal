"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type BlogPostRecord = {
  id?: string;
  slug?: string | null;
  title?: string | null;
  excerpt?: string | null;
  category?: string | null;
  author_name?: string | null;
  read_time?: string | null;
  cover_image_url?: string | null;
  cover_image_alt?: string | null;
  content_blocks?: string[] | null;
  content_sections?: {
    heading?: string | null;
    body?: string[] | null;
    image_url?: string | null;
    image_alt?: string | null;
  }[] | null;
  status?: "draft" | "published" | null;
  published_at?: string | null;
};

type BlogSectionInput = {
  heading: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
};

type BlogPostFormProps = {
  actorUserId: string;
  mode: "create" | "edit";
  postId?: string;
  initialRecord?: BlogPostRecord | null;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function paragraphsToTextarea(paragraphs: string[] | null | undefined) {
  return Array.isArray(paragraphs) ? paragraphs.join("\n\n") : "";
}

function textareaToParagraphs(value: string) {
  return value
    .split(/\n\s*\n/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function sectionsToState(
  sections:
    | {
        heading?: string | null;
        body?: string[] | null;
        image_url?: string | null;
        image_alt?: string | null;
      }[]
    | null
    | undefined
) {
  return Array.isArray(sections)
    ? sections.map((section) => ({
        heading: section.heading ?? "",
        body: paragraphsToTextarea(section.body),
        imageUrl: section.image_url ?? "",
        imageAlt: section.image_alt ?? "",
      }))
    : [];
}

export function BlogPostForm({
  actorUserId,
  mode,
  postId,
  initialRecord,
}: BlogPostFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialRecord?.title ?? "");
  const [slug, setSlug] = useState(initialRecord?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initialRecord?.excerpt ?? "");
  const [category, setCategory] = useState(initialRecord?.category ?? "Social Travel");
  const [authorName, setAuthorName] = useState(initialRecord?.author_name ?? "YourPal2Nepal Team");
  const [readTime, setReadTime] = useState(initialRecord?.read_time ?? "3 min read");
  const [coverImageUrl, setCoverImageUrl] = useState(initialRecord?.cover_image_url ?? "");
  const [coverImageAlt, setCoverImageAlt] = useState(initialRecord?.cover_image_alt ?? "");
  const [content, setContent] = useState(paragraphsToTextarea(initialRecord?.content_blocks));
  const [sections, setSections] = useState<BlogSectionInput[]>(
    sectionsToState(initialRecord?.content_sections)
  );
  const [status, setStatus] = useState<"draft" | "published">(initialRecord?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(
    initialRecord?.published_at ? String(initialRecord.published_at).slice(0, 16) : ""
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "edit") {
      return;
    }

    setSlug((current) => {
      const next = slugify(title);
      return current === "" || current === slugify(current) ? next : current;
    });
  }, [mode, title]);

  const previewImage = useMemo(
    () => (coverImageUrl.trim() ? coverImageUrl.trim() : null),
    [coverImageUrl]
  );

  function updateSection(
    index: number,
    key: keyof BlogSectionInput,
    value: string
  ) {
    setSections((current) =>
      current.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, [key]: value } : section
      )
    );
  }

  function addSection() {
    setSections((current) => [
      ...current,
      { heading: "", body: "", imageUrl: "", imageAlt: "" },
    ]);
  }

  function removeSection(index: number) {
    setSections((current) => current.filter((_, sectionIndex) => sectionIndex !== index));
  }

  async function handleSave() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    if (!slug.trim()) {
      setError("Slug is required.");
      return;
    }

    const supabase = createClient();
    const nextPublishedAt =
      status === "published"
        ? publishedAt
          ? new Date(publishedAt).toISOString()
          : new Date().toISOString()
        : null;

    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      slug: slugify(slug),
      title: title.trim(),
      excerpt: excerpt.trim(),
      category: category.trim() || "Insights",
      author_name: authorName.trim() || "YourPal2Nepal Team",
      read_time: readTime.trim() || "3 min read",
      cover_image_url: coverImageUrl.trim() || null,
      cover_image_alt: coverImageAlt.trim() || null,
      content_blocks: textareaToParagraphs(content),
      content_sections: sections
        .map((section) => ({
          heading: section.heading.trim(),
          body: textareaToParagraphs(section.body),
          image_url: section.imageUrl.trim() || null,
          image_alt: section.imageAlt.trim() || null,
        }))
        .filter(
          (section) => section.heading || section.body.length > 0 || section.image_url
        ),
      status,
      published_at: nextPublishedAt,
      updated_by_user_id: actorUserId,
      ...(mode === "create" ? { created_by_user_id: actorUserId } : {}),
    };

    const query =
      mode === "create"
        ? supabase.from("blog_posts").insert(payload).select("id").single()
        : supabase.from("blog_posts").update(payload).eq("id", postId).select("id").single();

    const { data, error: saveError } = await query;

    if (saveError || !data?.id) {
      if (
        saveError?.message?.includes("public.blog_posts") ||
        saveError?.message?.includes("schema cache")
      ) {
        setError(
          "Supabase does not see the blog_posts table yet. Run supabase/sql/025_blog_posts_foundation.sql and then notify pgrst, 'reload schema';"
        );
      } else {
        setError(saveError?.message || "Could not save blog post.");
      }
      setSaving(false);
      return;
    }

    setMessage(mode === "create" ? "Blog post created." : "Blog post updated.");
    setSaving(false);

    if (mode === "create") {
      router.push(`/website/blogs/${data.id}`);
      router.refresh();
      return;
    }

    router.refresh();
  }

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Website Blogs</p>
            <h1>{mode === "create" ? "Add new blog post" : "Edit blog post"}</h1>
          </div>
        </div>
        <p className="muted">
          Manage title, slug, cover image, intro paragraphs, and image-based story sections.
          Separate paragraphs with a blank line.
        </p>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="field">
          <span>Slug</span>
          <input value={slug} onChange={(event) => setSlug(event.target.value)} />
        </label>
        <label className="field field-wide">
          <span>Excerpt</span>
          <textarea rows={3} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} />
        </label>
        <label className="field">
          <span>Category</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} />
        </label>
        <label className="field">
          <span>Author name</span>
          <input value={authorName} onChange={(event) => setAuthorName(event.target.value)} />
        </label>
        <label className="field">
          <span>Read time</span>
          <input value={readTime} onChange={(event) => setReadTime(event.target.value)} />
        </label>
        <label className="field">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "draft" | "published")}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="field">
          <span>Published at</span>
          <input
            type="datetime-local"
            value={publishedAt}
            onChange={(event) => setPublishedAt(event.target.value)}
          />
        </label>
        <label className="field field-wide">
          <span>Cover image URL</span>
          <input
            value={coverImageUrl}
            onChange={(event) => setCoverImageUrl(event.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="field field-wide">
          <span>Cover image alt text</span>
          <input
            value={coverImageAlt}
            onChange={(event) => setCoverImageAlt(event.target.value)}
            placeholder="Describe the image"
          />
        </label>
        <label className="field field-wide">
          <span>Intro paragraphs</span>
          <textarea
            rows={14}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder={"Paragraph one.\n\nParagraph two.\n\nParagraph three."}
          />
        </label>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="section-heading">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">Story sections</p>
              <h2>Build the article layout</h2>
            </div>
            <button className="secondary-button" type="button" onClick={addSection}>
              Add section
            </button>
          </div>
          <p className="muted">
            Add a heading, body, and optional image for each section. This is what lets one blog
            carry multiple photos cleanly.
          </p>
        </div>

        <div className="page-stack">
          {sections.length === 0 ? (
            <p className="muted">No story sections yet. Add one to start building the article.</p>
          ) : null}

          {sections.map((section, index) => (
            <div key={`section-${index}`} className="card">
              <div className="section-title-row" style={{ marginBottom: 20 }}>
                <div>
                  <p className="eyebrow">Section {index + 1}</p>
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => removeSection(index)}
                >
                  Remove
                </button>
              </div>

              <div className="form-grid">
                <label className="field field-wide">
                  <span>Section heading</span>
                  <input
                    value={section.heading}
                    onChange={(event) => updateSection(index, "heading", event.target.value)}
                  />
                </label>
                <label className="field field-wide">
                  <span>Section body</span>
                  <textarea
                    rows={8}
                    value={section.body}
                    onChange={(event) => updateSection(index, "body", event.target.value)}
                    placeholder={"Paragraph one.\n\nParagraph two."}
                  />
                </label>
                <label className="field field-wide">
                  <span>Section image URL</span>
                  <input
                    value={section.imageUrl}
                    onChange={(event) => updateSection(index, "imageUrl", event.target.value)}
                    placeholder="https://..."
                  />
                </label>
                <label className="field field-wide">
                  <span>Section image alt text</span>
                  <input
                    value={section.imageAlt}
                    onChange={(event) => updateSection(index, "imageAlt", event.target.value)}
                    placeholder="Describe the image"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {previewImage ? (
        <div className="card" style={{ marginTop: 20 }}>
          <p className="eyebrow">Image preview</p>
          <img src={previewImage} alt={coverImageAlt || title || "Blog cover preview"} className="image-preview-thumb" />
        </div>
      ) : null}

      <div className="editor-actions" style={{ marginTop: 20 }}>
        <button className="primary-button" type="button" onClick={() => void handleSave()} disabled={saving}>
          {saving ? "Saving..." : mode === "create" ? "Create blog post" : "Save changes"}
        </button>
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </section>
  );
}
