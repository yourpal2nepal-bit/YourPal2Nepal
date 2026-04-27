import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export type FaqItem = {
  id?: string;
  question: string;
  answer: string;
  category?: string;
  sortOrder: number;
  featured: boolean;
};

const fallbackFaqs: FaqItem[] = [
  {
    question: "Do I need a visa to visit Nepal?",
    answer:
      "Most nationalities require a visa to enter Nepal, but the good news is it is usually easy to get one. Indian citizens do not need a visa. Many other travelers can get a tourist visa on arrival at Kathmandu airport or major land borders.",
    category: "Visa and Entry",
    sortOrder: 10,
    featured: true,
  },
  {
    question: "How do I get a Nepal tourist visa on arrival?",
    answer:
      "At Kathmandu airport, fill out the arrival form, pay the visa fee, submit a passport photo, and collect your visa. Having exact cash and a printed photo usually makes the process smoother.",
    category: "Visa and Entry",
    sortOrder: 20,
    featured: true,
  },
  {
    question: "How much does a Nepal tourist visa cost?",
    answer:
      "Typical tourist visa fees are 15 days for $30 USD, 30 days for $50 USD, and 90 days for $125 USD, though travelers should confirm current rates with official immigration sources before flying.",
    category: "Visa and Entry",
    sortOrder: 30,
    featured: true,
  },
  {
    question: "Can I get a Nepal visa online before I travel?",
    answer:
      "Yes. Nepal has an online pre-application system. You can fill out the form in advance, upload your photo, and receive a pre-approval reference before collecting the visa at entry.",
    category: "Visa and Entry",
    sortOrder: 40,
    featured: true,
  },
  {
    question: "How long can I stay in Nepal on a tourist visa?",
    answer:
      "Tourists can usually stay up to 150 days in one calendar year, depending on their visa type and extensions. The most common starting option is a 30-day visa.",
    sortOrder: 50,
    featured: false,
  },
  {
    question: "How do I extend my Nepal tourist visa?",
    answer:
      "Visa extensions are typically handled at the Department of Immigration in Kathmandu or Pokhara. Bring your passport, photos, and extension fee, and allow enough time before expiry.",
    category: "Visa and Entry",
    sortOrder: 60,
    featured: false,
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

function normalizeFaq(row: Record<string, unknown>): FaqItem {
  return {
    id: typeof row.id === "string" ? row.id : undefined,
    question: String(row.question ?? ""),
    answer: String(row.answer ?? ""),
    category: typeof row.category === "string" ? row.category : undefined,
    sortOrder: Number(row.sort_order ?? 0),
    featured: Boolean(row.is_featured),
  };
}

async function getPublishedFaqsFromSupabase() {
  noStore();
  const supabase = getSupabasePublicClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, category, sort_order, is_featured")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    return null;
  }

  return data.map((row) => normalizeFaq(row as Record<string, unknown>));
}

export async function getAllFaqs() {
  const faqs = await getPublishedFaqsFromSupabase();
  return faqs && faqs.length > 0 ? faqs : fallbackFaqs;
}

export async function getHomepageFaqs(limit = 8) {
  const faqs = await getAllFaqs();
  const featuredFaqs = faqs.filter((faq) => faq.featured);
  const base = featuredFaqs.length > 0 ? featuredFaqs : faqs;
  return base.slice(0, limit);
}

export async function getFaqCategories() {
  const faqs = await getAllFaqs();
  return [...new Set(faqs.map((faq) => faq.category || "General"))];
}

export async function getFaqsGroupedByCategory() {
  const faqs = await getAllFaqs();
  const categories = [...new Set(faqs.map((faq) => faq.category || "General"))];

  return categories.map((category) => ({
    category,
    items: faqs.filter((faq) => (faq.category || "General") === category),
  }));
}

export function buildFaqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
