"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/status-badge";

type HostOption = {
  id: string;
  user_id: string | null;
  name: string | null;
};

type ExperienceRecord = {
  id: string;
  title: string | null;
  description: string | null;
  location: string | null;
  image_url: string | null;
  duration_text: string | null;
  duration_days: number | null;
  category: string | null;
  currency: string | null;
  price: number | null;
  capacity: number | null;
  next_date: string | null;
  is_available: boolean | null;
  available_from: string | null;
  available_until: string | null;
  unavailable_reason: string | null;
  booking_notice: string | null;
  host_id: string | null;
  host_user_id: string | null;
  status: string | null;
  scheduled_publish_at: string | null;
  [key: string]: unknown;
};

type AvailabilityRange = {
  id?: string;
  starts_on: string;
  ends_on: string;
  note: string;
};

type PriceTier = {
  id?: string;
  min_people: string;
  max_people: string;
  price_per_person: string;
};

function getLegacyWindowFromRanges(ranges: AvailabilityRange[]) {
  const validRanges = ranges.filter((range) => range.starts_on.trim() !== "");
  if (validRanges.length === 0) {
    return { availableFrom: null, availableUntil: null };
  }

  const starts = validRanges.map((range) => range.starts_on).sort();
  const ends = validRanges
    .map((range) => range.ends_on.trim())
    .filter((value) => value !== "")
    .sort();

  return {
    availableFrom: starts[0] || null,
    availableUntil: ends.length > 0 ? ends[ends.length - 1] : null,
  };
}

export function ExperienceEditor({
  id,
  actorUserId,
}: {
  id: string;
  actorUserId: string;
}) {
  const [record, setRecord] = useState<ExperienceRecord | null>(null);
  const [loadingRecord, setLoadingRecord] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [durationText, setDurationText] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [category, setCategory] = useState("");
  const [currency, setCurrency] = useState("");
  const [price, setPrice] = useState("");
  const [capacity, setCapacity] = useState("");
  const [nextDate, setNextDate] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [availabilityRanges, setAvailabilityRanges] = useState<AvailabilityRange[]>([
    { starts_on: "", ends_on: "", note: "" },
  ]);
  const [priceTiers, setPriceTiers] = useState<PriceTier[]>([
    { min_people: "", max_people: "", price_per_person: "" },
  ]);
  const [unavailableReason, setUnavailableReason] = useState("");
  const [bookingNotice, setBookingNotice] = useState("");
  const [hostId, setHostId] = useState("");
  const [hostUserId, setHostUserId] = useState("");
  const [hostOptions, setHostOptions] = useState<HostOption[]>([]);
  const [status, setStatus] = useState("draft");
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        .from("experiences")
        .select("*")
        .eq("id", id)
        .single();

      if (loadError || !data) {
        setError(loadError?.message || "Could not load this experience.");
        setLoadingRecord(false);
        return;
      }

      const { data: rangeData, error: rangeError } = await supabase
        .from("experience_availability_ranges")
        .select("id, starts_on, ends_on, note")
        .eq("experience_id", id)
        .order("starts_on", { ascending: true });
      const { data: tierData, error: tierError } = await supabase
        .from("experience_price_tiers")
        .select("id, min_people, max_people, price_per_person")
        .eq("experience_id", id)
        .eq("is_active", true)
        .order("min_people", { ascending: true });

      setRecord(data);
      setTitle(data.title ?? "");
      setDescription(data.description ?? "");
      setLocation(data.location ?? "");
      setImageUrl(data.image_url ?? "");
      setDurationText(data.duration_text ?? "");
      setDurationDays(String(data.duration_days ?? ""));
      setCategory(data.category ?? "");
      setCurrency(data.currency ?? "");
      setPrice(String(data.price ?? ""));
      setCapacity(String(data.capacity ?? ""));
      setNextDate(String(data.next_date ?? ""));
      setIsAvailable(Boolean(data.is_available ?? true));
      setUnavailableReason(String(data.unavailable_reason ?? ""));
      setBookingNotice(String(data.booking_notice ?? ""));
      setHostId(String(data.host_id ?? ""));
      setHostUserId(String(data.host_user_id ?? ""));
      setStatus(String(data.status ?? "draft"));
      setScheduledPublishAt(String(data.scheduled_publish_at ?? ""));

      if (rangeError) {
        setAvailabilityRanges([
          {
            starts_on: String(data.available_from ?? ""),
            ends_on: String(data.available_until ?? ""),
            note: "",
          },
        ]);
      } else {
        const normalized =
          rangeData?.map((range) => ({
            id: String(range.id),
            starts_on: String(range.starts_on ?? ""),
            ends_on: String(range.ends_on ?? ""),
            note: String(range.note ?? ""),
          })) ?? [];
        setAvailabilityRanges(normalized.length > 0 ? normalized : [{ starts_on: "", ends_on: "", note: "" }]);
      }

      if (tierError) {
        setPriceTiers([{ min_people: "", max_people: "", price_per_person: "" }]);
      } else {
        const normalizedTiers =
          tierData?.map((tier) => ({
            id: String(tier.id),
            min_people: String(tier.min_people ?? ""),
            max_people: String(tier.max_people ?? ""),
            price_per_person: String(tier.price_per_person ?? ""),
          })) ?? [];
        setPriceTiers(
          normalizedTiers.length > 0
            ? normalizedTiers
            : [{ min_people: "", max_people: "", price_per_person: "" }]
        );
      }

      setLoadingRecord(false);
    }

    void load();
  }, [id]);

  function addRangeRow() {
    setAvailabilityRanges((current) => [...current, { starts_on: "", ends_on: "", note: "" }]);
  }

  function removeRangeRow(index: number) {
    setAvailabilityRanges((current) =>
      current.length === 1 ? [{ starts_on: "", ends_on: "", note: "" }] : current.filter((_, i) => i !== index)
    );
  }

  function updateRange(index: number, key: keyof AvailabilityRange, value: string) {
    setAvailabilityRanges((current) =>
      current.map((range, i) => (i === index ? { ...range, [key]: value } : range))
    );
  }

  function addTierRow() {
    setPriceTiers((current) => [...current, { min_people: "", max_people: "", price_per_person: "" }]);
  }

  function removeTierRow(index: number) {
    setPriceTiers((current) =>
      current.length === 1
        ? [{ min_people: "", max_people: "", price_per_person: "" }]
        : current.filter((_, i) => i !== index)
    );
  }

  function updateTier(index: number, key: keyof PriceTier, value: string) {
    setPriceTiers((current) => current.map((tier, i) => (i === index ? { ...tier, [key]: value } : tier)));
  }

  async function persist(nextStatus?: string) {
    const hasInvalidRange = availabilityRanges.some((range) => {
      if (!range.starts_on.trim()) return false;
      return Boolean(range.ends_on.trim()) && range.ends_on < range.starts_on;
    });

    if (hasInvalidRange) {
      setError("Each date range must have 'until' on or after 'from'.");
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const resolvedStatus = (nextStatus || status || "draft").toLowerCase();
    const normalizedRanges = availabilityRanges.filter((range) => range.starts_on.trim() !== "");
    const normalizedTiers = priceTiers.filter(
      (tier) => tier.min_people.trim() !== "" && tier.price_per_person.trim() !== ""
    );
    const legacyWindow = getLegacyWindowFromRanges(normalizedRanges);

    const hasInvalidTier = normalizedTiers.some((tier) => {
      const minPeople = Number(tier.min_people);
      const maxPeople = tier.max_people.trim() === "" ? null : Number(tier.max_people);
      const pricePerPerson = Number(tier.price_per_person);
      if (Number.isNaN(minPeople) || minPeople < 1) return true;
      if (Number.isNaN(pricePerPerson) || pricePerPerson < 0) return true;
      if (maxPeople !== null && (Number.isNaN(maxPeople) || maxPeople < minPeople)) return true;
      return false;
    });
    if (hasInvalidTier) {
      setError("Each price tier must have valid numbers. Max people must be blank or >= min people.");
      setSaving(false);
      return;
    }

    const payload: Record<string, unknown> = {
      title,
      description,
      location,
      image_url: imageUrl || null,
      duration_text: durationText || null,
      duration_days: durationDays === "" ? null : Number(durationDays),
      category: category || null,
      currency: currency || null,
      price: price === "" ? null : Number(price),
      capacity: capacity === "" ? null : Number(capacity),
      next_date: nextDate || null,
      is_available: isAvailable,
      available_from: legacyWindow.availableFrom,
      available_until: legacyWindow.availableUntil,
      unavailable_reason: unavailableReason || null,
      booking_notice: bookingNotice || null,
      host_id: hostId || null,
      host_user_id: hostUserId || null,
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
      .from("experiences")
      .update(payload)
      .eq("id", id);

    if (updateError) {
      if (
        updateError.message.includes("duration_days") ||
        updateError.message.includes("is_available") ||
        updateError.message.includes("available_from") ||
        updateError.message.includes("available_until")
      ) {
        setError(
          "Database is missing new availability columns. Run supabase/sql/013_add_experience_availability_fields.sql and retry."
        );
      } else {
        setError(updateError.message);
      }
      setSaving(false);
      return;
    }

    const { error: deleteRangeError } = await supabase
      .from("experience_availability_ranges")
      .delete()
      .eq("experience_id", id);

    if (deleteRangeError) {
      if (deleteRangeError.message.includes("experience_availability_ranges")) {
        setError(
          "Experience saved, but the date-ranges table is missing. Run supabase/sql/014_experience_availability_ranges.sql and retry."
        );
      } else {
        setError(deleteRangeError.message);
      }
      setSaving(false);
      return;
    }

    if (normalizedRanges.length > 0) {
      const rangeRows = normalizedRanges.map((range) => ({
        experience_id: id,
        starts_on: range.starts_on,
        ends_on: range.ends_on.trim() || null,
        is_open: true,
        note: range.note.trim() || null,
      }));

      const { error: insertRangeError } = await supabase
        .from("experience_availability_ranges")
        .insert(rangeRows);

      if (insertRangeError) {
        if (insertRangeError.message.includes("experience_availability_ranges")) {
          setError(
            "Experience saved, but date ranges table is missing. Run supabase/sql/014_experience_availability_ranges.sql and retry."
          );
        } else {
          setError(insertRangeError.message);
        }
        setSaving(false);
        return;
      }
    }

    const { error: deleteTierError } = await supabase
      .from("experience_price_tiers")
      .delete()
      .eq("experience_id", id);

    if (deleteTierError) {
      if (deleteTierError.message.includes("experience_price_tiers")) {
        setError(
          "Experience saved, but pricing tiers table is missing. Run supabase/sql/017_experience_price_tiers.sql and retry."
        );
      } else {
        setError(deleteTierError.message);
      }
      setSaving(false);
      return;
    }

    if (normalizedTiers.length > 0) {
      const tierRows = normalizedTiers.map((tier) => ({
        experience_id: id,
        min_people: Number(tier.min_people),
        max_people: tier.max_people.trim() === "" ? null : Number(tier.max_people),
        price_per_person: Number(tier.price_per_person),
        is_active: true,
      }));

      const { error: insertTierError } = await supabase
        .from("experience_price_tiers")
        .insert(tierRows);

      if (insertTierError) {
        if (insertTierError.message.includes("experience_price_tiers")) {
          setError(
            "Experience saved, but pricing tiers table is missing. Run supabase/sql/017_experience_price_tiers.sql and retry."
          );
        } else {
          setError(insertTierError.message);
        }
        setSaving(false);
        return;
      }
    }

    setStatus(resolvedStatus);
    setMessage(
      resolvedStatus === "published"
        ? "Experience published. Users can now see this in the app."
        : resolvedStatus === "draft"
          ? "Experience saved as draft."
          : resolvedStatus === "archived"
            ? "Experience archived."
            : "Experience updated."
    );
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Edit Experience</p>
        <h1>{record?.title || "Experience"}</h1>
        <StatusBadge status={status} />
      </section>

      <section className="card form-grid">
        {loadingRecord ? <p className="muted field-wide">Loading experience...</p> : null}

        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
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
          <span>Location</span>
          <input value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>

        <label className="field">
          <span>Category</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} />
        </label>

        <label className="field">
          <span>Duration Text</span>
          <input value={durationText} onChange={(event) => setDurationText(event.target.value)} />
        </label>

        <label className="field">
          <span>Duration Days</span>
          <input value={durationDays} onChange={(event) => setDurationDays(event.target.value)} />
        </label>

        <label className="field">
          <span>Image URL</span>
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </label>

        <label className="field">
          <span>Currency</span>
          <input value={currency} onChange={(event) => setCurrency(event.target.value)} />
        </label>

        <label className="field">
          <span>Price</span>
          <input value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>

        <label className="field">
          <span>Capacity</span>
          <input value={capacity} onChange={(event) => setCapacity(event.target.value)} />
        </label>

        <label className="field">
          <span>Next Date</span>
          <input type="date" value={nextDate} onChange={(event) => setNextDate(event.target.value)} />
        </label>

        <label className="field">
          <span>Host Profile</span>
          <select
            value={hostId}
            onChange={(event) => {
              const selectedId = event.target.value;
              setHostId(selectedId);
              const selectedHost = hostOptions.find((host) => host.id === selectedId);
              setHostUserId(selectedHost?.user_id ?? "");
            }}
          >
            <option value="">No host</option>
            {hostOptions.map((host) => (
              <option key={host.id} value={host.id}>
                {host.name || "Unnamed host"} ({host.user_id || "no user id"})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Host User ID (optional override)</span>
          <input value={hostUserId} onChange={(event) => setHostUserId(event.target.value)} />
        </label>

        <label className="field checkbox-row">
          <span>Available for Booking</span>
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(event) => setIsAvailable(event.target.checked)}
          />
        </label>

        <div className="field field-wide">
          <span>Price Tiers (optional)</span>
          <p className="muted">
            Example: 2–5 guests = 600 per person, 6–15 guests = 500 per person.
          </p>
          <div className="range-stack">
            {priceTiers.map((tier, index) => (
              <div className="range-row" key={tier.id ?? `tier-${index}`}>
                <label className="field">
                  <span>Min Guests</span>
                  <input
                    value={tier.min_people}
                    onChange={(event) => updateTier(index, "min_people", event.target.value)}
                    placeholder="2"
                  />
                </label>
                <label className="field">
                  <span>Max Guests (optional)</span>
                  <input
                    value={tier.max_people}
                    onChange={(event) => updateTier(index, "max_people", event.target.value)}
                    placeholder="5"
                  />
                </label>
                <label className="field">
                  <span>Price per Person</span>
                  <input
                    value={tier.price_per_person}
                    onChange={(event) => updateTier(index, "price_per_person", event.target.value)}
                    placeholder="600"
                  />
                </label>
                <button
                  type="button"
                  className="secondary-button range-remove-button"
                  onClick={() => removeTierRow(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="secondary-button range-add-button" onClick={addTierRow}>
            + Add Price Tier
          </button>
        </div>

        <div className="field field-wide">
          <span>Bookable Date Ranges</span>
          <p className="muted">Add one or more windows. Users can only select dates inside these ranges.</p>
          <div className="range-stack">
            {availabilityRanges.map((range, index) => (
              <div className="range-row" key={range.id ?? `range-${index}`}>
                <label className="field">
                  <span>From</span>
                  <input
                    type="date"
                    value={range.starts_on}
                    onChange={(event) => updateRange(index, "starts_on", event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Until (optional)</span>
                  <input
                    type="date"
                    value={range.ends_on}
                    onChange={(event) => updateRange(index, "ends_on", event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Note (optional)</span>
                  <input
                    value={range.note}
                    onChange={(event) => updateRange(index, "note", event.target.value)}
                    placeholder="e.g. Monsoon break"
                  />
                </label>
                <button
                  type="button"
                  className="secondary-button range-remove-button"
                  onClick={() => removeRangeRow(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="secondary-button range-add-button" onClick={addRangeRow}>
            + Add Date Range
          </button>
        </div>

        <label className="field field-wide">
          <span>Unavailable Reason (optional)</span>
          <input value={unavailableReason} onChange={(event) => setUnavailableReason(event.target.value)} />
        </label>

        <label className="field field-wide">
          <span>Booking Notice (optional)</span>
          <input value={bookingNotice} onChange={(event) => setBookingNotice(event.target.value)} />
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
          <Link href="/experiences" className="secondary-link">
            Back to Experiences
          </Link>
        </div>
      </section>
    </div>
  );
}
