import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublicServerClient } from "@/lib/supabase";

type CreatorPayload = {
  fullName?: string;
  phone?: string;
  email?: string;
  location?: string;
  experienceTitle?: string;
  experienceDescription?: string;
  audience?: string;
  capacity?: number | null;
  duration?: string;
  hostReason?: string;
  hasPreviousExperience?: boolean | null;
  previousExperienceDetails?: string;
  locationDetails?: string;
  priceInfo?: string;
  imageUrls?: string[];
};

export async function POST(request: Request) {
  const body = (await request.json()) as CreatorPayload;

  const fullName = String(body.fullName || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const location = String(body.location || "").trim();
  const experienceTitle = String(body.experienceTitle || "").trim();
  const experienceDescription = String(body.experienceDescription || "").trim();
  const audience = String(body.audience || "").trim();
  const duration = String(body.duration || "").trim();
  const hostReason = String(body.hostReason || "").trim();
  const locationDetails = String(body.locationDetails || "").trim();
  const priceInfo = String(body.priceInfo || "").trim();

  if (
    !fullName ||
    !phone ||
    !email ||
    !location ||
    !experienceTitle ||
    !experienceDescription ||
    !audience ||
    !duration ||
    !hostReason ||
    !locationDetails ||
    !priceInfo
  ) {
    return NextResponse.json(
      { message: "Please complete all required fields before submitting." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin() ?? getSupabasePublicServerClient();
  const imageUrls = Array.isArray(body.imageUrls)
    ? body.imageUrls.map((url) => String(url).trim()).filter(Boolean)
    : [];

  const payload = {
    full_name: fullName,
    phone,
    email,
    location,
    experience_title: experienceTitle,
    experience_description: experienceDescription,
    audience,
    capacity:
      body.capacity === null || body.capacity === undefined || Number.isNaN(Number(body.capacity))
        ? null
        : Number(body.capacity),
    duration,
    host_reason: hostReason,
    has_previous_experience:
      body.hasPreviousExperience === null || body.hasPreviousExperience === undefined
        ? null
        : Boolean(body.hasPreviousExperience),
    previous_experience_details: String(body.previousExperienceDetails || "").trim() || null,
    location_details: locationDetails,
    price_info: priceInfo,
    image_urls: imageUrls,
    source: "public_web_host_form",
  };

  const { error } = await supabase.from("experience_creator_applications").insert(payload);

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
