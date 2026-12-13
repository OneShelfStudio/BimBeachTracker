"use client";

import type { ReactNode } from "react";
import { track } from "@vercel/analytics";
import { buildPartnerOutUrl } from "@/lib/sponsors";

export function trackPartnerClickClient(partnerId: string, source: string): void {
  try {
    track("partner_click", {
      partner: partnerId,
      source,
    });
  } catch {
    // Ignore analytics errors
  }

  try {
    const payload = JSON.stringify({ partnerId, source });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/partner-clicks", blob);
    } else if (typeof fetch !== "undefined") {
      void fetch("/api/partner-clicks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Non-blocking
  }
}

interface TrackedPartnerLinkProps {
  partnerId: string;
  source: string;
  className?: string;
  children: ReactNode;
}

export default function TrackedPartnerLink({
  partnerId,
  source,
  className,
  children,
}: TrackedPartnerLinkProps) {
  return (
    <a
      href={buildPartnerOutUrl(partnerId, source)}
      target="_blank"
      rel="noopener noreferrer nofollow"
      onClick={() => trackPartnerClickClient(partnerId, source)}
      className={className}
    >
      {children}
    </a>
  );
}
