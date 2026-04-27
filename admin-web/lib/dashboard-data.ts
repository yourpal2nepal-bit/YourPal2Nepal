import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import type { WebsiteContentRow } from "@/lib/website-cms";

export type SummaryMetric = {
  label: string;
  value: string;
  help: string;
  href?: string;
};

function startOfTodayISO() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

function todayDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfMonthDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

function endOfMonthDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth();
  const end = new Date(year, month + 1, 0);
  return `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(
    end.getDate()
  ).padStart(2, "0")}`;
}

async function getAdminDataClient() {
  try {
    return createServiceClient();
  } catch {
    return createClient();
  }
}

export async function getFounderDashboardData() {
  const supabase = await getAdminDataClient();
  const today = todayDateString();
  const startOfToday = startOfTodayISO();
  const startOfMonth = startOfMonthDateString();
  const endOfMonth = endOfMonthDateString();

  const [
    usersCount,
    experiencesCount,
    trainingsCount,
    eventsCount,
    communitiesCount,
    bookingsCount,
    bookingsToday,
    bookingsThisMonth,
    testBookingsCount,
    recentUsers,
    recentBookings,
    thisMonthEvents,
    eventAttendeesThisMonth,
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase.from("experiences").select("*", { count: "exact", head: true }),
    supabase.from("trainings").select("*", { count: "exact", head: true }),
    supabase.from("events").select("*", { count: "exact", head: true }),
    supabase.from("communities").select("*", { count: "exact", head: true }),
    supabase.from("bookings").select("*", { count: "exact", head: true }),
    supabase
      .from("bookings")
      .select("total_price")
      .eq("booking_date", today)
      .neq("status", "cancelled"),
    supabase
      .from("bookings")
      .select("experience_id, training_id, content_type, experience_title, num_people, total_price, booking_date, status, payment_status, stripe_payment_intent_id")
      .gte("booking_date", startOfMonth)
      .lte("booking_date", endOfMonth)
      .neq("status", "cancelled"),
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("payment_status", "pending"),
    supabase
      .from("users")
      .select("id, first_name, last_name, username, user_type, created_at")
      .gte("created_at", startOfToday)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("bookings")
      .select(
        "id, experience_title, booking_date, total_price, status, payment_status, content_type, num_people, user_id"
      )
      .order("booking_date", { ascending: false })
      .limit(10),
    supabase
      .from("events")
      .select("id, title, event_date")
      .gte("event_date", startOfMonth)
      .lte("event_date", endOfMonth),
    supabase.from("event_attendees").select("event_id"),
  ]);

  const revenueToday = (bookingsToday.data ?? []).reduce(
    (sum, booking) => sum + Number(booking.total_price ?? 0),
    0
  );
  const revenueThisMonth = (bookingsThisMonth.data ?? []).reduce(
    (sum, booking) => sum + Number(booking.total_price ?? 0),
    0
  );
  const experienceSeatsThisMonth = (bookingsThisMonth.data ?? []).reduce(
    (sum, booking) => sum + Number(booking.num_people ?? 0),
    0
  );
  const bookingsThisMonthCount = bookingsThisMonth.data?.length ?? 0;
  const thisMonthEventIds = new Set((thisMonthEvents.data ?? []).map((event) => event.id));
  const eventRsvpsThisMonth = (eventAttendeesThisMonth.data ?? []).filter((row) =>
    thisMonthEventIds.has(row.event_id)
  ).length;

  const bookingsByExperience = new Map<
    string,
    { title: string; bookings: number; guests: number; revenue: number }
  >();
  for (const booking of bookingsThisMonth.data ?? []) {
    const key = String(booking.experience_id ?? booking.experience_title ?? "unknown");
    const current = bookingsByExperience.get(key) ?? {
      title: booking.experience_title || "Unknown experience",
      bookings: 0,
      guests: 0,
      revenue: 0,
    };
    current.bookings += 1;
    current.guests += Number(booking.num_people ?? 0);
    current.revenue += Number(booking.total_price ?? 0);
    bookingsByExperience.set(key, current);
  }

  const topExperiences = [...bookingsByExperience.values()]
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  const eventTitleMap = new Map((thisMonthEvents.data ?? []).map((event) => [event.id, event.title]));
  const eventCounts = new Map<string, number>();
  for (const attendee of eventAttendeesThisMonth.data ?? []) {
    if (!thisMonthEventIds.has(attendee.event_id)) continue;
    eventCounts.set(attendee.event_id, (eventCounts.get(attendee.event_id) ?? 0) + 1);
  }

  const topEvents = [...eventCounts.entries()]
    .map(([eventId, count]) => ({
      id: eventId,
      title: eventTitleMap.get(eventId) || "Unknown event",
      rsvps: count,
    }))
    .sort((a, b) => b.rsvps - a.rsvps)
    .slice(0, 5);

  const metrics: SummaryMetric[] = [
    {
      label: "Users",
      value: String(usersCount.count ?? 0),
      help: "Total profile rows in Supabase today",
      href: "/users",
    },
    {
      label: "Experiences",
      value: String(experiencesCount.count ?? 0),
      help: "Current experience rows the app is using",
      href: "/experiences",
    },
    {
      label: "Trainings",
      value: String(trainingsCount.count ?? 0),
      help: "Current training rows the app is using",
      href: "/trainings",
    },
    {
      label: "Events",
      value: String(eventsCount.count ?? 0),
      help: "Current event rows the app is using",
      href: "/events",
    },
    {
      label: "Communities",
      value: String(communitiesCount.count ?? 0),
      help: "Current community rows the app is using",
      href: "/communities",
    },
    {
      label: "Bookings",
      value: String(bookingsCount.count ?? 0),
      help: "Total bookings in the shared database",
      href: "/bookings",
    },
    {
      label: "Test Bookings",
      value: String(testBookingsCount.count ?? 0),
      help: "Bookings created in test mode (payment_status = pending)",
      href: "/bookings",
    },
    {
      label: "Revenue Today",
      value: `$${revenueToday.toFixed(2)}`,
      help: "Based on bookings with today's booking date",
      href: "/bookings",
    },
    {
      label: "Booked This Month",
      value: String(bookingsThisMonthCount),
      help: "Experience bookings scheduled for this month",
      href: "/bookings",
    },
    {
      label: "Revenue This Month",
      value: `$${revenueThisMonth.toFixed(2)}`,
      help: "Revenue from experience bookings this month",
      href: "/bookings",
    },
    {
      label: "Experience Guests",
      value: String(experienceSeatsThisMonth),
      help: "Total experience seats booked this month",
      href: "/bookings",
    },
    {
      label: "Event RSVPs This Month",
      value: String(eventRsvpsThisMonth),
      help: "RSVPs for events happening this month",
      href: "/events",
    },
  ];

  return {
    metrics,
    recentUsers: recentUsers.data ?? [],
    recentBookings: recentBookings.data ?? [],
    topExperiences,
    topEvents,
    errors: {
      users: usersCount.error?.message,
      experiences: experiencesCount.error?.message,
      trainings: trainingsCount.error?.message,
      events: eventsCount.error?.message,
      communities: communitiesCount.error?.message,
      bookings: bookingsCount.error?.message,
      testBookings: testBookingsCount.error?.message,
    },
  };
}

export async function getWebsiteContentSections(platform: "website" | "mobile_app" = "website") {
  const supabase = await getAdminDataClient();
  const response = await supabase
    .from("website_content_sections")
    .select("id, platform, page_key, section_key, status, content")
    .eq("platform", platform)
    .order("page_key", { ascending: true })
    .order("section_key", { ascending: true });

  return {
    rows: (response.data ?? []) as WebsiteContentRow[],
    error: response.error?.message ?? null,
  };
}

export async function getBlogPosts() {
  const supabase = await getAdminDataClient();
  const response = await supabase
    .from("blog_posts")
    .select(
      "id, slug, title, excerpt, category, author_name, read_time, cover_image_url, status, published_at, created_at"
    )
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return response;
}

export async function getFaqs() {
  const supabase = await getAdminDataClient();
  const response = await supabase
    .from("faqs")
    .select("id, question, answer, category, sort_order, is_featured, status, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return response;
}

export async function getWebsiteLeads() {
  const supabase = await getAdminDataClient();
  const [
    waitlistResponse,
    contactResponse,
    creatorApplicationsResponse,
    vendorApplicationsResponse,
  ] = await Promise.all([
    supabase
      .from("waitlist_signups")
      .select("id, full_name, email, audience_type, source, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("contact_inquiries")
      .select("id, name, email, message, source, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("experience_creator_applications")
      .select(
        "id, full_name, phone, email, location, experience_title, audience, capacity, duration, host_reason, has_previous_experience, previous_experience_details, location_details, price_info, image_urls, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("vendor_partner_applications")
      .select(
        "id, company_name, contact_person, email, phone, location, experience_types, destinations, service_difference, price_range, has_online_bookings, has_licensed_guides, website_or_social, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return {
    waitlist: waitlistResponse,
    contact: contactResponse,
    creatorApplications: creatorApplicationsResponse,
    vendorApplications: vendorApplicationsResponse,
  };
}

export async function getTableRows(table: string) {
  const supabase = await getAdminDataClient();
  const response = await supabase.from(table).select("*").limit(50);
  return response;
}

export async function getDetailedBookings() {
  const supabase = await getAdminDataClient();
  return supabase
    .from("bookings")
    .select(
      "id, user_id, experience_id, training_id, content_type, experience_title, experience_image, booking_date, num_people, price_per_person, total_price, status, payment_status, stripe_payment_intent_id, created_at"
    )
    .order("booking_date", { ascending: false })
    .limit(100);
}
