"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const STATUS_OPTIONS = ["draft", "scheduled", "published", "archived"] as const;

export function CommunityCreateForm({ actorUserId }: { actorUserId: string }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState("");
  const [category, setCategory] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("draft");
  const [hostUserId, setHostUserId] = useState("");
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    const cleanedWhatsappLink = whatsappLink.trim();
    if (
      cleanedWhatsappLink &&
      !cleanedWhatsappLink.startsWith("https://chat.whatsapp.com/")
    ) {
      setError("WhatsApp link must start with https://chat.whatsapp.com/");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const payload: Record<string, unknown> = {
      name: name.trim(),
      description: description.trim() || null,
      emoji: emoji.trim() || null,
      category: category.trim() || null,
      member_count: 0,
      is_active: isActive,
      image_url: imageUrl.trim() || null,
      whatsapp_link: cleanedWhatsappLink || null,
      status,
      host_user_id: hostUserId.trim() || null,
      created_by_user_id: actorUserId,
      updated_by_user_id: actorUserId,
      updated_at: nowIso,
    };

    if (status === "published") {
      payload.published_at = nowIso;
      payload.published_by_user_id = actorUserId;
    }
    if (status === "scheduled") {
      payload.scheduled_publish_at = scheduledPublishAt || null;
    }

    const { error: insertError } = await supabase.from("communities").insert(payload);

    if (insertError) {
      if (insertError.message.includes("whatsapp_link")) {
        setError(
          "Database is missing the whatsapp_link column. Run supabase/sql/010_add_community_whatsapp_link.sql, then try again."
        );
      } else {
        setError(insertError.message);
      }
      setSaving(false);
      return;
    }

    setMessage("Community created successfully.");
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Superadmin</p>
        <h1>Create New Community</h1>
      </section>

      <section className="card form-grid">
        <label className="field">
          <span>Name *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as (typeof STATUS_OPTIONS)[number])}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-wide">
          <span>Description</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
        </label>
        <label className="field">
          <span>Emoji</span>
          <input value={emoji} onChange={(e) => setEmoji(e.target.value)} />
        </label>
        <label className="field">
          <span>Category</span>
          <input value={category} onChange={(e) => setCategory(e.target.value)} />
        </label>
        <label className="field">
          <span>Member Count</span>
          <input value="Auto (starts at 0)" readOnly />
        </label>
        <label className="field">
          <span>Image URL</span>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
        </label>
        <label className="field field-wide">
          <span>WhatsApp Invite Link (optional)</span>
          <input
            value={whatsappLink}
            onChange={(e) => setWhatsappLink(e.target.value)}
            placeholder="https://chat.whatsapp.com/..."
          />
        </label>
        <label className="field">
          <span>Host User ID</span>
          <input value={hostUserId} onChange={(e) => setHostUserId(e.target.value)} />
        </label>
        <label className="field checkbox-row">
          <span>Active</span>
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        </label>
        {status === "scheduled" ? (
          <label className="field field-wide">
            <span>Scheduled Publish At</span>
            <input type="datetime-local" value={scheduledPublishAt} onChange={(e) => setScheduledPublishAt(e.target.value)} />
          </label>
        ) : null}

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="editor-actions field-wide">
          <button className="primary-button" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating..." : "Create Community"}
          </button>
          <Link href="/communities" className="secondary-link">
            Back to Communities
          </Link>
        </div>
      </section>
    </div>
  );
}
