import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "YourPal2Nepal Admin",
  description: "Founder-friendly admin dashboard for YourPal2Nepal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
