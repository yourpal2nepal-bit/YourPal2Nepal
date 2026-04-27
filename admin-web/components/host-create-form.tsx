"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function HostCreateForm() {
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState("");
  const [totalReviews, setTotalReviews] = useState("");
  const [verified, setVerified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!userId.trim()) {
      setError("User ID is required.");
      return;
    }

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const { error: insertError } = await supabase.from("hosts").insert({
      user_id: userId.trim(),
      name: name.trim(),
      bio: bio.trim() || null,
      photo_url: photoUrl.trim() || null,
      location: location.trim() || null,
      rating: rating === "" ? null : Number(rating),
      total_reviews: totalReviews === "" ? null : Number(totalReviews),
      verified,
    });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setMessage("Host created successfully.");
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Superadmin</p>
        <h1>Create New Host</h1>
      </section>

      <section className="card form-grid">
        <label className="field">
          <span>User ID *</span>
          <input value={userId} onChange={(e) => setUserId(e.target.value)} />
        </label>
        <label className="field">
          <span>Name *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field field-wide">
          <span>Bio</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} />
        </label>
        <label className="field">
          <span>Photo URL</span>
          <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
        </label>
        <label className="field">
          <span>Location</span>
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label className="field">
          <span>Rating</span>
          <input value={rating} onChange={(e) => setRating(e.target.value)} />
        </label>
        <label className="field">
          <span>Total Reviews</span>
          <input value={totalReviews} onChange={(e) => setTotalReviews(e.target.value)} />
        </label>
        <label className="field checkbox-row">
          <span>Verified</span>
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
        </label>

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="editor-actions field-wide">
          <button className="primary-button" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating..." : "Create Host"}
          </button>
          <Link href="/hosts" className="secondary-link">
            Back to Hosts
          </Link>
        </div>
      </section>
    </div>
  );
}
