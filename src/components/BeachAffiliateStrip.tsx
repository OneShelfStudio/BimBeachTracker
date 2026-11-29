"use client";

import { ExternalLink, Compass } from "lucide-react";
import { track } from "@vercel/analytics";
import type { BeachDefinition } from "@/lib/beaches";
import { getContextualAffiliatesForBeach } from "@/lib/affiliates";

interface BeachAffiliateStripProps {
  beach: BeachDefinition;
  compact?: boolean;
}

export default function BeachAffiliateStrip({
  beach,
  compact = false,
}: BeachAffiliateStripProps) {
  const recommendations = getContextualAffiliatesForBeach(beach);

  if (recommendations.length === 0) {
    return null;
  }

  if (compact) {
    return (
      <div className="rounded-sm border border-white/10 bg-[#040c16]/85 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
            <Compass className="h-3 w-3" />
            <span>Experiences &amp; Getting Around</span>
          </span>
          <span>Partner Links</span>
        </div>
        <div className="flex flex-col gap-1.5">
          {recommendations.map((rec) => (
            <a
              key={rec.id}
              href={rec.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() =>
                track("affiliate_click", {
                  network: rec.network,
                  id: rec.id,
                  beach: beach.slug,
                })
              }
              className="group flex items-center justify-between gap-2 rounded-sm border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-200 hover:border-cyan-400/40 hover:text-white transition"
            >
              <span className="truncate font-medium group-hover:text-cyan-200">
                {rec.title}
              </span>
              <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <span>{rec.ctaLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Travel Experiences & Car Rental Comparison"
      className="rounded-sm border border-white/10 bg-[#050f1b]/90 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            Curated for {beach.name}
          </p>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
            Tours, Water Activities &amp; Rental Comparisons
          </h3>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-slate-400">
          Affiliate Partner Links
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recommendations.map((rec) => (
          <a
            key={rec.id}
            href={rec.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() =>
              track("affiliate_click", {
                network: rec.network,
                id: rec.id,
                beach: beach.slug,
              })
            }
            className="group flex flex-col justify-between rounded-sm border border-white/10 bg-[#040c16] p-4 space-y-3 hover:border-cyan-400/45 transition"
          >
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                via {rec.networkLabel}
              </span>
              <h4 className="font-serif text-base font-bold text-white group-hover:text-cyan-200 transition leading-snug">
                {rec.title}
              </h4>
              <p className="text-xs text-slate-300 font-light leading-relaxed">
                {rec.subtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 group-hover:text-cyan-200">
              <span>{rec.ctaLabel}</span>
              <ExternalLink className="h-3 w-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
