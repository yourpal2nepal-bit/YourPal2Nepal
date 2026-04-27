"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/status-badge";

type CommunityRecord = {
  id: string;
  name: string | null;
  description: string | null;
  category: string | null;
  emoji: string | null;
  image_url: string | null;
  whatsapp_link: string | null;
  member_count: number | null;
  is_active: boolean | null;
  status: string | null;
  scheduled_publish_at: string | null;
};

export function CommunityEditor({
  id,
  actorUserId,
}: {
  id: string;
  actorUserId: string;
}) {
  const [record, setRecord] = useState<CommunityRecord | null>(null);
  const [loadingRecord, setLoadingRecord] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [emoji, setEmoji] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [status, setStatus] = useState("draft");
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("communities")
        .select("*")
        .eq("id", id)
        .single();

      if (loadError || !data) {
        setError(loadError?.message || "Could not load this community.");
        setLoadingRecord(false);
        return;
      }

      setRecord(data);
      setName(data.name ?? "");
      setDescription(data.description ?? "");
      setCategory(data.category ?? "");
      setEmoji(data.emoji ?? "");
      setImageUrl(data.image_url ?? "");
      setWhatsappLink(data.whatsapp_link ?? "");
      setIsActive(Boolean(data.is_active ?? true));
      setStatus(String(data.status ?? "draft"));
      setScheduledPublishAt(String(data.scheduled_publish_at ?? ""));
      setLoadingRecord(false);
    }

    void load();
  }, [id]);

  async function persist(nextStatus?: string) {
    setSaving(true);
    setMessage(null);
    setError(null);

    const cleanedWhatsappLink = whatsappLink.trim();
    if (
      cleanedWhatsappLink &&
      !cleanedWhatsappLink.startsWith("https://chat.whatsapp.com/")
    ) {
      setError("WhatsApp link must start with https://chat.whatsapp.com/");
      setSaving(false);
      return;
    }

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const resolvedStatus = (nextStatus || status || "draft").toLowerCase();
    const payload: Record<string, unknown> = {
      name,
      description,
      category,
      emoji,
      image_url: imageUrl || null,
      whatsapp_link: cleanedWhatsappLink || null,
      is_active: isActive,
      status: resolvedStatus,
      scheduled_publish_at: resolvedStatus === "scheduled" ? scheduledPublishAt || null : null,
      updated_by_user_id: actorUserId,
      updated_at: nowIso,
    };

    if (resolvedStatus === "published") {
      payload.published_at = nowIso;
      payload.published_by_user_id = actorUserId;
      payload.archived_at = null;
      payload.archived_by_user_id = null;
    }

    if (resolvedStatus === "archived") {
      payload.archived_at = nowIso;
      payload.archived_by_user_id = actorUserId;
    }

    const { error: updateError } = await supabase
      .from("communities")
      .update(payload)
      .eq("id", id);

    if (updateError) {
      if (updateError.message.includes("whatsapp_link")) {
        setError(
          "Database is missing the whatsapp_link column. Run supabase/sql/010_add_community_whatsapp_link.sql, then refresh Supabase schema cache."
        );
      } else {
        setError(updateError.message);
      }
      setSaving(false);
      return;
    }

    setStatus(resolvedStatus);
    setMessage(
      resolvedStatus === "published"
        ? "Community published."
        : resolvedStatus === "draft"
          ? "Community saved as draft."
          : resolvedStatus === "archived"
            ? "Community archived."
            : "Community updated."
    );
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Edit Community</p>
        <h1>{record?.name || "Community"}</h1>
        <StatusBadge status={status} />
      </section>

      <section className="card form-grid">
        {loadingRecord ? <p className="muted field-wide">Loading community...</p> : null}

        <label className="field">
          <span>Name</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <label className="field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="draft">draft</option>
            <option value="scheduled">scheduled</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </label>

        <label className="field field-wide">
          <span>Description</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={6}
          />
        </label>

        <label className="field">
          <span>Emoji</span>
          <input value={emoji} onChange={(event) => setEmoji(event.target.value)} />
        </label>

        <label className="field">
          <span>Category</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} />
        </label>

        <label className="field">
          <span>Image URL</span>
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </label>

        <label className="field field-wide">
          <span>WhatsApp Invite Link (optional)</span>
          <input
            value={whatsappLink}
            onChange={(event) => setWhatsappLink(event.target.value)}
            placeholder="https://chat.whatsapp.com/..."
          />
        </label>

        <label className="field">
          <span>Member Count</span>
          <input value={String(record?.member_count ?? 0)} readOnly />
        </label>

        <label className="field checkbox-row">
          <span>Active</span>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
        </label>

        {status === "scheduled" ? (
          <label className="field field-wide">
            <span>Scheduled Publish At</span>
            <input
              type="datetime-local"
              value={scheduledPublishAt}
              onChange={(event) => setScheduledPublishAt(event.target.value)}
            />
          </label>
        ) : null}

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="status-actions field-wide">
          <button className="secondary-button" onClick={() => void persist("draft")} disabled={saving}>
            Save Draft
          </button>
          <button className="primary-button" onClick={() => void persist("published")} disabled={saving}>
            {status === "published" ? "Republish" : "Publish"}
          </button>
          <button className="secondary-button" onClick={() => void persist("archived")} disabled={saving}>
            Archive
          </button>
        </div>

        <div className="editor-actions field-wide">
          <Link href="/communities" className="secondary-link">
            Back to Communities
          </Link>
        </div>
      </section>
    </div>
  );
}
