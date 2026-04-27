import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <p className="eyebrow">YourPal2Nepal</p>
          <p className="footer-copy">{siteConfig.tagline}</p>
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
