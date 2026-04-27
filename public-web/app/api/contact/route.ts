import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublicServerClient } from "@/lib/supabase";

type ContactPayload = {
  name?: string;
  email?: string;
  message?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as ContactPayload;

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const message = body.message?.trim();

  if (!name || !email || !message) {
    return NextResponse.json(
      { message: "Name, email, and message are required." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin() ?? getSupabasePublicServerClient();

  const { error } = await supabase.from("contact_inquiries").insert({
    name,
    email,
    message,
    source: "public_web_contact_page",
  });

  if (error) {
    return NextResponse.json(
      { message: "We could not save your message right now. Please check the contact table and insert policy setup." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Message sent. We’ll get back to you soon.",
  });
}
