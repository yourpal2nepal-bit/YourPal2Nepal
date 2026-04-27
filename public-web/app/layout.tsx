import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "YourPal2Nepal | Coming Soon",
    template: "%s | YourPal2Nepal",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "Nepal travel",
    "Nepal experiences",
    "Nepal events",
    "Nepal communities",
    "digital nomads Nepal",
    "expats in Nepal",
  ],
  openGraph: {
    title: "YourPal2Nepal | Coming Soon",
    description: siteConfig.description,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "YourPal2Nepal | Coming Soon",
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="site-body">
        <div className="page-wrap">
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
