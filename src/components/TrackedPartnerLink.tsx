"use client";

import type { ReactNode } from "react";
import { track } from "@vercel/analytics";
import { buildPartnerOutUrl } from "@/lib/sponsors";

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
      onClick={() =>
        track("partner_click", {
          partner: partnerId,
          source,
        })
      }
      className={className}
    >
      {children}
    </a>
  );
}
