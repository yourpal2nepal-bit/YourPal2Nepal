"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type HostRecord = {
  id: string;
  user_id: string | null;
  name: string | null;
  bio: string | null;
  photo_url: string | null;
  location: string | null;
  rating: number | null;
  total_reviews: number | null;
  verified: boolean | null;
};

export function HostEditor({ id }: { id: string }) {
  const [record, setRecord] = useState<HostRecord | null>(null);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    async function loadHost() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("hosts")
        .select("*")
        .eq("id", id)
        .single();

      if (loadError || !data) {
        setError(loadError?.message || "Could not load host.");
        setLoading(false);
        return;
      }

      setRecord(data);
      setUserId(data.user_id ?? "");
      setName(data.name ?? "");
      setBio(data.bio ?? "");
      setPhotoUrl(data.photo_url ?? "");
      setLocation(data.location ?? "");
      setRating(data.rating != null ? String(data.rating) : "");
      setTotalReviews(data.total_reviews != null ? String(data.total_reviews) : "");
      setVerified(Boolean(data.verified));
      setLoading(false);
    }

    void loadHost();
  }, [id]);

  async function handleSave() {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("hosts")
      .update({
        user_id: userId.trim() || null,
        name: name.trim(),
        bio: bio.trim() || null,
        photo_url: photoUrl.trim() || null,
        location: location.trim() || null,
        rating: rating === "" ? null : Number(rating),
        total_reviews: totalReviews === "" ? null : Number(totalReviews),
        verified,
      })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setMessage("Host updated successfully.");
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Superadmin</p>
        <h1>{record?.name || "Edit Host"}</h1>
        <p className="muted">Update host details, profile image, and trust indicators.</p>
      </section>

      <section className="card form-grid">
        {loading ? <p className="muted field-wide">Loading host...</p> : null}

        <label className="field">
          <span>Name *</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <label className="field">
          <span>User ID</span>
          <input value={userId} onChange={(event) => setUserId(event.target.value)} />
        </label>

        <label className="field field-wide">
          <span>Bio</span>
          <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={5} />
        </label>

        <label className="field">
          <span>Photo URL</span>
          <input value={photoUrl} onChange={(event) => setPhotoUrl(event.target.value)} />
        </label>

        <label className="field">
          <span>Location</span>
          <input value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>

        <label className="field">
          <span>Rating</span>
          <input value={rating} onChange={(event) => setRating(event.target.value)} />
        </label>

        <label className="field">
          <span>Total Reviews</span>
          <input value={totalReviews} onChange={(event) => setTotalReviews(event.target.value)} />
        </label>

        <label className="field checkbox-row">
          <span>Verified</span>
          <input
            type="checkbox"
            checked={verified}
            onChange={(event) => setVerified(event.target.checked)}
          />
        </label>

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="editor-actions field-wide">
          <button className="primary-button" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Host"}
          </button>
          <Link href="/hosts" className="secondary-link">
            Back to Hosts
          </Link>
        </div>
      </section>
    </div>
  );
}
