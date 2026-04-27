"use client";

import Image from "next/image";

type LoadingScreenProps = {
  phase?: "entering" | "exiting";
  variant?: "brand" | "light";
  subtitle?: string;
};

export function LoadingScreen({
  phase = "entering",
  variant = "brand",
  subtitle = "Launching soon",
}: LoadingScreenProps) {
  return (
    <div
      aria-hidden="true"
      className={`loading-screen loading-screen-${variant} loading-screen-${phase}`}
    >
      <div className="loading-screen-inner">
        <div className="loading-logo-shell">
          <Image
            src="/logo.png"
            alt="YourPal2Nepal logo"
            className="loading-logo loading-logo-ghost"
            width={260}
            height={260}
            priority
          />

          <div className="loading-logo-reveal">
            <Image
              src="/logo.png"
              alt="YourPal2Nepal logo"
              className="loading-logo loading-logo-solid"
              width={260}
              height={260}
              priority
            />
          </div>
        </div>

        <p className="loading-subtitle">{subtitle}</p>
        <span className="loading-pulse-dot" />
      </div>
    </div>
  );
}
