import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <div className="footer-brand-mark">
            <Image
              src="/logo.png"
              alt="YourPal2Nepal logo"
              width={80}
              height={32}
              className="footer-logo-image"
            />
            <p className="eyebrow">YourPal2Nepal</p>
          </div>
          <p className="footer-copy">{siteConfig.tagline}</p>
          <p className="footer-meta">Website + app ecosystem built in Nepal.</p>
        </div>

        <div className="footer-links">
          {siteConfig.footerNav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
