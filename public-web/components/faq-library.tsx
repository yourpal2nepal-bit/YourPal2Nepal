"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { FaqItem } from "@/lib/faqs";

type FaqGroup = {
  category: string;
  items: FaqItem[];
};

type FaqLibraryProps = {
  groupedFaqs: FaqGroup[];
};

export function FaqLibrary({ groupedFaqs }: FaqLibraryProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    return groupedFaqs
      .filter((group) => activeCategory === "all" || group.category === activeCategory)
      .map((group) => ({
        ...group,
        items: group.items.filter((faq) => {
          if (!normalizedQuery) {
            return true;
          }

          const haystack = `${faq.question} ${faq.answer} ${faq.category ?? ""}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeCategory, groupedFaqs, normalizedQuery]);

  const totalFaqs = groupedFaqs.reduce((count, group) => count + group.items.length, 0);
  const filteredCount = filteredGroups.reduce((count, group) => count + group.items.length, 0);

  return (
    <div className="faq-page-shell">
      <div className="faq-page-top">
        <div className="page-intro faq-page-intro">
          <p className="eyebrow">FAQs</p>
          <h1>Helpful answers before you land in Nepal.</h1>
          <p>
            Clear, practical answers for travelers, locals, and anyone trying to figure things out
            faster.
          </p>
        </div>

        <div className="faq-utility-card">
          <label className="faq-search">
            <span className="faq-search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search visa, entry, community, events..."
              aria-label="Search FAQs"
            />
          </label>

          <div className="faq-summary-row">
            <div className="faq-summary-pill">
              <span>{groupedFaqs.length}</span>
              <small>categories</small>
            </div>
            <div className="faq-summary-pill">
              <span>{totalFaqs}</span>
              <small>questions</small>
            </div>
            <div className="faq-summary-pill">
              <span>{filteredCount}</span>
              <small>results</small>
            </div>
          </div>

          <nav className="faq-category-nav" aria-label="FAQ categories">
            <p className="faq-nav-label">Browse by category</p>
            <div className="faq-category-nav-list">
              <button
                type="button"
                className={`faq-category-chip ${activeCategory === "all" ? "faq-category-chip-active" : ""}`}
                onClick={() => setActiveCategory("all")}
              >
                <span>All</span>
                <span className="faq-category-chip-count">{totalFaqs}</span>
              </button>

              {groupedFaqs.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  className={`faq-category-chip ${activeCategory === group.category ? "faq-category-chip-active" : ""}`}
                  onClick={() => setActiveCategory(group.category)}
                >
                  <span>{group.category}</span>
                  <span className="faq-category-chip-count">{group.items.length}</span>
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <section className="faq-empty-state">
          <p className="eyebrow">No results</p>
          <h2>Nothing matched that search.</h2>
          <p>Try a broader keyword or switch back to all categories.</p>
        </section>
      ) : (
        <div className="faq-category-stack">
          {filteredGroups.map((group) => {
            const slug = group.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");

            return (
              <section key={group.category} className="faq-category-section" id={slug}>
                <div className="faq-category-heading">
                  <p className="eyebrow">Category</p>
                  <h2>{group.category}</h2>
                  <p>{group.items.length} questions in this section.</p>
                </div>

                <div className="faq-category-card">
                  <div className="faq-list faq-list-wide">
                    {group.items.map((faq) => (
                      <details key={faq.id ?? faq.question} className="faq-item">
                        <summary className="faq-question">{faq.question}</summary>
                        <div className="faq-answer">
                          <p>{faq.answer}</p>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
