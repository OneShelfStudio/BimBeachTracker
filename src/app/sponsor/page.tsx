import { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ExternalLink, MessageCircle, Mail, Sparkles } from "lucide-react";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import DonateSupportCard from "@/components/DonateSupportCard";
import TrackedPartnerLink from "@/components/TrackedPartnerLink";
import { ISLAND_PARTNERS } from "@/lib/sponsors";

export const metadata: Metadata = {
  title: "Sponsor a Beach Page & Advertising Rates | BimBeachTracker",
  description:
    "Rent an exclusive sponsor slot on BimBeachTracker.com. Transparent Barbados pricing starting at BDS $30/week or BDS $100/month to reach beachgoers across 46 Barbados beaches.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/sponsor",
  },
};

const TIERS = [
  {
    name: "Single Beach Spotlight",
    priceBds: "BDS $30 / week",
    altPrice: "or BDS $100 / month ($50 USD)",
    badge: "1 Beach Location",
    whoFor: "Single-location beach bars, chair & umbrella rentals, food vans, or surf shacks.",
    description:
      "Built for businesses operating at one specific beach (such as Pebbles Beach, Miami Beach, Accra, Mullins, or Bathsheba). Only 1 featured business per beach.",
    features: [
      "Exclusive business card on your chosen beach page",
      "Direct 1-tap WhatsApp or booking website link",
      "Visible right below live cameras & wave conditions",
      "Same-day setup with zero long-term contracts",
    ],
    accentClass: "border-amber-300/50 bg-[#071525]/95",
    badgeClass: "bg-amber-300 text-slate-950",
  },
  {
    name: "Coast Bundle (3 to 5 Beaches)",
    priceBds: "BDS $180 / month",
    altPrice: "($90 USD / month)",
    badge: "Multi-Location / One Coast",
    whoFor: "Businesses with multiple locations along a coast, mobile trucks, or snorkel/watersports tours.",
    description:
      "Ideal if you operate multiple branches along the South, West, or East Coast, or run a mobile service covering several neighboring bays on one side of the island.",
    features: [
      "Placement on 3 to 5 beach pages along one coast",
      "Direct WhatsApp, phone, or website CTA button",
      "Highlight multiple storefronts or pickup spots",
      "Cancel or swap beaches anytime",
    ],
    accentClass: "border-cyan-400/35 bg-[#061220]/95",
    badgeClass: "bg-cyan-400/20 text-cyan-300 border border-cyan-400/40",
  },
  {
    name: "Island-Wide Category Partner",
    priceBds: "BDS $200 / month",
    altPrice: "($100 USD / month)",
    badge: "All 46 Beaches (Island-Wide)",
    whoFor: "Car rentals, island tours, catamaran charters, or brands serving all coasts.",
    description:
      "Built for businesses that serve visitors across the entire island regardless of which beach they pick, giving you visibility on the main dashboard and every beach page.",
    features: [
      "Featured on the main BimBeachTracker dashboard",
      "Visible across all 46 Barbados beach pages",
      "Direct link to your fleet, rates, or booking page",
      "Priority placement in the Local Partners directory",
    ],
    accentClass: "border-emerald-400/35 bg-[#061220]/95",
    badgeClass: "bg-emerald-400/20 text-emerald-300 border border-emerald-400/40",
  },
];

export default function SponsorPage() {
  const whatsappHref =
    "https://wa.me/12468508210?text=Hi!%20I%27d%20like%20to%20rent%20a%20sponsor%20slot%20on%20BimBeachTracker.com.%20Here%20is%20my%20business%20info%3A";
  const mailtoHref =
    "mailto:ryanb@digital-dads-llc.com?subject=BimBeachTracker.com%20Sponsor%20Slot%20Inquiry";

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">

        {/* Hero */}
        <section className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Rent an Empty Sponsor Slot
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Put Your Business Where Barbados Checks the Water Every Day
          </h1>
          <p className="text-base sm:text-lg text-slate-300 font-light max-w-3xl leading-relaxed">
            BimBeachTracker.com is 100% free for locals and visitors checking live cameras, wave heights, and sargassum across all 46 Barbados beaches. Instead of paywalls or cluttered popups, empty sponsor slots on beach pages are open for genuine local businesses to rent.
          </p>
          <div>
            <Link
              href="/sponsor/pitch"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              <span>View Sponsor Media Kit &amp; Live Click Attribution →</span>
            </Link>
          </div>
        </section>

        {/* Payment Structure & Tiers */}
        <section className="space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Transparent Payment Structure
            </h2>
            <p className="text-sm text-slate-300 font-light mt-1">
              Simple weekly or monthly pricing in Barbados Dollars (BDS) or USD. No setup fees and no long-term lock-in contracts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-sm border p-6 space-y-5 ${tier.accentClass}`}
              >
                <div className="space-y-3">
                  <span
                    className={`inline-block rounded-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tier.badgeClass}`}
                  >
                    {tier.badge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {tier.name}
                  </h3>
                  <div>
                    <span className="text-2xl sm:text-3xl font-bold text-amber-300 block">
                      {tier.priceBds}
                    </span>
                    <span className="text-xs text-slate-400">{tier.altPrice}</span>
                  </div>
                  <p className="text-xs font-semibold text-cyan-300 bg-cyan-950/40 border border-cyan-400/25 rounded-sm px-2.5 py-1.5 leading-snug">
                    Best for: {tier.whoFor}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                    {tier.description}
                  </p>
                  <ul className="space-y-2 pt-2 border-t border-white/10">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-slate-200"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={`${whatsappHref}%20Interested%20in%20${encodeURIComponent(tier.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-4 py-3 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                >
                  <span>Claim This Tier on WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* How Payment & Going Live Works */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-sm border border-white/15 bg-[#061220]/90 p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <span>How Payment &amp; Setup Works</span>
            </h2>
            <ol className="space-y-3 text-sm text-slate-300 font-light list-decimal list-inside leading-relaxed">
              <li>
                <strong className="text-white font-semibold">Pick your beach or tier:</strong> Choose an empty beach page slot (like Miami Beach, Pebbles, Accra, or Mullins) or an island-wide spot.
              </li>
              <li>
                <strong className="text-white font-semibold">Send your business details:</strong> Message us your business name, a 1 to 2 sentence description of what you offer, and your WhatsApp number or website link.
              </li>
              <li>
                <strong className="text-white font-semibold">Easy digital payment:</strong> Pay weekly or monthly online by card (payment link or invoice) or local Barbados bank transfer. No in-person collection and no long-term lock-in contracts.
              </li>
              <li>
                <strong className="text-white font-semibold">Go live the same day:</strong> Your listing goes live across the dashboard and beach pages immediately once confirmed.
              </li>
            </ol>
          </div>

          {/* Direct Contact Card */}
          <div className="rounded-sm border border-amber-300/35 bg-[#071525]/95 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                How to Reach Out
              </span>
              <h2 className="font-serif text-2xl font-bold text-white">
                Ready to Reserve Your Beach Space?
              </h2>
              <p className="text-sm text-slate-300 font-light leading-relaxed">
                Reach out directly on WhatsApp or by email to check availability for a specific beach or request an island-wide spotlight. We reply quickly and can get your business live the same day.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-emerald-400 px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-emerald-300"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp +1 (246) 850-8210</span>
              </a>
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/5 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:border-amber-300 hover:text-amber-300"
              >
                <Mail className="h-4 w-4" />
                <span>Email ryanb@digital-dads-llc.com</span>
              </a>
            </div>
          </div>
        </section>

        {/* Direct Support / Custom Stripe Contribution */}
        <DonateSupportCard />

        {/* Featured Island Partners Showcase */}
        <section className="space-y-5 border-t border-white/15 pt-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Current Featured Island Partners
            </p>
            <h2 className="font-serif text-2xl font-bold text-white mt-1">
              Trusted Local Car Rental Partners on BimBeachTracker
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ISLAND_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="rounded-sm border border-white/15 bg-[#061220]/90 p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
                    {partner.badge} · {partner.category}
                  </span>
                  <div
                    className={`h-24 w-full rounded-sm px-5 py-3 flex items-center justify-center ${
                      partner.logoTone === "light"
                        ? "bg-white ring-1 ring-inset ring-slate-900/10"
                        : "bg-gradient-to-br from-[#081729] via-[#040f1d] to-[#020810] ring-1 ring-inset ring-white/10"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      className="max-h-16 max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {partner.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                    {partner.description}
                  </p>
                </div>
                <TrackedPartnerLink
                  partnerId={partner.id}
                  source="sponsor_page"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                >
                  <span>{partner.ctaLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </TrackedPartnerLink>
              </div>
            ))}
          </div>
        </section>

        {/* Community Environmental Partner */}
        <section className="rounded-sm border border-emerald-400/35 bg-emerald-950/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 block">
              Community Environmental Partner
            </span>
            <p className="text-sm text-slate-200 font-light">
              BimBeachTracker &amp; Digital Dads LLC are proud official sponsors of{" "}
              <strong className="text-white font-semibold">www.keepbarbadosclean.com</strong>, supporting island-wide beach and community cleanups across Barbados.
            </p>
          </div>
          <a
            href="https://www.keepbarbadosclean.com"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-sm border border-emerald-400/50 bg-emerald-400/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-400/20 transition"
          >
            <span>Visit KeepBarbadosClean.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
