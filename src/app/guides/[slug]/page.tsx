import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Video } from "lucide-react";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import TrackedPartnerLink from "@/components/TrackedPartnerLink";
import {
  BARBADOS_GUIDES,
  getGuideBySlug,
  selectBeachesForGuide,
} from "@/lib/guides";
import { getIslandConditionsPayload } from "@/lib/openMeteo";
import { plainStatusLabel, statusToneClass } from "@/lib/scoring";
import { ISLAND_PARTNERS } from "@/lib/sponsors";

export const revalidate = 300;

export function generateStaticParams() {
  return BARBADOS_GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const guide = getGuideBySlug(params.slug);
  if (!guide) return {};

  const url = `https://www.bimbeachtracker.com/guides/${guide.slug}`;
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: guide.metaTitle,
      description: guide.metaDescription,
      url,
      siteName: "BIM Beach Tracker",
      type: "website",
      images: [
        {
          url: "/api/og?type=home",
          width: 1200,
          height: 630,
          alt: guide.metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.metaTitle,
      description: guide.metaDescription,
      images: ["/api/og?type=home"],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) notFound();

  const payload = await getIslandConditionsPayload();
  const rankedBeaches = selectBeachesForGuide(guide, payload.beaches);
  const featuredPartner = guide.featuredPartnerId
    ? ISLAND_PARTNERS.find((p) => p.id === guide.featuredPartnerId)
    : undefined;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "BIM Beach Tracker",
            item: "https://www.bimbeachtracker.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Guides",
            item: "https://www.bimbeachtracker.com/guides",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.title,
            item: `https://www.bimbeachtracker.com/guides/${guide.slug}`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Barbados Guides</span>
          </Link>
          <span className="text-xs text-slate-400">
            {payload.currentDateFullLabel ? `${payload.currentDateFullLabel} · ` : ""}
            Updated {payload.astDisplayTime}
          </span>
        </div>

        <header className="space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300 block">
            {guide.kicker}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            {guide.title}
          </h1>
          <p className="max-w-3xl text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            {guide.intro}
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <Link
              href="/"
              className="rounded-sm bg-amber-300 px-4 py-2 font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition"
            >
              Open Live Island Map
            </Link>
            <Link
              href="/cameras"
              className="rounded-sm border border-white/20 bg-white/5 px-4 py-2 font-bold uppercase tracking-wider text-white hover:border-amber-300 transition"
            >
              Watch Live Webcams
            </Link>
            <Link
              href="/weather"
              className="rounded-sm border border-white/20 bg-white/5 px-4 py-2 font-bold uppercase tracking-wider text-white hover:border-amber-300 transition"
            >
              7-Day Coast Weather
            </Link>
          </div>
        </header>

        {featuredPartner && (
          <section className="rounded-sm border border-amber-300/45 bg-[#071628] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="h-20 w-full sm:w-28 shrink-0 rounded-sm bg-white p-2.5 flex items-center justify-center ring-1 ring-inset ring-slate-900/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredPartner.logoUrl}
                  alt={featuredPartner.name}
                  className="max-h-16 max-w-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
                  {featuredPartner.badge} · {featuredPartner.category}
                </span>
                <h2 className="font-serif text-xl font-bold text-white">
                  {featuredPartner.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-light">
                  {featuredPartner.description}
                </p>
              </div>
              <TrackedPartnerLink
                partnerId={featuredPartner.id}
                source={`guide_${guide.slug}`}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 hover:bg-amber-200 transition"
              >
                <span>{featuredPartner.ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </TrackedPartnerLink>
            </div>
          </section>
        )}

        {/* Ranked Live Beaches */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h2 className="font-serif text-2xl font-bold text-white">
              Live Beach Rankings ({rankedBeaches.length})
            </h2>
            <span className="text-xs text-slate-400">
              {payload.tideSchedule.nextTideSummary}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rankedBeaches.map((item, idx) => {
              const status = plainStatusLabel(item);
              const tone = statusToneClass(status.tone);
              return (
                <Link
                  key={item.beach.slug}
                  href={`/beach/${item.beach.slug}`}
                  className="group flex flex-col justify-between rounded-sm border border-white/15 bg-[#061220]/95 p-5 space-y-3 transition hover:border-amber-300/60"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest">
                      <span className="text-cyan-300">
                        #{idx + 1} · {item.beach.parish} ({item.beach.coast})
                      </span>
                      <span className={`px-2 py-0.5 border ${tone}`}>
                        {status.text}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-white group-hover:text-amber-300 transition">
                      {item.beach.name}
                    </h3>
                    <p className="text-xs text-slate-300 font-light line-clamp-2">
                      {item.beach.tagline}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                    <span>
                      Waves <strong className="text-white">{item.inshoreWaveM.toFixed(2)}m</strong> · Seaweed{" "}
                      <strong className="text-emerald-300">{item.effectiveSargassumScore}%</strong>
                    </span>
                    {item.beach.hasLiveCam && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-300">
                        <Video className="h-3 w-3" />
                        <span>Live Cam</span>
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="rounded-sm border border-white/15 bg-[#061220]/95 p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-white/10">
            {guide.faqs.map((faq) => (
              <div key={faq.q} className="py-3.5 space-y-1">
                <h3 className="text-sm font-bold text-amber-200">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
