import { VendorPartnerApplicationForm } from "@/components/vendor-partner-application-form";
import { createMetadata } from "@/lib/site";

export const metadata = createMetadata({
  title: "Partner with us",
  description: "Apply as a vendor or travel operator partner for YourPal2Nepal.",
  path: "/apply/vendor-partner",
});

export default function ApplyVendorPartnerPage() {
  return (
    <section className="section">
      <div className="shell application-page-shell">
        <div className="application-page-intro">
          <p className="eyebrow">Vendor / Partner Application</p>
          <h1>Partner with us</h1>
          <p>
            We’re onboarding a small number of travel partners and operators.
            {"\n"}
            If you offer high-quality experiences in Nepal, we’d love to explore working together.
          </p>
        </div>

        <article className="surface-card application-card">
          <VendorPartnerApplicationForm />
          <p className="application-footer-note">
            We’re working with a small number of partners initially to ensure quality and consistency.
          </p>
        </article>
      </div>
    </section>
  );
}
