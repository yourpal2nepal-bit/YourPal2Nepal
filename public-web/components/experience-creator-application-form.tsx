"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

type CreatorFormState = {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  experienceTitle: string;
  experienceDescription: string;
  audience: string;
  capacity: string;
  duration: string;
  hostReason: string;
  hasPreviousExperience: "" | "yes" | "no";
  previousExperienceDetails: string;
  locationDetails: string;
  priceInfo: string;
};

const initialState: CreatorFormState = {
  fullName: "",
  phone: "",
  email: "",
  location: "",
  experienceTitle: "",
  experienceDescription: "",
  audience: "",
  capacity: "",
  duration: "",
  hostReason: "",
  hasPreviousExperience: "",
  previousExperienceDetails: "",
  locationDetails: "",
  priceInfo: "",
};

function getStepLabel(step: number) {
  if (step === 1) return "Basic info";
  if (step === 2) return "Your experience";
  return "Final details";
}

export function ExperienceCreatorApplicationForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CreatorFormState>(initialState);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const progress = useMemo(() => (step / 3) * 100, [step]);

  function updateField<K extends keyof CreatorFormState>(key: K, value: CreatorFormState[K]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  function onFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []).slice(0, 4);
    setFiles(selected);
  }

  function validateStep(targetStep: number) {
    if (targetStep === 1) {
      if (!formData.fullName || !formData.phone || !formData.email || !formData.location) {
        return "Please complete all required fields in Step 1.";
      }
    }

    if (targetStep === 2) {
      if (
        !formData.experienceTitle ||
        !formData.experienceDescription ||
        !formData.audience ||
        !formData.duration
      ) {
        return "Please complete all required fields in Step 2.";
      }
    }

    if (targetStep === 3) {
      if (!formData.hostReason || !formData.locationDetails || !formData.priceInfo) {
        return "Please complete all required fields in Step 3.";
      }
    }

    return null;
  }

  async function uploadImages() {
    const imageUrls: string[] = [];

    for (const file of files) {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("folder", "experience-creators");

      const response = await fetch("/api/applications/upload", {
        method: "POST",
        body: uploadData,
      });

      const data = (await response.json()) as { message?: string; url?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.message || "Image upload failed.");
      }

      imageUrls.push(data.url);
    }

    return imageUrls;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateStep(3);
    if (validationError) {
      setStatus("error");
      setMessage(validationError);
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const imageUrls = await uploadImages();
      const response = await fetch("/api/applications/experience-creator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          capacity: formData.capacity ? Number(formData.capacity) : null,
          hasPreviousExperience:
            formData.hasPreviousExperience === ""
              ? null
              : formData.hasPreviousExperience === "yes",
          imageUrls,
        }),
      });

      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(data.message || "We could not submit your application.");
      }

      setStatus("success");
      setMessage(data.message || "Thanks for applying. We’ll review and get back to you soon.");
      setFormData(initialState);
      setFiles([]);
      setStep(1);
      setSubmitted(true);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We could not submit your application.");
    }
  }

  function goNext() {
    const error = validateStep(step);
    if (error) {
      setStatus("error");
      setMessage(error);
      return;
    }
    setStatus("idle");
    setMessage("");
    setStep((current) => Math.min(3, current + 1));
  }

  function goBack() {
    setStatus("idle");
    setMessage("");
    setStep((current) => Math.max(1, current - 1));
  }

  if (submitted && status === "success") {
    return (
      <div className="application-success-state">
        <p className="eyebrow">Application received</p>
        <h2>Thanks for applying.</h2>
        <p>We’ll review and get back to you soon.</p>
      </div>
    );
  }

  return (
    <form className="application-form-shell" onSubmit={handleSubmit}>
      <div className="application-progress">
        <p className="eyebrow">Step {step}/3</p>
        <p className="application-progress-label">{getStepLabel(step)}</p>
        <div className="application-progress-track">
          <span className="application-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {step === 1 ? (
        <div className="application-fields">
          <label className="field">
            <span>Full Name</span>
            <input value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} required />
          </label>
          <label className="field">
            <span>Phone Number (WhatsApp preferred)</span>
            <input value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} required />
          </label>
          <label className="field">
            <span>Email</span>
            <input type="email" value={formData.email} onChange={(e) => updateField("email", e.target.value)} required />
          </label>
          <label className="field">
            <span>Location (City / Area in Nepal)</span>
            <input value={formData.location} onChange={(e) => updateField("location", e.target.value)} required />
          </label>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="application-fields">
          <label className="field">
            <span>What would you like to host?</span>
            <input
              value={formData.experienceTitle}
              onChange={(e) => updateField("experienceTitle", e.target.value)}
              placeholder="e.g. Cooking momo with my family"
              required
            />
          </label>
          <label className="field">
            <span>Describe your experience</span>
            <textarea
              rows={6}
              value={formData.experienceDescription}
              onChange={(e) => updateField("experienceDescription", e.target.value)}
              placeholder="What happens? What makes it special?"
              required
            />
          </label>
          <label className="field">
            <span>Who is this for?</span>
            <select value={formData.audience} onChange={(e) => updateField("audience", e.target.value)} required>
              <option value="">Select audience</option>
              <option value="travelers">Travelers</option>
              <option value="locals">Locals</option>
              <option value="expats_nomads">Expats / Nomads</option>
              <option value="anyone">Anyone</option>
            </select>
          </label>
          <label className="field">
            <span>How many people can you host?</span>
            <input
              type="number"
              min={1}
              value={formData.capacity}
              onChange={(e) => updateField("capacity", e.target.value)}
              placeholder="e.g. 10"
            />
          </label>
          <label className="field">
            <span>How long is your experience?</span>
            <select value={formData.duration} onChange={(e) => updateField("duration", e.target.value)} required>
              <option value="">Select duration</option>
              <option value="1-2 hours">1–2 hours</option>
              <option value="half day">Half day</option>
              <option value="full day">Full day</option>
              <option value="flexible">Flexible</option>
            </select>
          </label>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="application-fields">
          <label className="field">
            <span>Why do you want to host this?</span>
            <textarea
              rows={5}
              value={formData.hostReason}
              onChange={(e) => updateField("hostReason", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Have you done something like this before?</span>
            <select
              value={formData.hasPreviousExperience}
              onChange={(e) => updateField("hasPreviousExperience", e.target.value as "" | "yes" | "no")}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          {formData.hasPreviousExperience === "yes" ? (
            <label className="field">
              <span>Optional details</span>
              <textarea
                rows={4}
                value={formData.previousExperienceDetails}
                onChange={(e) => updateField("previousExperienceDetails", e.target.value)}
              />
            </label>
          ) : null}
          <label className="field">
            <span>Where will this take place?</span>
            <input
              value={formData.locationDetails}
              onChange={(e) => updateField("locationDetails", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Approximate price per person</span>
            <input
              value={formData.priceInfo}
              onChange={(e) => updateField("priceInfo", e.target.value)}
              placeholder="e.g. NPR 2500 per person"
              required
            />
          </label>
          <label className="field">
            <span>Upload photos (optional)</span>
            <input type="file" accept="image/*" multiple onChange={onFilesSelected} />
            <p className="field-help">You can upload up to 4 images (max 10MB each).</p>
          </label>
        </div>
      ) : null}

      <div className="application-actions">
        {step > 1 ? (
          <button type="button" className="secondary-button" onClick={goBack}>
            Back
          </button>
        ) : null}

        {step < 3 ? (
          <button type="button" className="primary-button" onClick={goNext}>
            Continue
          </button>
        ) : (
          <button type="submit" className="primary-button" disabled={status === "loading"}>
            {status === "loading" ? "Submitting..." : "Submit application"}
          </button>
        )}
      </div>

      {message ? <p className={`form-feedback form-feedback-${status}`}>{message}</p> : null}
    </form>
  );
}
