import { FaqForm } from "@/components/faq-form";
import { requireSuperadmin } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

export default async function WebsiteFaqEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const access = await requireSuperadmin();
  const supabase = (() => {
    try {
      return createServiceClient();
    } catch {
      return null;
    }
  })() ?? (await createClient());

  const { data, error } = await supabase.from("faqs").select("*").eq("id", id).single();

  if (error?.message?.includes("public.faqs") || error?.message?.includes("schema cache")) {
    return (
      <section className="card">
        <div className="section-heading">
          <p className="eyebrow">Website FAQs</p>
          <h1>FAQ table not ready yet</h1>
          <p className="muted">
            Run <code className="inline">supabase/sql/032_faqs_foundation.sql</code> and then{" "}
            <code className="inline">notify pgrst, &apos;reload schema&apos;;</code> in Supabase SQL Editor.
          </p>
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="card">
        <p className="error-text">{error?.message || "Could not load this FAQ."}</p>
      </section>
    );
  }

  return <FaqForm actorUserId={access.user.id} mode="edit" faqId={id} initialRecord={data as any} />;
}
