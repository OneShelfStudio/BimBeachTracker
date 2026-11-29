import { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import DonateSupportCard from "@/components/DonateSupportCard";
import {
  buildPartnerOutUrl,
  ISLAND_PARTNERS,
} from "@/lib/sponsors";

export const metadata: Metadata = {
  title: "Featured Barbados Partners & Sponsors | BimBeachTracker",
  description:
    "Explore featured Barbados partners on BimBeachTracker including Time Out Rent-A-Car, Ridge Car Rentals, Gingara Barbados, and KeepBarbadosClean.com.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/partners",
  },
};

export default function PartnersPage() {
  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        <section className="space-y-3 border-b border-white/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Trusted Island Partners
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Featured Barbados Businesses &amp; Experiences
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light max-w-3xl leading-relaxed">
            Whether you need a reliable vehicle to explore all four coasts, a long-term rental, or an authentic Bajan cultural retreat, check out the businesses featured across BimBeachTracker.com.
          </p>
        </section>

        {/* Featured Island Partners Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ISLAND_PARTNERS.map((partner) => (
            <div
              key={partner.id}
              className="flex flex-col justify-between rounded-sm border border-white/15 bg-[#061220]/95 p-6 space-y-5 transition hover:border-amber-300/50"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-amber-300">{partner.badge}</span>
                  <span className="text-slate-400">{partner.category}</span>
                </div>
                <div
                  className={`h-28 w-full rounded-sm px-6 py-4 flex items-center justify-center ${
                    partner.logoTone === "light"
                      ? "bg-white ring-1 ring-inset ring-slate-900/10"
                      : "bg-gradient-to-br from-[#081729] via-[#040f1d] to-[#020810] ring-1 ring-inset ring-white/10"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    className="max-h-20 max-w-full object-contain"
                    loading="lazy"
                  />
                </div>
                <h2 className="font-serif text-2xl font-bold text-white">
                  {partner.name}
                </h2>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  {partner.tagline}
                </p>
                <p className="text-sm text-slate-300 font-light leading-relaxed">
                  {partner.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {partner.highlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-sm border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={buildPartnerOutUrl(partner.id, "partners_page")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-5 py-3 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
              >
                <span>{partner.ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </section>

        {/* Empty Sponsor Slots CTA */}
        <section className="rounded-sm border border-dashed border-amber-300/40 bg-[#071525]/95 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300 block">
              Empty Sponsor Slots Available
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Rent a Beach Page or Island-Wide Sponsor Space
            </h2>
            <p className="text-sm text-slate-300 font-light leading-relaxed">
              Single beach spotlights start at BDS $30/week or BDS $100/month, Coast Bundles (multi-location / one coast) are BDS $180/month, and Island-Wide Partners are BDS $200/month.
            </p>
          </div>
          <Link
            href="/sponsor"
            className="shrink-0 inline-flex items-center justify-center rounded-sm bg-amber-300 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
          >
            View Rates &amp; Rent Space →
          </Link>
        </section>

        {/* Direct Support / Custom Stripe Contribution */}
        <DonateSupportCard />

        {/* KeepBarbadosClean.com Sponsor Callout */}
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
            href={buildPartnerOutUrl("keep-barbados-clean", "partners_page_banner")}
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
