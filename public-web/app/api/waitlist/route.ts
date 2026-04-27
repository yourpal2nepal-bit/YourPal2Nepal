import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublicServerClient } from "@/lib/supabase";

type WaitlistPayload = {
  fullName?: string;
  email?: string;
  audienceType?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as WaitlistPayload;

  const fullName = body.fullName?.trim();
  const email = body.email?.trim().toLowerCase();
  const audienceType = body.audienceType?.trim() || "traveler";

  if (!fullName || !email) {
    return NextResponse.json(
      { message: "Name and email are required." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin() ?? getSupabasePublicServerClient();
  const payload = {
    full_name: fullName,
    email,
    audience_type: audienceType,
    source: "public_web_launch_site",
  };

  const { error } = await supabase.from("waitlist_signups").insert(payload);

  if ((error as { code?: string } | null)?.code === "23505") {
    return NextResponse.json({
      message: "You’re already on the waitlist 🎉",
    });
  }

  if (error) {
    return NextResponse.json(
      { message: "We could not save your signup right now. Please check the waitlist table and insert policy setup." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "You're in 🎉",
  });
}
