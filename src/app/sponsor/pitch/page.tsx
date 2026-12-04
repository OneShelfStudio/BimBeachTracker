import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3, ExternalLink, MapPin, MousePointerClick, ShieldCheck } from "lucide-react";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import CopyPitchButton from "@/components/CopyPitchButton";
import { getIslandConditionsPayload } from "@/lib/openMeteo";
import { ISLAND_PARTNERS } from "@/lib/sponsors";
import { getMergedPartnerClicksSummary } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partner Media Kit & Live Outbound Click Digest | BIM Beach Tracker",
  description:
    "Shareable Barbados sponsor media kit with live platform reach, verified outbound partner click attribution, and transparent sponsorship rates.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SponsorPitchPage() {
  const [clickSummary, conditions] = await Promise.all([
    getMergedPartnerClicksSummary(),
    getIslandConditionsPayload(),
  ]);

  const totalBeaches = conditions.beaches.length;
  const totalLiveCams = conditions.islandSummary.totalLiveCameras;
  const whatsappHref =
    "https://wa.me/12468508210?text=Hi!%20I%20just%20reviewed%20the%20BIM%20Beach%20Tracker%20Partner%20Media%20Kit%20and%20want%20to%20claim%20a%20sponsor%20spot.";

  const copyablePitchText = [
    "BIM Beach Tracker (bimbeachtracker.com) - Barbados Partner Media Kit",
    `- Audience: Hundreds of daily high-intent locals & visitors checking live cameras, waves, weather & tides right before heading out.`,
    `- Coverage: ${totalBeaches} Barbados beaches & ${totalLiveCams}+ live webcam feeds.`,
    `- Tracked Outbound Attribution: Every partner link routes through first-party UTM tracking (/api/out).`,
    "- Rates: Single Beach Spotlight from BDS $30/week (BDS $100/mo) | Coast Bundle BDS $180/mo | Island-Wide Partner BDS $200/mo.",
    "- Live Media Kit: https://www.bimbeachtracker.com/sponsor/pitch",
  ].join("\n");

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <Link
            href="/sponsor"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Sponsor Rates</span>
          </Link>
          <span className="text-xs text-slate-400">
            Updated {conditions.astDisplayTime}
          </span>
        </div>

        {/* Hero */}
        <section className="space-y-4">
          <span className="inline-block rounded-sm border border-cyan-400/35 bg-cyan-950/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            Partner Media Kit &amp; Live Click Attribution
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            High-Intent Barbados Beach Traffic, Verified to Your Door
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light max-w-3xl leading-relaxed">
            People open BIM Beach Tracker right before they pick a beach, book a car, grab lunch, or head to a water activity. Every partner placement features first-party outbound click tracking and direct UTM attribution so you see real traffic sent to your business.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <CopyPitchButton pitchText={copyablePitchText} />
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 hover:bg-amber-200 transition"
            >
              <span>Book a Sponsor Spot on WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* 4 Reach Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-sm border border-white/15 bg-[#061220]/95 p-4 space-y-1">
            <MapPin className="h-4 w-4 text-amber-300" />
            <div className="text-2xl font-bold text-white">{totalBeaches}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Barbados Beaches Mapped
            </div>
          </div>
          <div className="rounded-sm border border-white/15 bg-[#061220]/95 p-4 space-y-1">
            <BarChart3 className="h-4 w-4 text-cyan-300" />
            <div className="text-2xl font-bold text-white">{totalLiveCams}+</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Live Camera Feeds
            </div>
          </div>
          <div className="rounded-sm border border-white/15 bg-[#061220]/95 p-4 space-y-1">
            <MousePointerClick className="h-4 w-4 text-emerald-300" />
            <div className="text-2xl font-bold text-white">
              {clickSummary.totalClicks > 0 ? clickSummary.totalClicks : "Live"}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Verified Outbound Clicks
            </div>
          </div>
          <div className="rounded-sm border border-white/15 bg-[#061220]/95 p-4 space-y-1">
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            <div className="text-2xl font-bold text-amber-300">BDS $30/wk</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Entry Beach Spotlight
            </div>
          </div>
        </section>

        {/* Live Outbound Partner Click Attribution Table */}
        <section className="rounded-sm border border-white/15 bg-[#061220]/95 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-white">
                Active Island Partners &amp; Click Attribution
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                All outbound clicks route through /api/out with utm_source=bimbeachtracker.
              </p>
            </div>
            <Link
              href="/api/partner-clicks"
              className="text-xs font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              Raw JSON Feed ↗
            </Link>
          </div>

          <div className="divide-y divide-white/10">
            {ISLAND_PARTNERS.map((p) => {
              const clicks = clickSummary.totalByPartner[p.id] || 0;
              const sources = clickSummary.byPartnerAndSource[p.id] || {};
              const sourceEntries = Object.entries(sources);
              return (
                <div
                  key={p.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {p.badge} · {p.category}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-white">{p.name}</h3>
                    {sourceEntries.length > 0 ? (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Placements:{" "}
                        {sourceEntries
                          .map(([src, count]) => `${src} (${count})`)
                          .join(" · ")}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        First-party UTM attribution active across dashboard, nav &amp; beach pages
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <span className="inline-block rounded-sm border border-emerald-400/35 bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-300">
                      {clicks > 0 ? `${clicks} tracked clicks` : "Tracking Active"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Rate Card Quick Reference */}
        <section className="rounded-sm border border-amber-300/35 bg-[#071525]/95 p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-white">
            Simple Sponsorship Tiers (No Contracts)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-sm border border-white/10 bg-black/30 p-4 space-y-1.5">
              <div className="font-bold uppercase tracking-wider text-amber-300">
                Single Beach Spotlight
              </div>
              <div className="text-lg font-bold text-white">BDS $30 / week</div>
              <p className="text-slate-300 font-light">
                Exclusive placement on 1 beach page (or BDS $100 / month).
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-black/30 p-4 space-y-1.5">
              <div className="font-bold uppercase tracking-wider text-cyan-300">
                Coast Bundle (3 to 5 Beaches)
              </div>
              <div className="text-lg font-bold text-white">BDS $180 / month</div>
              <p className="text-slate-300 font-light">
                Coverage across multiple bays along one Barbados coast.
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-black/30 p-4 space-y-1.5">
              <div className="font-bold uppercase tracking-wider text-emerald-300">
                Island-Wide Partner
              </div>
              <div className="text-lg font-bold text-white">BDS $200 / month</div>
              <p className="text-slate-300 font-light">
                Main dashboard + all 46 beach pages + Partners directory.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
