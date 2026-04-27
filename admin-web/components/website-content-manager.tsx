"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  getDefaultSectionContent,
  getSectionDefinitionsForPages,
  getSectionId,
  type WebsiteContentRow,
  type WebsiteSectionContent,
  type WebsiteSectionDefinition,
  type WebsiteFieldDefinition,
  websiteSectionDefinitions,
} from "@/lib/website-cms";

type WebsiteContentManagerProps = {
  actorUserId: string;
  rows: WebsiteContentRow[];
  pageKeys?: string[];
  title?: string;
  description?: string;
  eyebrow?: string;
};

type SaveState = {
  type: "idle" | "saving" | "success" | "error";
  message?: string;
};

function getFieldValue(content: WebsiteSectionContent, field: WebsiteFieldDefinition) {
  const rawValue = content[field.key];

  if (field.type === "list") {
    return Array.isArray(rawValue) ? rawValue.join("\n") : "";
  }

  return typeof rawValue === "string" ? rawValue : "";
}

function normalizeFieldValue(field: WebsiteFieldDefinition, value: string) {
  if (field.type === "list") {
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return value.trim();
}

function getSectionContent(
  rowsBySection: Map<string, WebsiteContentRow>,
  definition: WebsiteSectionDefinition
) {
  const row = rowsBySection.get(getSectionId(definition.pageKey, definition.sectionKey));
  return {
    ...getDefaultSectionContent(definition.pageKey, definition.sectionKey),
    ...(row?.content ?? {}),
  };
}

export function WebsiteContentManager({
  actorUserId,
  rows,
  pageKeys,
  title = "Manage public website content",
  description = "Use this page for website hero copy, page intros, CTA labels, image URLs, and section text.",
  eyebrow = "Website CMS",
}: WebsiteContentManagerProps) {
  const definitions = useMemo(
    () => (pageKeys ? getSectionDefinitionsForPages(pageKeys) : websiteSectionDefinitions),
    [pageKeys]
  );
  const rowsBySection = useMemo(
    () =>
      new Map(rows.map((row) => [getSectionId(row.page_key, row.section_key), row] as const)),
    [rows]
  );

  const initialContent = useMemo(() => {
    const nextState: Record<string, WebsiteSectionContent> = {};
    for (const definition of definitions) {
      nextState[getSectionId(definition.pageKey, definition.sectionKey)] = getSectionContent(
        rowsBySection,
        definition
      );
    }
    return nextState;
  }, [definitions, rowsBySection]);

  const initialStatuses = useMemo(() => {
    const nextState: Record<string, "draft" | "published"> = {};
    for (const definition of definitions) {
      const row = rowsBySection.get(getSectionId(definition.pageKey, definition.sectionKey));
      nextState[getSectionId(definition.pageKey, definition.sectionKey)] = row?.status ?? "draft";
    }
    return nextState;
  }, [definitions, rowsBySection]);

  const [contentBySection, setContentBySection] = useState(initialContent);
  const [statusBySection, setStatusBySection] = useState(initialStatuses);
  const [saveStateBySection, setSaveStateBySection] = useState<Record<string, SaveState>>({});

  const groupedSections = useMemo(() => {
    const groups = new Map<string, WebsiteSectionDefinition[]>();
    for (const definition of definitions) {
      const group = groups.get(definition.pageKey) ?? [];
      group.push(definition);
      groups.set(definition.pageKey, group);
    }
    return [...groups.entries()];
  }, [definitions]);

  function updateField(sectionId: string, field: WebsiteFieldDefinition, value: string) {
    setContentBySection((current) => ({
      ...current,
      [sectionId]: {
        ...current[sectionId],
        [field.key]: normalizeFieldValue(field, value),
      },
    }));
  }

  async function saveSection(definition: WebsiteSectionDefinition) {
    const sectionId = getSectionId(definition.pageKey, definition.sectionKey);
    const supabase = createClient();

    setSaveStateBySection((current) => ({
      ...current,
      [sectionId]: { type: "saving" },
    }));

    const payload = {
      platform: "website" as const,
      page_key: definition.pageKey,
      section_key: definition.sectionKey,
      status: statusBySection[sectionId] ?? "draft",
      content: contentBySection[sectionId] ?? {},
      updated_by_user_id: actorUserId,
    };

    const { error } = await supabase
      .from("website_content_sections")
      .upsert(payload, {
        onConflict: "platform,page_key,section_key",
      })
      .select("id")
      .single();

    if (error) {
      setSaveStateBySection((current) => ({
        ...current,
        [sectionId]: { type: "error", message: error.message },
      }));
      return;
    }

    setSaveStateBySection((current) => ({
      ...current,
      [sectionId]: { type: "success", message: "Saved to Supabase." },
    }));
  }

  return (
    <div className="page-stack">
      <div className="card">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="muted">{description}</p>
      </div>

      {groupedSections.map(([pageKey, sections]) => (
        <section key={pageKey} className="page-stack">
          <div className="section-heading">
            <p className="eyebrow">Page</p>
            <h2 className="section-heading-title">
              {pageKey.charAt(0).toUpperCase()}
              {pageKey.slice(1)}
            </h2>
          </div>

          <div className="website-section-grid">
            {sections.map((definition) => {
              const sectionId = getSectionId(definition.pageKey, definition.sectionKey);
              const content = contentBySection[sectionId] ?? {};
              const saveState = saveStateBySection[sectionId];

              return (
                <article key={sectionId} className="card website-section-card">
                  <div className="website-section-card-header">
                    <div>
                      <p className="eyebrow">{definition.pageKey}</p>
                      <h3>{definition.label.replace(`${definition.pageKey.charAt(0).toUpperCase()}${definition.pageKey.slice(1)} · `, "")}</h3>
                      <p className="muted">{definition.description}</p>
                    </div>

                    <label className="field field-inline">
                      <span>Status</span>
                      <select
                        value={statusBySection[sectionId] ?? "draft"}
                        onChange={(event) =>
                          setStatusBySection((current) => ({
                            ...current,
                            [sectionId]: event.target.value as "draft" | "published",
                          }))
                        }
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </label>
                  </div>

                  <div className="website-section-fields">
                    {definition.fields.map((field) => (
                      <label key={field.key} className="field">
                        <span>{field.label}</span>
                        {field.type === "textarea" || field.type === "list" ? (
                          <textarea
                            rows={field.type === "list" ? 5 : 4}
                            placeholder={field.placeholder}
                            value={getFieldValue(content, field)}
                            onChange={(event) => updateField(sectionId, field, event.target.value)}
                          />
                        ) : (
                          <input
                            type={field.type === "url" ? "url" : "text"}
                            placeholder={field.placeholder}
                            value={getFieldValue(content, field)}
                            onChange={(event) => updateField(sectionId, field, event.target.value)}
                          />
                        )}
                        {field.help ? <p className="field-help">{field.help}</p> : null}
                      </label>
                    ))}
                  </div>

                  <div className="website-section-actions">
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => void saveSection(definition)}
                      disabled={saveState?.type === "saving"}
                    >
                      {saveState?.type === "saving" ? "Saving..." : "Save section"}
                    </button>

                    {saveState?.type === "success" ? (
                      <p className="success-text">{saveState.message}</p>
                    ) : null}
                    {saveState?.type === "error" ? (
                      <p className="error-text">{saveState.message}</p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
