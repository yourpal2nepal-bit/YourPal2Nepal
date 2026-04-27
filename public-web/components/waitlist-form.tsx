"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

type WaitlistFormProps = {
  buttonLabel?: string;
};

export function WaitlistForm({ buttonLabel = "Join waitlist" }: WaitlistFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = event.currentTarget;

    const formData = new FormData(form);
    const payload = {
      fullName: String(formData.get("fullName") || ""),
      email: String(formData.get("email") || ""),
      audienceType: String(formData.get("audienceType") || ""),
    };

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setStatus("success");
      setMessage(data.message || "You are on the list.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  return (
    <form className="waitlist-form" onSubmit={handleSubmit}>
      <div className="field-row">
        <label className="field">
          <span>Name</span>
          <input name="fullName" placeholder="Your name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" placeholder="Enter your email" required />
        </label>
      </div>

      <label className="field">
        <span>I am joining as</span>
        <select name="audienceType" defaultValue="traveler">
          <option value="traveler">Traveler</option>
          <option value="expat">Expat</option>
          <option value="digital_nomad">Digital nomad</option>
          <option value="local">Local</option>
          <option value="returnee">Returnee</option>
          <option value="partner">Partner / host</option>
        </select>
      </label>

      <div className="waitlist-actions">
        <button className="primary-button" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Joining..." : buttonLabel}
        </button>
        <p className="waitlist-note">Limited early access spots. We’re onboarding our first users carefully.</p>
      </div>

      {message ? (
        <p className={`form-feedback form-feedback-${status}`}>{message}</p>
      ) : null}
    </form>
  );
}
