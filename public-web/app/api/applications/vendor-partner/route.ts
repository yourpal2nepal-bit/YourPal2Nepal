import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublicServerClient } from "@/lib/supabase";

type VendorPayload = {
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  location?: string;
  experienceTypes?: string[];
  offeringsDescription?: string;
  destinations?: string;
  serviceDifference?: string;
  priceRange?: string;
  hasOnlineBookings?: boolean | null;
  hasLicensedGuides?: boolean | null;
  websiteOrSocial?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as VendorPayload;

  const companyName = String(body.companyName || "").trim();
  const contactPerson = String(body.contactPerson || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const location = String(body.location || "").trim();
  const offeringsDescription = String(body.offeringsDescription || "").trim();
  const destinations = String(body.destinations || "").trim();
  const serviceDifference = String(body.serviceDifference || "").trim();
  const experienceTypes = Array.isArray(body.experienceTypes)
    ? body.experienceTypes.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (
    !companyName ||
    !contactPerson ||
    !email ||
    !phone ||
    !location ||
    experienceTypes.length === 0 ||
    !offeringsDescription ||
    !destinations ||
    !serviceDifference
  ) {
    return NextResponse.json(
      { message: "Please complete all required fields before submitting." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin() ?? getSupabasePublicServerClient();
  const payload = {
    company_name: companyName,
    contact_person: contactPerson,
    email,
    phone,
    location,
    experience_types: experienceTypes,
    offerings_description: offeringsDescription,
    destinations,
    service_difference: serviceDifference,
    price_range: String(body.priceRange || "").trim() || null,
    has_online_bookings:
      body.hasOnlineBookings === null || body.hasOnlineBookings === undefined
        ? null
        : Boolean(body.hasOnlineBookings),
    has_licensed_guides:
      body.hasLicensedGuides === null || body.hasLicensedGuides === undefined
        ? null
        : Boolean(body.hasLicensedGuides),
    website_or_social: String(body.websiteOrSocial || "").trim() || null,
    source: "public_web_vendor_form",
  };

  const { error } = await supabase.from("vendor_partner_applications").insert(payload);

  if (error) {
    return NextResponse.json(
      {
        message:
          "We could not save your application right now. Please run supabase/sql/041_host_vendor_applications_foundation.sql and retry.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: "Thanks for applying. We’ll review and get back to you soon.",
  });
}
