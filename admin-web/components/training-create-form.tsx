"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const STATUS_OPTIONS = ["draft", "scheduled", "published", "archived"] as const;

type HostOption = {
  id: string;
  user_id: string | null;
  name: string | null;
};

type AvailabilityRangeInput = {
  starts_on: string;
  ends_on: string;
  note: string;
};

type PriceTierInput = {
  min_people: string;
  max_people: string;
  price_per_person: string;
};

function getLegacyWindowFromRanges(ranges: AvailabilityRangeInput[]) {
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

export function TrainingCreateForm({ actorUserId }: { actorUserId: string }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [durationText, setDurationText] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [maxPeople, setMaxPeople] = useState("");
  const [nextDate, setNextDate] = useState("");
  const [emoji, setEmoji] = useState("");
  const [gradientFrom, setGradientFrom] = useState("#2DC4D4");
  const [gradientTo, setGradientTo] = useState("#1DA4B3");
  const [rating, setRating] = useState("");
  const [totalReviews, setTotalReviews] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("draft");
  const [imageUrl, setImageUrl] = useState("");
  const [capacity, setCapacity] = useState("");
  const [hostId, setHostId] = useState("");
  const [hostUserId, setHostUserId] = useState("");
  const [hostOptions, setHostOptions] = useState<HostOption[]>([]);
  const [scheduledPublishAt, setScheduledPublishAt] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [availabilityRanges, setAvailabilityRanges] = useState<AvailabilityRangeInput[]>([
    { starts_on: "", ends_on: "", note: "" },
  ]);
  const [priceTiers, setPriceTiers] = useState<PriceTierInput[]>([
    { min_people: "", max_people: "", price_per_person: "" },
  ]);
  const [unavailableReason, setUnavailableReason] = useState("");
  const [bookingNotice, setBookingNotice] = useState("");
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

  function addRangeRow() {
    setAvailabilityRanges((current) => [...current, { starts_on: "", ends_on: "", note: "" }]);
  }

  function removeRangeRow(index: number) {
    setAvailabilityRanges((current) =>
      current.length === 1 ? [{ starts_on: "", ends_on: "", note: "" }] : current.filter((_, i) => i !== index)
    );
  }

  function updateRange(index: number, key: keyof AvailabilityRangeInput, value: string) {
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

  function updateTier(index: number, key: keyof PriceTierInput, value: string) {
    setPriceTiers((current) => current.map((tier, i) => (i === index ? { ...tier, [key]: value } : tier)));
  }

  async function handleCreate() {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    const hasInvalidRange = availabilityRanges.some((range) => {
      if (!range.starts_on.trim()) return false;
      return Boolean(range.ends_on.trim()) && range.ends_on < range.starts_on;
    });

    if (hasInvalidRange) {
      setError("Each date range must have 'until' on or after 'from'.");
      return;
    }

    const normalizedTiers = priceTiers.filter(
      (tier) => tier.min_people.trim() !== "" && tier.price_per_person.trim() !== ""
    );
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
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const normalizedRanges = availabilityRanges.filter((range) => range.starts_on.trim() !== "");
    const legacyWindow = getLegacyWindowFromRanges(normalizedRanges);

    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim() || null,
      location: location.trim() || null,
      duration_text: durationText.trim() || null,
      duration_days: durationDays === "" ? null : Number(durationDays),
      category: category.trim() || null,
      price: price === "" ? null : Number(price),
      currency: currency.trim() || null,
      max_people: maxPeople === "" ? null : Number(maxPeople),
      next_date: nextDate || null,
      emoji: emoji.trim() || null,
      gradient_from: gradientFrom.trim() || null,
      gradient_to: gradientTo.trim() || null,
      rating: rating === "" ? null : Number(rating),
      total_reviews: totalReviews === "" ? null : Number(totalReviews),
      is_featured: isFeatured,
      status,
      image_url: imageUrl.trim() || null,
      capacity: capacity === "" ? null : Number(capacity),
      host_id: hostId || null,
      host_user_id: hostUserId.trim() || null,
      is_available: isAvailable,
      available_from: legacyWindow.availableFrom,
      available_until: legacyWindow.availableUntil,
      unavailable_reason: unavailableReason.trim() || null,
      booking_notice: bookingNotice.trim() || null,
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

    const { data: insertedTraining, error: insertError } = await supabase
      .from("trainings")
      .insert(payload)
      .select("id")
      .single();

    if (insertError || !insertedTraining?.id) {
      if (
        insertError?.message.includes("is_available") ||
        insertError?.message.includes("available_from") ||
        insertError?.message.includes("available_until")
      ) {
        setError(
          "Database is missing new training availability columns. Run supabase/sql/019_trainings_availability_and_pricing.sql and retry."
        );
      } else if (insertError?.message.includes("trainings")) {
        setError(
          "The trainings table is missing. Run supabase/sql/018_trainings_foundation.sql and retry."
        );
      } else {
        setError(insertError?.message || "Could not create training.");
      }
      setSaving(false);
      return;
    }

    if (normalizedRanges.length > 0) {
      const rows = normalizedRanges.map((range) => ({
        training_id: insertedTraining.id,
        starts_on: range.starts_on,
        ends_on: range.ends_on.trim() || null,
        is_open: true,
        note: range.note.trim() || null,
      }));

      const { error: rangeInsertError } = await supabase
        .from("training_availability_ranges")
        .insert(rows);

      if (rangeInsertError) {
        if (rangeInsertError.message.includes("training_availability_ranges")) {
          setError(
            "Training was created, but date ranges table is missing. Run supabase/sql/019_trainings_availability_and_pricing.sql and retry."
          );
        } else {
          setError(rangeInsertError.message);
        }
        setSaving(false);
        return;
      }
    }

    if (normalizedTiers.length > 0) {
      const tierRows = normalizedTiers.map((tier) => ({
        training_id: insertedTraining.id,
        min_people: Number(tier.min_people),
        max_people: tier.max_people.trim() === "" ? null : Number(tier.max_people),
        price_per_person: Number(tier.price_per_person),
        is_active: true,
      }));

      const { error: tierInsertError } = await supabase
        .from("training_price_tiers")
        .insert(tierRows);

      if (tierInsertError) {
        if (tierInsertError.message.includes("training_price_tiers")) {
          setError(
            "Training was created, but pricing tiers table is missing. Run supabase/sql/019_trainings_availability_and_pricing.sql and retry."
          );
        } else {
          setError(tierInsertError.message);
        }
        setSaving(false);
        return;
      }
    }

    setMessage("Training created successfully.");
    setSaving(false);
  }

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Superadmin</p>
        <h1>Create New Training</h1>
      </section>

      <section className="card form-grid">
        <label className="field">
          <span>Title *</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value as (typeof STATUS_OPTIONS)[number])}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-wide">
          <span>Description</span>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} />
        </label>
        <label className="field">
          <span>Location</span>
          <input value={location} onChange={(event) => setLocation(event.target.value)} />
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
          <span>Category</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} />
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
          <input value={currency} onChange={(event) => setCurrency(event.target.value)} />
        </label>
        <label className="field">
          <span>Max People</span>
          <input value={maxPeople} onChange={(event) => setMaxPeople(event.target.value)} />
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
          <span>Image URL</span>
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </label>
        <label className="field">
          <span>Gradient From</span>
          <input value={gradientFrom} onChange={(event) => setGradientFrom(event.target.value)} />
        </label>
        <label className="field">
          <span>Gradient To</span>
          <input value={gradientTo} onChange={(event) => setGradientTo(event.target.value)} />
        </label>
        <label className="field">
          <span>Rating</span>
          <input value={rating} onChange={(event) => setRating(event.target.value)} />
        </label>
        <label className="field">
          <span>Total Reviews</span>
          <input value={totalReviews} onChange={(event) => setTotalReviews(event.target.value)} />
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
          <span>Featured</span>
          <input type="checkbox" checked={isFeatured} onChange={(event) => setIsFeatured(event.target.checked)} />
        </label>
        <label className="field checkbox-row">
          <span>Available for Booking</span>
          <input type="checkbox" checked={isAvailable} onChange={(event) => setIsAvailable(event.target.checked)} />
        </label>

        <div className="field field-wide">
          <span>Price Tiers (optional)</span>
          <p className="muted">
            Example: 2–5 guests = 600 per person, 6–15 guests = 500 per person.
          </p>
          <div className="range-stack">
            {priceTiers.map((tier, index) => (
              <div className="range-row" key={`training-price-tier-${index}`}>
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
              <div className="range-row" key={`new-training-range-${index}`}>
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
            <input type="datetime-local" value={scheduledPublishAt} onChange={(event) => setScheduledPublishAt(event.target.value)} />
          </label>
        ) : null}

        {error ? <p className="error-text field-wide">{error}</p> : null}
        {message ? <p className="success-text field-wide">{message}</p> : null}

        <div className="editor-actions field-wide">
          <button className="primary-button" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating..." : "Create Training"}
          </button>
          <Link href="/trainings" className="secondary-link">
            Back to Trainings
          </Link>
        </div>
      </section>
    </div>
  );
}
