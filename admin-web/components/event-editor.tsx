"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/status-badge";

type EventRecord = {
  id: string;
  title: string | null;
  description: string | null;
  location: string | null;
  image_url: string | null;
  event_date: string | null;
  event_time: string | null;
  emoji: string | null;
  category: string | null;
  price: number | null;
  currency: string | null;
  attendee_count: number | null;
  max_attendees: number | null;
  gradient_from: string | null;
  gradient_to: string | null;
  status: string | null;
  host_user_id: string | null;
  scheduled_publish_at: string | null;
  capacity: number | null;
  [key: string]: unknown;
};

type CommunityOption = {
  id: string;
  name: string | null;
};

type HostOption = {
  id: string;
  user_id: string | null;
  name: string | null;
};

export function EventEditor({
  id,
  actorUserId,
}: {
  id: string;
  actorUserId: string;
}) {
  const [record, setRecord] = useState<EventRecord | null>(null);
  const [loadingRecord, setLoadingRecord] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [emoji, setEmoji] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("");
  const [attendeeCount, setAttendeeCount] = useState("");
  const [maxAttendees, setMaxAttendees] = useState("");
  const [gradientFrom, setGradientFrom] = useState("");
  const [gradientTo, setGradientTo] = useState("");
  const [status, setStatus] = useState("draft");
  const [hostUserId, setHostUserId] = useState("");
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [capacity, setCapacity] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [communityOptions, setCommunityOptions] = useState<CommunityOption[]>([]);
  const [hostOptions, setHostOptions] = useState<HostOption[]>([]);

  const categoryOptions = useMemo(() => {
    const options = [...communityOptions];
    if (category && !options.some((community) => community.id === category)) {
      options.unshift({ id: category, name: `Current value (${category})` });
    }
    return options;
  }, [communityOptions, category]);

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

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .single();

      if (loadError || !data) {
        setError(loadError?.message || "Could not load this event.");
        setLoadingRecord(false);
        return;
      }

      setRecord(data);
      setTitle(data.title ?? "");
      setDescription(data.description ?? "");
      setLocation(data.location ?? "");
      setImageUrl(data.image_url ?? "");
      setEventDate(data.event_date ?? "");
      setEventTime(data.event_time ?? "");
      setEmoji(data.emoji ?? "");
      setCategory(data.category ?? "");
      setPrice(String(data.price ?? ""));
      setCurrency(data.currency ?? "");
      setAttendeeCount(String(data.attendee_count ?? ""));
      setMaxAttendees(String(data.max_attendees ?? ""));
      setGradientFrom(data.gradient_from ?? "");
      setGradientTo(data.gradient_to ?? "");
      setStatus(data.status ?? "draft");
      setHostUserId(data.host_user_id ?? "");
      setScheduledPublishAt(data.scheduled_publish_at ?? "");
      setCapacity(String(data.capacity ?? ""));
      setLoadingRecord(false);
    }

    void load();
  }, [id]);

  async function persist(nextStatus?: string) {
    setSaving(true);
    setMessage(null);
    setError(null);

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const resolvedStatus = (nextStatus || status || "draft").toLowerCase();
    const { error: updateError } = await supabase
      .from("events")
      .update({
        title,
        description,
        location,
        image_url: imageUrl || null,
        event_date: eventDate || null,
        event_time: eventTime || null,
        emoji: emoji || null,
        category: category || null,
        price: price === "" ? null : Number(price),
        currency: currency || null,
        attendee_count: attendeeCount === "" ? null : Number(attendeeCount),
        max_attendees: maxAttendees === "" ? null : Number(maxAttendees),
        gradient_from: gradientFrom || null,
        gradient_to: gradientTo || null,
        status: resolvedStatus || null,
        host_user_id: hostUserId || null,
        scheduled_publish_at: resolvedStatus === "scheduled" ? scheduledPublishAt || null : null,
        capacity: capacity === "" ? null : Number(capacity),
        updated_by_user_id: actorUserId,
        updated_at: nowIso,
        published_at: resolvedStatus === "published" ? nowIso : null,
        published_by_user_id: resolvedStatus === "published" ? actorUserId : null,
        archived_at: resolvedStatus === "archived" ? nowIso : null,
        archived_by_user_id: resolvedStatus === "archived" ? actorUserId : null,
      })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setStatus(resolvedStatus);
    setMessage(
      resolvedStatus === "published"
        ? "Event published."
        : resolvedStatus === "draft"
          ? "Event saved as draft."
          : resolvedStatus === "archived"
            ? "Event archived."
            : "Event updated."
    );
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Edit Event</p>
        <h1>{record?.title || "Event"}</h1>
        <StatusBadge status={status} />
        <p className="muted">
          This updates the same event row the mobile app is already showing.
        </p>
        <p className="muted">
          <a href={`/events/${id}/attendees`} className="secondary-link">
            View RSVP list
          </a>
        </p>
      </section>

      <section className="card form-grid">
        {loadingRecord ? <p className="muted field-wide">Loading event...</p> : null}

        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>

        <label className="field">
          <span>Location</span>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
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

        <label className="field">
          <span>Image URL</span>
          <input
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Event Date</span>
          <input
            type="date"
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Event Time</span>
          <input
            value={eventTime}
            onChange={(event) => setEventTime(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Community Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">No community link</option>
            {categoryOptions.map((community) => (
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
          <span>Price</span>
          <input value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>

        <label className="field">
          <span>Currency</span>
          <input
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Attendee Count</span>
          <input
            value={attendeeCount}
            onChange={(event) => setAttendeeCount(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Max Attendees</span>
          <input
            value={maxAttendees}
            onChange={(event) => setMaxAttendees(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Gradient From</span>
          <input
            value={gradientFrom}
            onChange={(event) => setGradientFrom(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Gradient To</span>
          <input
            value={gradientTo}
            onChange={(event) => setGradientTo(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Capacity</span>
          <input
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
          />
        </label>

        <label className="field">
          <span>Host Profile</span>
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
          <input
            value={hostUserId}
            onChange={(event) => setHostUserId(event.target.value)}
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
          <Link href="/events" className="secondary-link">
            Back to Events
          </Link>
        </div>
      </section>
    </div>
  );
}
