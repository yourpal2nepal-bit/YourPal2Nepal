import Link from "next/link";
import { requireSignedInUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return String(value).slice(0, 16).replace("T", " ");
}

function renderText(value: unknown) {
  const text = String(value ?? "").trim();
  if (!text) return "—";
  return text;
}

export default async function CreatorApplicationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSignedInUser();
  const { id } = await params;
  const supabase = (() => {
    try {
      return createServiceClient();
    } catch {
      return null;
    }
  })() ?? (await createClient());

  const { data, error } = await supabase
    .from("experience_creator_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <section className="card">
        <p className="error-text">{error.message}</p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="card">
        <p className="error-text">Application not found.</p>
      </section>
    );
  }

  const imageUrls = Array.isArray((data as any).image_urls) ? ((data as any).image_urls as string[]) : [];

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Website Inbox</p>
        <h1>Experience creator application</h1>
        <p className="muted">
          Submitted: {formatDateTime((data as any).created_at)} · Status: {(data as any).status ?? "new"}
        </p>
      </section>

      <section className="card">
        <h2>Basic info</h2>
        <div className="application-detail-grid">
          <div><strong>Name</strong><p>{renderText((data as any).full_name)}</p></div>
          <div><strong>Email</strong><p>{renderText((data as any).email)}</p></div>
          <div><strong>Phone</strong><p>{renderText((data as any).phone)}</p></div>
          <div><strong>Location</strong><p>{renderText((data as any).location)}</p></div>
        </div>
      </section>

      <section className="card">
        <h2>Experience idea</h2>
        <div className="application-detail-stack">
          <div>
            <strong>Title</strong>
            <p>{renderText((data as any).experience_title)}</p>
          </div>
          <div>
            <strong>Description</strong>
            <p className="preline">{renderText((data as any).experience_description)}</p>
          </div>
          <div className="application-detail-grid">
            <div><strong>Audience</strong><p>{renderText((data as any).audience)}</p></div>
            <div><strong>Capacity</strong><p>{renderText((data as any).capacity)}</p></div>
            <div><strong>Duration</strong><p>{renderText((data as any).duration)}</p></div>
            <div><strong>Price info</strong><p>{renderText((data as any).price_info)}</p></div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Trust + logistics</h2>
        <div className="application-detail-stack">
          <div>
            <strong>Why do they want to host?</strong>
            <p className="preline">{renderText((data as any).host_reason)}</p>
          </div>
          <div>
            <strong>Previous experience</strong>
            <p>{(data as any).has_previous_experience === null ? "—" : (data as any).has_previous_experience ? "Yes" : "No"}</p>
          </div>
          <div>
            <strong>Previous experience details</strong>
            <p className="preline">{renderText((data as any).previous_experience_details)}</p>
          </div>
          <div>
            <strong>Where will this take place?</strong>
            <p className="preline">{renderText((data as any).location_details)}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Uploaded photos</h2>
        {imageUrls.length === 0 ? (
          <p className="muted">No photos uploaded.</p>
        ) : (
          <div className="application-links-list">
            {imageUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="secondary-link">
                {url}
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <Link href="/website/inbox" className="secondary-link">
          Back to inbox
        </Link>
      </section>
    </div>
  );
}
