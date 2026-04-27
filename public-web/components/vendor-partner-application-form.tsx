"use client";

import { FormEvent, useMemo, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

type VendorFormState = {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  location: string;
  experienceTypes: string[];
  offeringsDescription: string;
  destinations: string;
  serviceDifference: string;
  priceRange: string;
  hasOnlineBookings: "" | "yes" | "no";
  hasLicensedGuides: "" | "yes" | "no";
  websiteOrSocial: string;
};

const initialState: VendorFormState = {
  companyName: "",
  contactPerson: "",
  email: "",
  phone: "",
  location: "",
  experienceTypes: [],
  offeringsDescription: "",
  destinations: "",
  serviceDifference: "",
  priceRange: "",
  hasOnlineBookings: "",
  hasLicensedGuides: "",
  websiteOrSocial: "",
};

const offerings = ["treks", "safaris", "day_tours", "multi_day_tours", "adventure_activities"];

function getStepLabel(step: number) {
  if (step === 1) return "Business info";
  if (step === 2) return "Your offerings";
  return "Final details";
}

export function VendorPartnerApplicationForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<VendorFormState>(initialState);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const progress = useMemo(() => (step / 3) * 100, [step]);

  function updateField<K extends keyof VendorFormState>(key: K, value: VendorFormState[K]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  function toggleOffering(value: string) {
    setFormData((current) => {
      const exists = current.experienceTypes.includes(value);
      return {
        ...current,
        experienceTypes: exists
          ? current.experienceTypes.filter((item) => item !== value)
          : [...current.experienceTypes, value],
      };
    });
  }

  function validateStep(targetStep: number) {
    if (targetStep === 1) {
      if (
        !formData.companyName ||
        !formData.contactPerson ||
        !formData.email ||
        !formData.phone ||
        !formData.location
      ) {
        return "Please complete all required fields in Step 1.";
      }
    }

    if (targetStep === 2) {
      if (
        formData.experienceTypes.length === 0 ||
        !formData.offeringsDescription ||
        !formData.destinations
      ) {
        return "Please complete all required fields in Step 2.";
      }
    }

    if (targetStep === 3) {
      if (!formData.serviceDifference) {
        return "Please complete all required fields in Step 3.";
      }
    }

    return null;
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
      const response = await fetch("/api/applications/vendor-partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          hasOnlineBookings:
            formData.hasOnlineBookings === "" ? null : formData.hasOnlineBookings === "yes",
          hasLicensedGuides:
            formData.hasLicensedGuides === "" ? null : formData.hasLicensedGuides === "yes",
        }),
      });

      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(data.message || "We could not submit your application.");
      }

      setStatus("success");
      setMessage(data.message || "Thanks for applying. We’ll review and get back to you soon.");
      setFormData(initialState);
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
        <p className="eyebrow">Request received</p>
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
            <span>Company Name</span>
            <input value={formData.companyName} onChange={(e) => updateField("companyName", e.target.value)} required />
          </label>
          <label className="field">
            <span>Contact Person Name</span>
            <input value={formData.contactPerson} onChange={(e) => updateField("contactPerson", e.target.value)} required />
          </label>
          <label className="field">
            <span>Email</span>
            <input type="email" value={formData.email} onChange={(e) => updateField("email", e.target.value)} required />
          </label>
          <label className="field">
            <span>Phone (WhatsApp preferred)</span>
            <input value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} required />
          </label>
          <label className="field">
            <span>Location (City)</span>
            <input value={formData.location} onChange={(e) => updateField("location", e.target.value)} required />
          </label>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="application-fields">
          <fieldset className="field application-checkbox-grid">
            <legend>What kind of experiences do you offer?</legend>
            <div className="application-checkbox-list">
              {offerings.map((item) => (
                <label key={item} className="application-checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.experienceTypes.includes(item)}
                    onChange={() => toggleOffering(item)}
                  />
                  <span>{item.replace(/_/g, " ")}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field">
            <span>Describe your main offerings</span>
            <textarea
              rows={6}
              value={formData.offeringsDescription}
              onChange={(e) => updateField("offeringsDescription", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Key destinations you cover</span>
            <input
              value={formData.destinations}
              onChange={(e) => updateField("destinations", e.target.value)}
              placeholder="Everest, Annapurna, Chitwan..."
              required
            />
          </label>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="application-fields">
          <label className="field">
            <span>What makes your service different?</span>
            <textarea
              rows={5}
              value={formData.serviceDifference}
              onChange={(e) => updateField("serviceDifference", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Approximate price range (optional)</span>
            <input value={formData.priceRange} onChange={(e) => updateField("priceRange", e.target.value)} />
          </label>
          <label className="field">
            <span>Do you currently take bookings online?</span>
            <select
              value={formData.hasOnlineBookings}
              onChange={(e) => updateField("hasOnlineBookings", e.target.value as "" | "yes" | "no")}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <label className="field">
            <span>Do you have licensed guides / team?</span>
            <select
              value={formData.hasLicensedGuides}
              onChange={(e) => updateField("hasLicensedGuides", e.target.value as "" | "yes" | "no")}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <label className="field">
            <span>Website / Instagram (optional)</span>
            <input value={formData.websiteOrSocial} onChange={(e) => updateField("websiteOrSocial", e.target.value)} />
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
            {status === "loading" ? "Submitting..." : "Submit partnership request"}
          </button>
        )}
      </div>

      {message ? <p className={`form-feedback form-feedback-${status}`}>{message}</p> : null}
    </form>
  );
}
