import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav-shell">
        <Link href="/" className="brand-mark" aria-label="YourPal2Nepal home">
          <Image
            src="/logo.png"
            alt="YourPal2Nepal logo"
            className="brand-logo-image"
            width={100}
            height={40}
            priority
          />
          <span className="brand-wordmark">YourPal2Nepal</span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          {siteConfig.nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href="/waitlist" className="site-nav-cta">
            Join waitlist
          </Link>
        </nav>
      </div>
    </header>
  );
}
