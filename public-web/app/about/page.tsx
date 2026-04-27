import Image from "next/image";
import { createMetadata } from "@/lib/site";
import { getAboutPageContent } from "@/lib/website-content";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "About",
  description: "A founder-led story about building YourPal2Nepal from a local perspective.",
  path: "/about",
});

export default async function AboutPage() {
  const content = await getAboutPageContent();
  const normalizeContent = (value: unknown) =>
    String(value ?? "")
      .replace(/\\n/g, "\n")
      .trim();
  const imageUrl =
    normalizeContent(content.cards.image_url) ||
    "/images/nepal/nepal-hero-placeholder.svg";
  const imageAlt =
    normalizeContent(content.cards.image_alt) ||
    "Founder visual for YourPal2Nepal";
  const introParagraphs = normalizeContent(content.intro.body)
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const storyParagraphs = normalizeContent(content.cards.body_continued)
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const renderParagraph = (paragraph: string) => {
    const lines = paragraph.split("\n");
    return lines.map((line, index) => (
      <span key={`${line}-${index}`}>
        {line}
        {index < lines.length - 1 ? <br /> : null}
      </span>
    ));
  };

  return (
    <section className="section">
      <div className="shell about-story-shell">
        <div className="about-story-text">
          <div className="page-intro about-story-intro">
            <p className="eyebrow">{String(content.intro.eyebrow ?? "")}</p>
            <h1>{normalizeContent(content.intro.headline)}</h1>
          </div>

          <div className="about-story-content">
            <div className="about-story-body">
              {introParagraphs.map((paragraph) => (
                <p key={paragraph}>{renderParagraph(paragraph)}</p>
              ))}
              {storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{renderParagraph(paragraph)}</p>
              ))}
            </div>

            <div className="about-story-closing">
              <p>{renderParagraph(normalizeContent(content.cards.closing))}</p>
            </div>

            <div className="about-signature">
              <p>{normalizeContent(content.cards.signature_prefix)}</p>
              <em>{normalizeContent(content.cards.signature_name)}</em>
            </div>
          </div>
        </div>

        <div className="about-story-visual">
          <div className="about-story-image-frame">
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              className="about-story-image"
              sizes="(max-width: 900px) 100vw, 40vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
