"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  description?: string;
};

type NavGroup = {
  title: string;
  hint: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    title: "Overview",
    hint: "Founder view",
    items: [{ href: "/dashboard", label: "Founder Dashboard" }],
  },
  {
    title: "App Content",
    hint: "Mobile app data",
    items: [
      { href: "/experiences", label: "Experiences" },
      { href: "/trainings", label: "Trainings" },
      { href: "/events", label: "Events" },
      { href: "/hosts", label: "Hosts" },
      { href: "/communities", label: "Communities" },
    ],
  },
  {
    title: "Website Content",
    hint: "Public website pages",
    items: [
      { href: "/website/home", label: "Website Home" },
      { href: "/website/experience-creators", label: "Website Experience Creators" },
      { href: "/website/partners", label: "Website Vendors & Partners" },
      { href: "/website/blogs", label: "Website Blogs" },
      { href: "/website/faqs", label: "Website FAQs" },
      { href: "/website/about", label: "Website About" },
      { href: "/website/contact", label: "Website Contact" },
    ],
  },
  {
    title: "Website Leads",
    hint: "Website submissions",
    items: [
      { href: "/website/waitlist", label: "Website Waitlist" },
      { href: "/website/inbox", label: "Website Inbox" },
    ],
  },
  {
    title: "Operations",
    hint: "Accounts and system",
    items: [
      { href: "/users", label: "Users" },
      { href: "/bookings", label: "Bookings" },
      { href: "/setup", label: "Setup Guide" },
    ],
  },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <p className="eyebrow">YourPal2Nepal</p>
        <h1>Admin</h1>
        <p className="muted">Organized control center for app and website content.</p>
      </div>

      <nav className="sidebar-nav">
        {navGroups.map((group) => (
          <section className="sidebar-section" key={group.title}>
            <div className="sidebar-section-header">
              <p className="sidebar-section-title">{group.title}</p>
              <p className="sidebar-section-hint">{group.hint}</p>
            </div>
            <div className="sidebar-section-links">
              {group.items.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`sidebar-link ${active ? "sidebar-link-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
