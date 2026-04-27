"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type FaqRecord = {
  id?: string;
  question?: string | null;
  answer?: string | null;
  category?: string | null;
  sort_order?: number | null;
  is_featured?: boolean | null;
  status?: "draft" | "published" | null;
};

type FaqFormProps = {
  actorUserId: string;
  mode: "create" | "edit";
  faqId?: string;
  initialRecord?: FaqRecord | null;
};

export function FaqForm({ actorUserId, mode, faqId, initialRecord }: FaqFormProps) {
  const router = useRouter();
  const [question, setQuestion] = useState(initialRecord?.question ?? "");
  const [answer, setAnswer] = useState(initialRecord?.answer ?? "");
  const [category, setCategory] = useState(initialRecord?.category ?? "General");
  const [sortOrder, setSortOrder] = useState(String(initialRecord?.sort_order ?? 100));
  const [isFeatured, setIsFeatured] = useState(Boolean(initialRecord?.is_featured ?? true));
  const [status, setStatus] = useState<"draft" | "published">(initialRecord?.status ?? "draft");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!question.trim()) {
      setError("Question is required.");
      return;
    }

    if (!answer.trim()) {
      setError("Answer is required.");
      return;
    }

    const supabase = createClient();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim() || "General",
      sort_order: Number(sortOrder || 100),
      is_featured: isFeatured,
      status,
      updated_by_user_id: actorUserId,
      ...(mode === "create" ? { created_by_user_id: actorUserId } : {}),
    };

    const query =
      mode === "create"
        ? supabase.from("faqs").insert(payload).select("id").single()
        : supabase.from("faqs").update(payload).eq("id", faqId).select("id").single();

    const { data, error: saveError } = await query;

    if (saveError || !data?.id) {
      if (
        saveError?.message?.includes("public.faqs") ||
        saveError?.message?.includes("schema cache")
      ) {
        setError(
          "Supabase does not see the faqs table yet. Run supabase/sql/032_faqs_foundation.sql and then notify pgrst, 'reload schema';"
        );
      } else {
        setError(saveError?.message || "Could not save FAQ.");
      }
      setSaving(false);
      return;
    }

    setMessage(mode === "create" ? "FAQ created." : "FAQ updated.");
    setSaving(false);

    if (mode === "create") {
      router.push(`/website/faqs/${data.id}`);
      router.refresh();
      return;
    }

    router.refresh();
  }

  return (
    <section className="card">
      <div className="section-heading">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Website FAQs</p>
            <h1>{mode === "create" ? "Add FAQ" : "Edit FAQ"}</h1>
          </div>
        </div>
        <p className="muted">
          Manage question, answer, category, sort order, and publication status for the public FAQ
          page.
        </p>
      </div>

      <div className="form-grid">
        <label className="field field-wide">
          <span>Question</span>
          <input value={question} onChange={(event) => setQuestion(event.target.value)} />
        </label>
        <label className="field field-wide">
          <span>Answer</span>
          <textarea rows={6} value={answer} onChange={(event) => setAnswer(event.target.value)} />
        </label>
        <label className="field">
          <span>Category</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} />
        </label>
        <label className="field">
          <span>Sort order</span>
          <input
            type="number"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "draft" | "published")}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="field field-checkbox">
          <span>Featured</span>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(event) => setIsFeatured(event.target.checked)}
          />
        </label>
      </div>

      <div className="editor-actions" style={{ marginTop: 20 }}>
        <button className="primary-button" type="button" onClick={() => void handleSave()} disabled={saving}>
          {saving ? "Saving..." : mode === "create" ? "Create FAQ" : "Save changes"}
        </button>
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </section>
  );
}
