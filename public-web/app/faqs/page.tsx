import { buildFaqSchema, getFaqsGroupedByCategory } from "@/lib/faqs";
import { createMetadata } from "@/lib/site";
import { FaqLibrary } from "@/components/faq-library";

export const metadata = createMetadata({
  title: "FAQs",
  description:
    "Frequently asked questions about visiting Nepal, starting with visa and entry guidance for travelers.",
  path: "/faqs",
});

export default async function FaqPage() {
  const groupedFaqs = (await getFaqsGroupedByCategory()).sort((a, b) => {
    if (a.category === "Visa and Entry") return -1;
    if (b.category === "Visa and Entry") return 1;
    return a.category.localeCompare(b.category);
  });
  const faqSchema = buildFaqSchema(groupedFaqs.flatMap((group) => group.items));

  return (
    <>
      {groupedFaqs.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}

      <section className="section">
        <div className="shell">
          <FaqLibrary groupedFaqs={groupedFaqs} />
        </div>
      </section>
    </>
  );
}
