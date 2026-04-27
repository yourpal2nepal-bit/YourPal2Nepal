"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type EventCreateFormProps = {
  actorUserId: string;
};

const STATUS_OPTIONS = ["draft", "scheduled", "published", "archived"] as const;

type CommunityOption = {
  id: string;
  name: string | null;
};

type HostOption = {
  id: string;
  user_id: string | null;
  name: string | null;
};

export function EventCreateForm({ actorUserId }: EventCreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [emoji, setEmoji] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("NPR");
  const [attendeeCount, setAttendeeCount] = useState("0");
  const [maxAttendees, setMaxAttendees] = useState("");
  const [gradientFrom, setGradientFrom] = useState("#2DC4D4");
  const [gradientTo, setGradientTo] = useState("#1DA4B3");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("draft");
  const [imageUrl, setImageUrl] = useState("");
  const [capacity, setCapacity] = useState("");
  const [hostUserId, setHostUserId] = useState("");
  const [hostOptions, setHostOptions] = useState<HostOption[]>([]);
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [communityOptions, setCommunityOptions] = useState<CommunityOption[]>([]);

  useEffect(() => {
    async function loadCommunities() {
      const supabase = createClient();
      const { data } = await supabase
        .from("communities")
        .select("id, name")
        .order("name", { ascending: true });
      setCommunityOptions(data ?? []);
    }
    void loadCommunities();
  }, []);

  useEffect(() => {
    async function loadHosts() {
      const supabase = createClient();
      const { data } = await supabase
        .from("hosts")
        .select("id, user_id, name")
        .order("name", { ascending: true });
      setHostOptions(data ?? []);
    }
    void loadHosts();
  }, []);

  async function handleCreate() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    if (!eventDate.trim()) {
      setError("Event date is required.");
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);

    const nowIso = new Date().toISOString();
    const supabase = createClient();

    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim() || null,
      location: location.trim() || null,
      event_date: eventDate || null,
      event_time: eventTime.trim() || null,
      emoji: emoji.trim() || null,
      category: category || null,
      price: price === "" ? null : Number(price),
      currency: currency.trim() || null,
      attendee_count: attendeeCount === "" ? 0 : Number(attendeeCount),
      max_attendees: maxAttendees === "" ? null : Number(maxAttendees),
      gradient_from: gradientFrom.trim() || null,
      gradient_to: gradientTo.trim() || null,
      status,
      image_url: imageUrl.trim() || null,
      capacity: capacity === "" ? null : Number(capacity),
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
    } else {
      payload.scheduled_publish_at = null;
    }

    const { error: insertError } = await supabase.from("events").insert(payload);

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setMessage("Event created successfully.");
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Superadmin</p>
        <h1>Create New Event</h1>
        <p className="muted">
          This creates a new row in the shared <code className="inline">events</code> table.
        </p>
      </section>

      <section className="card form-grid">
        <label className="field">
          <span>Title *</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>

        <label className="field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value as typeof STATUS_OPTIONS[number])}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Event Date *</span>
          <input
            type="date"
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Event Time</span>
          <input value={eventTime} onChange={(event) => setEventTime(event.target.value)} />
        </label>

        <label className="field">
          <span>Location</span>
          <input value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>

        <label className="field">
          <span>Community Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">No community link</option>
            {communityOptions.map((community) => (
              <option key={community.id} value={community.id}>
                {community.name || community.id}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Emoji</span>
          <input value={emoji} onChange={(event) => setEmoji(event.target.value)} />
        </label>

        <label className="field">
          <span>Image URL</span>
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </label>

        <label className="field">
          <span>Price</span>
          <input value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>

        <label className="field">
          <span>Currency</span>
          <input value={currency} onChange={(event) => setCurrency(event.target.value)} />
        </label>

        <label className="field">
          <span>Attendee Count</span>
          <input value={attendeeCount} onChange={(event) => setAttendeeCount(event.target.value)} />
        </label>

        <label className="field">
          <span>Max Attendees</span>
          <input value={maxAttendees} onChange={(event) => setMaxAttendees(event.target.value)} />
        </label>

        <label className="field">
          <span>Capacity</span>
          <input value={capacity} onChange={(event) => setCapacity(event.target.value)} />
        </label>

        <label className="field">
          <span>Host Profile (optional)</span>
          <select
            value={hostUserId}
            onChange={(event) => setHostUserId(event.target.value)}
          >
            <option value="">No host</option>
            {hostOptions.map((host) => (
              <option key={host.id} value={host.user_id || ""}>
                {host.name || "Unnamed host"} ({host.user_id || "no user id"})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Host User ID (manual override)</span>
          <input value={hostUserId} onChange={(event) => setHostUserId(event.target.value)} />
        </label>

        <label className="field">
          <span>Gradient From</span>
          <input value={gradientFrom} onChange={(event) => setGradientFrom(event.target.value)} />
        </label>

        <label className="field">
          <span>Gradient To</span>
          <input value={gradientTo} onChange={(event) => setGradientTo(event.target.value)} />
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

        <label className="field field-wide">
          <span>Description</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={6}
          />
        </label>

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="editor-actions field-wide">
          <button className="primary-button" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating..." : "Create Event"}
          </button>
          <Link href="/events" className="secondary-link">
            Back to Events
          </Link>
        </div>
      </section>
    </div>
  );
}
