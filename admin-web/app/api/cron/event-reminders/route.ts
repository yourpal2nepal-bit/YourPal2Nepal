import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ReminderType = "day_before" | "day_of";

function getNepalNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const date = `${map.year}-${map.month}-${map.day}`;
  const hour = Number(map.hour || "0");
  return { date, hour };
}

function nextDate(dateString: string) {
  const [y, m, d] = dateString.split("-").map((v) => Number(v));
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function renderReminderEmail(params: {
  name: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string | null;
  eventLocation: string | null;
  type: ReminderType;
}) {
  const greetingName = params.name || "there";
  const whenLine =
    params.type === "day_before"
      ? "Your event is happening tomorrow."
      : "See you today at the event.";
  const subject =
    params.type === "day_before"
      ? `Reminder: ${params.eventTitle} is tomorrow`
      : `Today: ${params.eventTitle}`;

  const timeLine = params.eventTime ? `Time: ${params.eventTime}` : "Time: Check app for latest timing";
  const locationLine = params.eventLocation ? `Location: ${params.eventLocation}` : "Location: Check app";

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#1a1a1a">
      <p>Hi ${greetingName},</p>
      <p>${whenLine}</p>
      <p><strong>${params.eventTitle}</strong></p>
      <p>${timeLine}<br/>${locationLine}<br/>Date: ${params.eventDate}</p>
      <p>See you there!</p>
      <p>— Team YourPal2Nepal</p>
    </div>
  `;

  return { subject, html };
}

async function sendWithResend(args: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${args.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: args.from,
      to: [args.to],
      subject: args.subject,
      html: args.html,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend error ${response.status}: ${body}`);
  }
}

export async function GET(request: Request) {
  const { cronSecret, resendApiKey, reminderFromEmail } = getServerEnv();
  const authHeader = request.headers.get("authorization") || "";

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!resendApiKey) {
    return NextResponse.json(
      { ok: false, error: "Missing RESEND_API_KEY in environment." },
      { status: 500 }
    );
  }

  const supabase = createServiceClient();
  const { date: nepalToday, hour: nepalHour } = getNepalNow();
  const nepalTomorrow = nextDate(nepalToday);

  const shouldSendDayBefore = nepalHour >= 18;
  const shouldSendDayOf = nepalHour >= 8;

  const targetDates: string[] = [];
  if (shouldSendDayBefore) targetDates.push(nepalTomorrow);
  if (shouldSendDayOf) targetDates.push(nepalToday);

  if (targetDates.length === 0) {
    return NextResponse.json({ ok: true, skipped: true, reason: "Too early for reminders." });
  }

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id, title, event_date, event_time, location, status")
    .eq("status", "published")
    .in("event_date", targetDates);

  if (eventsError) {
    return NextResponse.json({ ok: false, error: eventsError.message }, { status: 500 });
  }

  let sent = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const event of events ?? []) {
    const reminderType: ReminderType =
      event.event_date === nepalTomorrow ? "day_before" : "day_of";

    const { data: attendees, error: attendeesError } = await supabase
      .from("event_attendees")
      .select("user_id")
      .eq("event_id", event.id);

    if (attendeesError) {
      errors.push(`attendees/${event.id}: ${attendeesError.message}`);
      continue;
    }

    for (const attendee of attendees ?? []) {
      const userId = String(attendee.user_id || "");
      if (!userId) continue;

      const { data: existingLog } = await supabase
        .from("event_reminder_logs")
        .select("id")
        .eq("event_id", event.id)
        .eq("user_id", userId)
        .eq("reminder_type", reminderType)
        .eq("event_date_snapshot", event.event_date)
        .maybeSingle();

      if (existingLog?.id) {
        skipped += 1;
        continue;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("first_name, full_name, username")
        .eq("id", userId)
        .maybeSingle();

      const { data: authUser, error: authUserError } = await supabase.auth.admin.getUserById(userId);
      const email = authUser?.user?.email || "";
      if (authUserError || !email) {
        errors.push(`email/${event.id}/${userId}: ${authUserError?.message || "No email found"}`);
        continue;
      }

      const displayName =
        profile?.first_name ||
        profile?.full_name ||
        profile?.username ||
        email.split("@")[0] ||
        "there";

      try {
        const emailPayload = renderReminderEmail({
          name: displayName,
          eventTitle: event.title || "Your event",
          eventDate: event.event_date || nepalToday,
          eventTime: event.event_time || null,
          eventLocation: event.location || null,
          type: reminderType,
        });

        await sendWithResend({
          apiKey: resendApiKey,
          from: reminderFromEmail,
          to: email,
          subject: emailPayload.subject,
          html: emailPayload.html,
        });

        await supabase.from("event_reminder_logs").insert({
          event_id: event.id,
          user_id: userId,
          reminder_type: reminderType,
          event_date_snapshot: event.event_date,
          recipient_email_snapshot: email,
          sent_at: new Date().toISOString(),
        });

        sent += 1;
      } catch (error: any) {
        errors.push(`send/${event.id}/${userId}: ${error?.message || "Unknown error"}`);
      }
    }
  }

  return NextResponse.json({
    ok: true,
    nepalToday,
    nepalHour,
    sent,
    skipped,
    errors,
  });
}
