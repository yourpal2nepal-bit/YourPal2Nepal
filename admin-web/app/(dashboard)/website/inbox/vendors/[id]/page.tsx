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

export default async function VendorApplicationDetailsPage({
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
    .from("vendor_partner_applications")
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

  const experienceTypes = Array.isArray((data as any).experience_types)
    ? ((data as any).experience_types as string[])
    : [];

  return (
    <div className="page-stack">
      <section className="card">
        <p className="eyebrow">Website Inbox</p>
        <h1>Vendor / partner application</h1>
        <p className="muted">
          Submitted: {formatDateTime((data as any).created_at)} · Status: {(data as any).status ?? "new"}
        </p>
      </section>

      <section className="card">
        <h2>Business info</h2>
        <div className="application-detail-grid">
          <div><strong>Company</strong><p>{renderText((data as any).company_name)}</p></div>
          <div><strong>Contact person</strong><p>{renderText((data as any).contact_person)}</p></div>
          <div><strong>Email</strong><p>{renderText((data as any).email)}</p></div>
          <div><strong>Phone</strong><p>{renderText((data as any).phone)}</p></div>
          <div><strong>Location</strong><p>{renderText((data as any).location)}</p></div>
        </div>
      </section>

      <section className="card">
        <h2>Offerings</h2>
        <div className="application-detail-stack">
          <div>
            <strong>Types</strong>
            {experienceTypes.length === 0 ? (
              <p>—</p>
            ) : (
              <div className="application-pill-row">
                {experienceTypes.map((item) => (
                  <span key={item} className="role-chip">
                    {item.replace(/_/g, " ")}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div>
            <strong>Main offerings</strong>
            <p className="preline">{renderText((data as any).offerings_description)}</p>
          </div>
          <div>
            <strong>Destinations covered</strong>
            <p className="preline">{renderText((data as any).destinations)}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Quality + operations</h2>
        <div className="application-detail-grid">
          <div>
            <strong>What makes service different?</strong>
            <p className="preline">{renderText((data as any).service_difference)}</p>
          </div>
          <div><strong>Price range</strong><p>{renderText((data as any).price_range)}</p></div>
          <div>
            <strong>Online bookings</strong>
            <p>{(data as any).has_online_bookings === null ? "—" : (data as any).has_online_bookings ? "Yes" : "No"}</p>
          </div>
          <div>
            <strong>Licensed guides / team</strong>
            <p>{(data as any).has_licensed_guides === null ? "—" : (data as any).has_licensed_guides ? "Yes" : "No"}</p>
          </div>
          <div>
            <strong>Website / social</strong>
            <p>{renderText((data as any).website_or_social)}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <Link href="/website/inbox" className="secondary-link">
          Back to inbox
        </Link>
      </section>
    </div>
  );
}
