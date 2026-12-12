"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import {
  ExternalLink,
  LocateFixed,
  Navigation,
  RefreshCw,
  Search,
  Video,
  X,
} from "lucide-react";
import { IslandTelemetryPayload } from "@/lib/openMeteo";
import { estimateUserDistanceAndDrive, haversineDistanceKm } from "@/lib/pivot";
import { formatCameraAge, plainStatusLabel, rankBestRightNow, statusToneClass } from "@/lib/scoring";
import { getCamerasForBeach, getPrimaryCameraForBeach, setStaleCameraIds } from "@/lib/cameras";
import {
  buildPartnerOutUrl,
  getFeaturedPartnersList,
  getGeoContextForPartner,
  getPartnerForBeach,
  ISLAND_PARTNERS,
} from "@/lib/sponsors";
import { useUserLocation } from "@/lib/useUserLocation";
import OceanBackground from "./OceanBackground";
import SiteNav from "./SiteNav";
import IslandMap from "./IslandMap";
import FilterPills, { QuickFilterKey } from "./FilterPills";
import ConditionsPanel from "./ConditionsPanel";
import CamHUDModal from "./CamHUDModal";
import SponsorInquiryModal from "./SponsorInquiryModal";
import SafetyDirectoryModal from "./SafetyDirectoryModal";
import DonateSupportCard from "./DonateSupportCard";
import AdUnit from "./AdUnit";

interface BimBeachDashboardProps {
  initialData: IslandTelemetryPayload;
  initialCheckIns?: unknown[];
}

export default function BimBeachDashboard({ initialData }: BimBeachDashboardProps) {
  const [data, setData] = useState<IslandTelemetryPayload>(initialData);
  // Hide stale cameras everywhere before any child renders
  setStaleCameraIds(data.staleCameraIds);
  const [selectedSlug, setSelectedSlug] = useState<string>("pebbles-beach");
  const [activeFilter, setActiveFilter] = useState<QuickFilterKey>("all");
  const [coastFilter, setCoastFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [camModalSlug, setCamModalSlug] = useState<string | null>(null);
  const [sponsorModalSlug, setSponsorModalSlug] = useState<string | null>(null);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOfflineCached, setIsOfflineCached] = useState(false);
  const [closestConfirmBanner, setClosestConfirmBanner] = useState<string | null>(null);
  const hasAutoFocusedRef = useRef(false);

  const {
    status: locationStatus,
    coords: userCoords,
    isLocal: isLocalUser,
    isRemote: isRemoteUser,
    showSoftPrompt,
    requestLocation,
    dismissPrompt,
    applyResolvedCoords,
  } = useUserLocation();

  // Progressive section switcher below the map so users aren't hit with a wall of content
  const [activeBottomTab, setActiveBottomTab] = useState<"cameras" | "beaches" | "spots">("cameras");

  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const panelSectionRef = useRef<HTMLDivElement | null>(null);
  const CACHE_KEY = "bim_conditions_cache_v1";

  const handleSelectBeachAndScroll = (
    slug: string,
    scrollTarget: "none" | "map" | "panel" = "none"
  ) => {
    setSelectedSlug(slug);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("beach", slug);
      window.history.replaceState({}, "", url.toString());

      if (scrollTarget === "map") {
        mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (scrollTarget === "panel") {
        panelSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleRefreshTelemetry = async (forceFresh = false) => {
    setIsRefreshing(true);
    try {
      const url = forceFresh
        ? `/api/conditions?fresh=1&t=${Date.now()}`
        : "/api/conditions";
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const json: IslandTelemetryPayload = await res.json();
        setData(json);
        setIsOfflineCached(false);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(json));
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch {
      try {
        if (localStorage.getItem(CACHE_KEY)) {
          setIsOfflineCached(true);
        }
      } catch {
        // Ignore storage errors
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const beachParam = params.get("beach");
      if (beachParam && data.beaches.some((b) => b.beach.slug === beachParam)) {
        setSelectedSlug(beachParam);
        hasAutoFocusedRef.current = true;
      } else {
        try {
          const cachedRaw = localStorage.getItem(CACHE_KEY);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as IslandTelemetryPayload;
            if (
              Array.isArray(cached?.beaches) &&
              cached.beaches.length > 0 &&
              Date.parse(cached.generatedAtIso) > Date.parse(initialData.generatedAtIso)
            ) {
              setData(cached);
            }
          }
        } catch {
          // Ignore malformed localStorage cache
        }
      }
    }
    const ageMs = Date.now() - Date.parse(initialData.generatedAtIso);
    if (Number.isNaN(ageMs) || ageMs > 120_000) {
      handleRefreshTelemetry(false);
    }
    const interval = setInterval(() => {
      handleRefreshTelemetry(false);
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isLocalUser || !userCoords || hasAutoFocusedRef.current) return;
    const greenPool = data.beaches.filter((b) => b.statusColor === "green");
    const pool = greenPool.length > 0 ? greenPool : data.beaches;
    let closest = pool[0];
    let minKm = Infinity;
    for (const candidate of pool) {
      const d = haversineDistanceKm(
        userCoords.lat,
        userCoords.lon,
        candidate.beach.lat,
        candidate.beach.lon
      );
      if (d < minKm) {
        minKm = d;
        closest = candidate;
      }
    }
    if (closest) {
      hasAutoFocusedRef.current = true;
      setSelectedSlug(closest.beach.slug);
      const est = estimateUserDistanceAndDrive(
        userCoords.lat,
        userCoords.lon,
        closest.beach.lat,
        closest.beach.lon
      );
      setClosestConfirmBanner(
        `Closest calm beach to you: ${closest.beach.name} (${est.shortBadge})`
      );
    }
  }, [isLocalUser, userCoords, data.beaches]);

  const filterCounts = useMemo<Record<QuickFilterKey, number>>(() => {
    const b = data.beaches;
    return {
      all: b.length,
      "best-swim": b.filter((x) => x.statusColor === "green" && x.swimScore >= 78).length,
      "zero-sargassum": b.filter((x) => x.effectiveSargassumScore <= 15).length,
      "turtle-snorkel": b.filter(
        (x) =>
          (x.beach.bestFor || []).some((t) => /turtle|snorkel/i.test(t)) ||
          /turtle|snorkel|reef/i.test(x.beach.description)
      ).length,
      "kid-friendly": b.filter((x) => x.beach.kidFriendly && x.statusColor !== "red").length,
      "sunset-bars": b.filter(
        (x) =>
          (x.beach.bestFor || []).some((t) => /sunset|bar|cocktail|dining/i.test(t)) ||
          /sunset|boardwalk|bar/i.test(x.beach.description)
      ).length,
      "surf-east": b.filter((x) => x.beach.surfSpot).length,
      "live-cam": b.filter((x) => x.beach.hasLiveCam).length,
    };
  }, [data.beaches]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return data.beaches
      .filter((item) => {
        const b = item.beach;
        return (
          b.name.toLowerCase().includes(q) ||
          b.slug.replace(/-/g, " ").toLowerCase().includes(q) ||
          b.parish.toLowerCase().includes(q) ||
          b.coast.toLowerCase().includes(q) ||
          b.tagline.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          (b.bestFor || []).some((t) => t.toLowerCase().includes(q))
        );
      })
      .slice(0, 7);
  }, [data.beaches, searchQuery]);

  const handleSelectSearchMatch = (slug: string) => {
    setCoastFilter("All");
    setActiveFilter("all");
    setSearchOpen(false);
    handleSelectBeachAndScroll(slug, "panel");
  };

  const filteredBeaches = useMemo(() => {
    return data.beaches.filter((item) => {
      if (coastFilter !== "All" && item.beach.coast !== coastFilter) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchName = item.beach.name.toLowerCase().includes(q);
        const matchParish = item.beach.parish.toLowerCase().includes(q);
        const matchDesc = item.beach.description.toLowerCase().includes(q);
        const matchBest = (item.beach.bestFor || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        if (!matchName && !matchParish && !matchDesc && !matchBest) return false;
      }
      switch (activeFilter) {
        case "best-swim":
          return item.statusColor === "green" && item.swimScore >= 78;
        case "zero-sargassum":
          return item.effectiveSargassumScore <= 15;
        case "turtle-snorkel":
          return (
            (item.beach.bestFor || []).some((t) => /turtle|snorkel/i.test(t)) ||
            /turtle|snorkel|reef/i.test(item.beach.description)
          );
        case "kid-friendly":
          return item.beach.kidFriendly && item.statusColor !== "red";
        case "sunset-bars":
          return (
            (item.beach.bestFor || []).some((t) => /sunset|bar|cocktail|dining/i.test(t)) ||
            /sunset|boardwalk|bar/i.test(item.beach.description)
          );
        case "surf-east":
          return item.beach.surfSpot;
        case "live-cam":
          return item.beach.hasLiveCam;
        default:
          return true;
      }
    });
  }, [data.beaches, activeFilter, coastFilter, searchQuery]);

  const filteredSlugs = useMemo(
    () => new Set(filteredBeaches.map((b) => b.beach.slug)),
    [filteredBeaches]
  );

  const selectedBundle = useMemo(() => {
    return (
      data.beaches.find((b) => b.beach.slug === selectedSlug) ||
      filteredBeaches[0] ||
      data.beaches[0]
    );
  }, [data.beaches, filteredBeaches, selectedSlug]);

  const camModalBundle = useMemo(() => {
    if (!camModalSlug) return null;
    return data.beaches.find((b) => b.beach.slug === camModalSlug) || null;
  }, [camModalSlug, data.beaches]);

  const liveCamBeaches = useMemo(() => {
    return data.beaches.filter((b) => b.beach.hasLiveCam);
  }, [data.beaches]);

  const featuredPartners = useMemo(() => getFeaturedPartnersList(), []);
  const cacheBust = data.generatedAtIso
    ? Math.floor(Date.parse(data.generatedAtIso) / 30000)
    : Math.floor(Date.now() / 60000);

  // Top 3 beaches right now (green only, best swim score, least seaweed)
  const bestRightNow = useMemo(() => rankBestRightNow(data.beaches, 3), [data.beaches]);
  const bestSlugs = useMemo(() => bestRightNow.map((b) => b.beach.slug), [bestRightNow]);

  // Freshest camera age for a beach, for the "Updated X min ago" label
  const freshestCamAge = (slug: string): number | null | undefined => {
    const ages = getCamerasForBeach(slug)
      .map((c) => data.cameraAgeMinutes?.[c.id])
      .filter((a): a is number => typeof a === "number");
    return ages.length > 0 ? Math.min(...ages) : null;
  };

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      {/* INTERACTIVE LIQUID CARIBBEAN OCEANIC CANVAS */}
      <OceanBackground />

      {/* PRIMARY SITE NAVIGATION (MOBILE + DESKTOP) */}
      <SiteNav />

      {/* COMPACT LIVE STATUS & QUICK ACTIONS BAR */}
      <div className="relative z-20 border-b border-white/10 bg-[#04101d]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span>{data.tideSchedule.nextTideSummary}</span>
            <span className="text-white/20 hidden sm:inline">|</span>
            <span className="text-cyan-300/90 hidden sm:inline tabular-nums">
              Updated {data.astDisplayTime}
            </span>
            {isOfflineCached && (
              <span className="rounded-sm border border-amber-300/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                Cached snapshot (weak signal)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => handleRefreshTelemetry(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-300 transition uppercase tracking-wider font-semibold"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-amber-300 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              <span>Refresh Live</span>
            </button>
            <span className="text-white/20">|</span>
            <button
              type="button"
              onClick={() => setShowSafetyModal(true)}
              className="text-rose-300 hover:text-rose-200 font-semibold uppercase tracking-wider underline underline-offset-4"
            >
              Safety &amp; Lifeguards
            </button>
          </div>
        </div>
      </div>

      {/* 2-STEP LOCATION PROMPT / PROXIMITY STATUS BANNER */}
      {showSoftPrompt && (
        <div className="relative z-20 border-b border-cyan-400/25 bg-[#06182b]/95">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <LocateFixed className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>
                On the island? Find the closest calm beach to you with live drive times.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => requestLocation(false)}
                className="rounded-sm bg-cyan-300 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-950 hover:bg-cyan-200 transition"
              >
                {locationStatus === "locating" ? "Locating..." : "Use My Location"}
              </button>
              <button
                type="button"
                onClick={dismissPrompt}
                aria-label="Dismiss location prompt"
                className="p-1 text-slate-400 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {isRemoteUser && (
        <div className="relative z-20 border-b border-amber-300/20 bg-[#081626]/95">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6 text-xs text-amber-200/90">
            <span>
              Browsing from outside Barbados: showing top calm beaches across the island today.
            </span>
          </div>
        </div>
      )}

      {closestConfirmBanner && isLocalUser && (
        <div className="relative z-20 border-b border-emerald-400/25 bg-emerald-950/40">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6 text-xs text-emerald-200">
            <span className="font-medium">{closestConfirmBanner}</span>
            <button
              type="button"
              onClick={() => setClosestConfirmBanner(null)}
              aria-label="Dismiss closest beach banner"
              className="p-0.5 text-emerald-300/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="relative z-10 mx-auto max-w-7xl px-5 pt-8 pb-16 sm:px-6 space-y-12">
        {/* ========================================================================= */}
        {/* 1. TOP SECTION: "WHERE DO YOU WANT TO GO TODAY?" + INTERACTIVE MAP & PANEL */}
        {/* ========================================================================= */}
        <section ref={mapSectionRef} className="scroll-mt-16 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-white/15 pb-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
                {(selectedBundle.marine.waterTempC ?? 28.4).toFixed(1)}°C (
                {Math.round(((selectedBundle.marine.waterTempC ?? 28.4) * 9) / 5 + 32)}°F) Water ·{" "}
                {data.tideSchedule.nextTideSummary}
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white">
                Where Do You Want to Go <span className="italic font-normal text-amber-200">Today?</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 font-light">
                Tap any beach on the Barbados map or filter by what you feel like doing today. Open the sections on the right only when you want deeper tide, wind, or local business spotlight details.
              </p>
            </div>

            {/* Coast & Search Filter Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border-b border-white/20 pb-1">
                {["All", "West", "South", "East/Southeast", "North"].map((coast) => (
                  <button
                    key={coast}
                    type="button"
                    onClick={() => setCoastFilter(coast)}
                    className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                      coastFilter === coast
                        ? "text-amber-300"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {coast === "All"
                      ? "All Coasts"
                      : coast === "East/Southeast"
                      ? "East"
                      : coast}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64 z-30">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchMatches.length > 0) {
                      e.preventDefault();
                      handleSelectSearchMatch(searchMatches[0].beach.slug);
                    } else if (e.key === "Escape") {
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search beach, turtles, shade..."
                  aria-label="Search Barbados beaches"
                  className="w-full rounded-sm border border-white/15 bg-[#061526] pl-8 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:border-amber-300 focus:outline-none"
                />

                {searchOpen && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 max-h-72 overflow-y-auto rounded-sm border border-amber-300/40 bg-[#040e1a] shadow-2xl">
                    {searchMatches.length > 0 ? (
                      searchMatches.map((m) => {
                        const dist =
                          isLocalUser && userCoords
                            ? estimateUserDistanceAndDrive(
                                userCoords.lat,
                                userCoords.lon,
                                m.beach.lat,
                                m.beach.lon
                              )
                            : null;
                        return (
                        <button
                          key={m.beach.slug}
                          type="button"
                          onClick={() => handleSelectSearchMatch(m.beach.slug)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs border-b border-white/10 last:border-b-0 hover:bg-amber-300/15 transition"
                        >
                          <div className="min-w-0">
                            <span className="block font-semibold text-white truncate">
                              {m.beach.name}
                            </span>
                            <span className="block text-[10px] text-slate-400">
                              {m.beach.parish} · {m.beach.coast} Coast
                              {dist ? ` · ${dist.shortBadge}` : ""}
                            </span>
                          </div>
                          <span className="shrink-0 text-[10px] font-bold text-cyan-300">
                            {m.inshoreWaveM.toFixed(2)}m
                          </span>
                        </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-3 text-xs text-slate-400">
                        No beaches matched &quot;{searchQuery.trim()}&quot;
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mood Filter Tabs */}
          <FilterPills
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            counts={filterCounts}
          />

          {/* Where to Go Right Now in Barbados (Live Top 3 Decision Deck) */}
          {bestRightNow.length > 0 && (
            <div className="rounded-sm border border-amber-300/35 bg-[#061424]/90 backdrop-blur-md p-4 sm:p-5 shadow-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  Where to Go Right Now in Barbados (Live Top 3)
                </p>
                <span className="text-[11px] text-slate-300">
                  Updated every 5 min · Calmest water &amp; lowest seaweed
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {bestRightNow.map((item, idx) => {
                  const plain = plainStatusLabel(item);
                  const isSel = item.beach.slug === selectedBundle.beach.slug;
                  const dist =
                    isLocalUser && userCoords
                      ? estimateUserDistanceAndDrive(
                          userCoords.lat,
                          userCoords.lon,
                          item.beach.lat,
                          item.beach.lon
                        )
                      : null;
                  const weedText =
                    item.effectiveSargassumScore <= 15
                      ? "Clear of seaweed"
                      : item.effectiveSargassumScore <= 35
                      ? "Light seaweed"
                      : "Seaweed alert";
                  return (
                    <div
                      key={item.beach.slug}
                      className={`flex flex-col justify-between gap-3 rounded-sm border p-3.5 transition ${
                        isSel
                          ? "border-amber-300 bg-amber-300/10"
                          : "border-white/15 bg-white/[0.04] hover:border-amber-300/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectBeachAndScroll(item.beach.slug, "none")}
                        className="text-left space-y-2 w-full"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                            <span>#{idx + 1} Best Right Now</span>
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                            {item.beach.coast} · {item.beach.parish}
                            {dist ? ` · ${dist.shortBadge}` : ""}
                          </span>
                        </div>

                        <div>
                          <span className="block truncate font-serif text-lg font-bold text-white">
                            {item.beach.name.replace(/\s*\([^)]*\)/g, "")}
                          </span>
                          <span className={`block text-xs font-semibold mt-0.5 ${statusToneClass(plain.tone)}`}>
                            {plain.text} · {item.inshoreWaveM.toFixed(2)}m waves
                          </span>
                          <span className="block text-[11px] text-emerald-300/90 mt-0.5">
                            {weedText}
                            {item.beach.hasLiveCam ? " · Live Camera Streaming" : ""}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-2 pt-1 border-t border-white/10">
                        {item.beach.hasLiveCam ? (
                          <button
                            type="button"
                            onClick={() => setCamModalSlug(item.beach.slug)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-amber-300 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition"
                          >
                            <Video className="h-3 w-3" />
                            <span>Watch Cam</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectBeachAndScroll(item.beach.slug, "map")}
                            className="flex-1 rounded-sm bg-white/10 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-white/20 transition"
                          >
                            Select on Map
                          </button>
                        )}
                        <Link
                          href={`/beach/${item.beach.slug}`}
                          className="rounded-sm border border-white/20 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-200 hover:border-amber-300 hover:text-amber-300 transition"
                        >
                          Full Guide →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Thumb-Friendly Quick Beach Selector Strip (1-Tap Jump on Mobile & Desktop) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Quick Jump:
            </span>
            {filteredBeaches.map((item) => {
              const isSel = item.beach.slug === selectedBundle.beach.slug;
              const dotColor =
                item.statusColor === "green"
                  ? "bg-emerald-400"
                  : item.statusColor === "amber"
                  ? "bg-amber-400"
                  : "bg-rose-400";
              const shortName = item.beach.name.replace(/\s*\([^)]*\)/g, "");
              const plain = plainStatusLabel(item);
              return (
                <button
                  key={item.beach.slug}
                  type="button"
                  onClick={() => handleSelectBeachAndScroll(item.beach.slug, "none")}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-sm border px-3.5 py-2.5 text-xs font-semibold transition ${
                    isSel
                      ? "border-amber-300 bg-amber-300 text-slate-950 shadow-md"
                      : "border-white/15 bg-[#061526]/90 text-slate-200 hover:border-white/40 hover:text-white"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 ${
                      isSel ? "bg-slate-950" : dotColor
                    }`}
                  />
                  <span>{shortName}</span>
                  <span className={`font-medium ${isSel ? "text-slate-800" : statusToneClass(plain.tone)}`}>
                    {plain.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Map (Left) + Selected Beach Drill-Down Panel (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <IslandMap
                beaches={data.beaches}
                filteredSlugs={filteredSlugs}
                selectedSlug={selectedBundle.beach.slug}
                bestSlugs={bestSlugs}
                externalUserLocation={isLocalUser ? userCoords : null}
                onUserLocationResolved={(resolved, remote) => {
                  if (resolved && !remote) {
                    applyResolvedCoords(resolved.lat, resolved.lon);
                  } else if (resolved && remote) {
                    applyResolvedCoords(resolved.lat, resolved.lon);
                  }
                }}
                onSelectBeach={(slug) => handleSelectBeachAndScroll(slug, "none")}
                onOpenLiveCam={(slug) => setCamModalSlug(slug)}
                dominantSwellLabel={data.islandSummary.dominantSwellLabel}
                dominantWindLabel={data.islandSummary.dominantWindLabel}
              />

              {/* Mobile & Quick Full-Page Bar Under Map so Users Can Jump to Tides or Full Beach Guide */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-amber-300/40 bg-[#071628]/95 backdrop-blur-md px-4 py-3 shadow-lg">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block">
                    Selected on Map · {selectedBundle.beach.coast} Coast
                  </span>
                  <span className="font-serif text-base font-bold text-white">
                    {selectedBundle.beach.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectBeachAndScroll(selectedBundle.beach.slug, "panel")}
                    className="lg:hidden rounded-sm bg-amber-300 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-950"
                  >
                    Tides &amp; Cam ↓
                  </button>
                  <Link
                    href={`/beach/${selectedBundle.beach.slug}`}
                    className="rounded-sm border border-cyan-300/40 bg-cyan-500/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950"
                  >
                    Full Beach Page →
                  </Link>
                </div>
              </div>
            </div>

            <div ref={panelSectionRef} className="lg:col-span-6 scroll-mt-16">
              <ConditionsPanel
                bundle={selectedBundle}
                tideSchedule={data.tideSchedule}
                hourlyForecast={
                  data.hourlyForecastByCoast?.[selectedBundle.beach.coast] ||
                  data.hourlyForecast
                }
                dailyForecast={data.dailyForecastByCoast?.[selectedBundle.beach.coast]}
                userCoords={isLocalUser ? userCoords : null}
                onSelectBeachSlug={(slug) => handleSelectBeachAndScroll(slug, "none")}
                onOpenLiveCam={(slug) => setCamModalSlug(slug)}
                onOpenSponsorModal={(slug) => setSponsorModalSlug(slug)}
                onReportSubmitted={() => handleRefreshTelemetry(true)}
              />
            </div>
          </div>

          <AdUnit
            slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BEACH_TOP || "4800798822"}
            variant="beach"
            label="Sponsored"
          />
        </section>

        {/* ========================================================================= */}
        {/* 2. FEATURED BARBADOS PARTNERS & QUICK PAGE NAVIGATION (HIGH ON MOBILE)    */}
        {/* ========================================================================= */}
        <section className="rounded-sm border border-white/15 bg-[#061220]/90 backdrop-blur-md p-5 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                Trusted Local Businesses &amp; Experiences
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-0.5">
                Featured Barbados Partners
              </h2>
            </div>
            <Link
              href="/sponsor"
              className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Want your business featured here? View rates →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...ISLAND_PARTNERS]
              .map((partner) => ({
                partner,
                geo: getGeoContextForPartner(partner, {
                  userCoords: isLocalUser ? userCoords : null,
                  beachName: selectedBundle.beach.name,
                  coast: selectedBundle.beach.coast,
                }),
              }))
              .sort((a, b) => {
                const da = a.geo?.driveMinutes ?? 999;
                const db = b.geo?.driveMinutes ?? 999;
                return da - db;
              })
              .map(({ partner, geo }) => (
              <div
                key={partner.id}
                className="flex flex-col justify-between rounded-sm border border-white/15 bg-[#040c16] p-5 space-y-4 transition hover:border-amber-300/50"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider">
                    <span className="font-bold text-amber-300">{partner.badge}</span>
                    <span className="text-slate-400 truncate ml-2">{partner.category}</span>
                  </div>
                  {geo && (
                    <span className="inline-block rounded-sm border border-emerald-400/35 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {geo.label}
                    </span>
                  )}
                  <div
                    className={`h-24 w-full rounded-sm px-4 py-3 flex items-center justify-center ${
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
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                    {partner.name}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    {partner.tagline}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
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
                  href={buildPartnerOutUrl(partner.id, "home_featured_partners")}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track("partner_click", {
                      partner: partner.id,
                      source: "home_featured_partners",
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                >
                  <span>{partner.ctaLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* COMPACT 2x2 QUICK JUMP CARDS TO DEDICATED PAGES */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              href: "/cameras",
              kicker: `${data.islandSummary.totalLiveCameras} Live Feeds`,
              title: "Live Webcams",
              desc: "Multi-angle cams across all 4 coasts.",
            },
            {
              href: "/beaches",
              kicker: `${data.beaches.length} Beaches`,
              title: "All Beaches",
              desc: "Search & sort by swim score.",
            },
            {
              href: "/partners",
              kicker: "Island-Wide",
              title: "Partners",
              desc: "Car rentals, retreats & sponsors.",
            },
            {
              href: "/sponsor",
              kicker: "From BDS $30/wk",
              title: "Sponsor",
              desc: "Rent an empty beach sponsor slot.",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-sm border border-white/15 bg-[#061220]/90 p-4 sm:p-5 space-y-1 transition hover:border-amber-300/60"
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 block">
                {card.kicker}
              </span>
              <h3 className="font-serif text-base sm:text-lg font-bold text-white group-hover:text-amber-300 transition">
                {card.title} →
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-300 font-light line-clamp-2">{card.desc}</p>
            </Link>
          ))}
        </section>

        {/* ========================================================================= */}
        {/* 3. PROGRESSIVE PREVIEW TABS: CAMERAS / BEACHES / BUSINESS PARTNERSHIPS     */}
        {/* ========================================================================= */}
        <section className="border-t border-white/15 pt-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Explore More When You Need It
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white mt-0.5">
                Live Cameras, All {data.beaches.length} Beaches &amp; Local Partnerships
              </h2>
            </div>

            {/* 3 Clean Section Switcher Tabs */}
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveBottomTab("cameras")}
                className={`pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition ${
                  activeBottomTab === "cameras"
                    ? "border-amber-300 text-amber-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                Live Cameras ({liveCamBeaches.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveBottomTab("beaches")}
                className={`pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition ${
                  activeBottomTab === "beaches"
                    ? "border-amber-300 text-amber-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                All Beaches ({filteredBeaches.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveBottomTab("spots")}
                className={`pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition ${
                  activeBottomTab === "spots"
                    ? "border-amber-300 text-amber-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                Local Businesses &amp; Partnerships
              </button>
            </div>
          </div>

          {/* TAB A: LIVE CAMERAS PREVIEW (4 FEATURED + LINK TO FULL /cameras PAGE) */}
          {activeBottomTab === "cameras" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {liveCamBeaches.slice(0, 4).map((item) => {
                const cam = getPrimaryCameraForBeach(item.beach.slug);
                const allCams = getCamerasForBeach(item.beach.slug);
                if (!cam) return null;

                const waterText =
                  item.inshoreWaveM <= 0.25
                    ? "Calm like a pool"
                    : item.inshoreWaveM <= 0.5
                    ? "Gentle waves"
                    : "Active surf";

                const seaweedText =
                  item.effectiveSargassumScore <= 15
                    ? "Clear of seaweed"
                    : "Light seaweed";

                return (
                  <div
                    key={item.beach.slug}
                    className="group relative h-[240px] w-full overflow-hidden rounded-sm border border-white/15 bg-black text-left shadow-xl transition hover:border-amber-300"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${cam.snapshotUrl}?t=${cacheBust}`}
                      alt={`Live camera at ${item.beach.name}`}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="bg-slate-950/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-300 border border-white/15">
                        ● {formatCameraAge(freshestCamAge(item.beach.slug))}
                      </span>
                      {allCams.length > 1 && (
                        <span className="bg-slate-950/85 px-2 py-1 text-[10px] font-semibold text-slate-200 border border-white/15">
                          {allCams.length} Angles
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-4 space-y-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-white">
                          {item.beach.name}
                        </h3>
                        <p className="text-xs text-slate-200">
                          <span className={`font-semibold ${statusToneClass(plainStatusLabel(item).tone)}`}>
                            {plainStatusLabel(item).text}
                          </span>{" "}
                          · {waterText} · {seaweedText} · {item.beach.coast} Coast
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setCamModalSlug(item.beach.slug)}
                          className="flex-1 bg-amber-300 hover:bg-amber-200 text-slate-950 py-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-center transition"
                        >
                          Watch Cam
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectBeachAndScroll(item.beach.slug, "map")}
                          className="flex-1 bg-slate-950/85 hover:bg-slate-900 text-white border border-white/25 py-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-center transition"
                        >
                          View on Map
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
              <div className="flex justify-center pt-1">
                <Link
                  href="/cameras"
                  className="inline-flex items-center justify-center rounded-sm border border-amber-300/60 bg-amber-300/10 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-300 hover:bg-amber-300 hover:text-slate-950 transition"
                >
                  View All {liveCamBeaches.length} Live Camera Bays →
                </Link>
              </div>
            </div>
          )}

          {/* TAB B: ALL BEACHES PREVIEW (6 FEATURED + LINK TO FULL /beaches PAGE) */}
          {activeBottomTab === "beaches" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBeaches.slice(0, 6).map((item) => {
                const isSelected = item.beach.slug === selectedBundle.beach.slug;
                const primaryCam = getPrimaryCameraForBeach(item.beach.slug);
                const allCams = getCamerasForBeach(item.beach.slug);
                const partner = getPartnerForBeach(item.beach.slug, item.beach.name);
                const dist =
                  isLocalUser && userCoords
                    ? estimateUserDistanceAndDrive(
                        userCoords.lat,
                        userCoords.lon,
                        item.beach.lat,
                        item.beach.lon
                      )
                    : null;

                const cardImageSrc =
                  item.beach.hasLiveCam && primaryCam?.snapshotUrl
                    ? `${primaryCam.snapshotUrl}?t=${cacheBust}`
                    : item.beach.coverPhoto;

                const waterLine =
                  item.inshoreWaveM <= 0.25
                    ? "Calm like a swimming pool today"
                    : item.inshoreWaveM <= 0.5
                    ? "Gentle swimming waves near shore"
                    : "Lively waves & coastal breeze";

                const seaweedLine =
                  item.effectiveSargassumScore <= 15
                    ? "Clear of seaweed"
                    : item.effectiveSargassumScore <= 35
                    ? "Light seaweed on tideline"
                    : "Seaweed present today";

                return (
                  <article
                    key={item.beach.slug}
                    className={`group relative flex h-[380px] flex-col justify-between overflow-hidden rounded-sm border bg-black transition-all ${
                      isSelected
                        ? "border-amber-300 shadow-2xl"
                        : "border-white/15 hover:border-white/40"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cardImageSrc}
                      alt={item.beach.name}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030d18] via-[#030d18]/75 to-black/20" />

                    <div className="relative z-10 flex items-start justify-between gap-2 p-4">
                      <span className="bg-slate-950/85 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-200">
                        {item.beach.parish} · {item.beach.coast} Coast
                        {dist ? ` · ${dist.shortBadge}` : ""}
                      </span>

                      {item.beach.hasLiveCam && primaryCam && (
                        <button
                          type="button"
                          onClick={() => setCamModalSlug(item.beach.slug)}
                          className="inline-flex items-center gap-1.5 bg-amber-300 hover:bg-amber-200 text-slate-950 px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition shadow-md"
                        >
                          <Video className="h-3 w-3" />
                          <span>
                            Live Cam {allCams.length > 1 ? `(${allCams.length})` : ""}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="relative z-10 p-5 space-y-3">
                      <div>
                        {item.beach.vibeTag && (
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                            {item.beach.vibeTag}
                          </p>
                        )}
                        <h3 className="mt-0.5 font-serif text-2xl font-bold text-white leading-snug">
                          {item.beach.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-200 font-light line-clamp-2">
                          {item.beach.tagline}
                        </p>
                      </div>

                      <div className="border-t border-white/15 pt-2.5 text-xs text-slate-200 space-y-1">
                        <p>
                          <strong className="text-white">Today:</strong>{" "}
                          <span className={`font-semibold ${statusToneClass(plainStatusLabel(item).tone)}`}>
                            {plainStatusLabel(item).text}
                          </span>{" "}
                          · {waterLine} ·{" "}
                          <span className="text-emerald-300">{seaweedLine}</span>
                        </p>
                        {partner.isSponsored && (
                          <p className="text-amber-200/90 truncate">
                            <strong className="text-amber-300">Spot:</strong>{" "}
                            {partner.partnerName}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectBeachAndScroll(item.beach.slug, "map")}
                          className="flex-1 rounded-sm bg-amber-300 py-2 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200 text-center"
                        >
                          Inspect on Map
                        </button>
                        <Link
                          href={`/beach/${item.beach.slug}`}
                          className="rounded-sm border border-cyan-300/35 bg-cyan-950/50 py-2 px-3 text-[11px] font-bold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950"
                        >
                          Guide →
                        </Link>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${item.beach.lat},${item.beach.lon}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Directions to ${item.beach.name}`}
                          className="rounded-sm border border-white/30 bg-slate-950/60 p-2 text-slate-200 transition hover:border-amber-300 hover:text-amber-300"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>
              <div className="flex justify-center pt-1">
                <Link
                  href="/beaches"
                  className="inline-flex items-center justify-center rounded-sm border border-amber-300/60 bg-amber-300/10 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-300 hover:bg-amber-300 hover:text-slate-950 transition"
                >
                  Browse All {filteredBeaches.length} Beaches Directory →
                </Link>
              </div>
            </div>
          )}

          {/* TAB C: LOCAL BEACH BUSINESS PARTNERSHIPS */}
          {activeBottomTab === "spots" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-amber-300/30 bg-[#061220] p-6 rounded-sm">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                    BimBeachTracker Local Business Network
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    Feature Your Business on Barbados Beach Pages
                  </h3>
                  <p className="text-sm text-slate-300 max-w-2xl font-light">
                    We do not publish unverified food guides. Authentic local operators who run beach bars, chair and umbrella rentals, catamaran charters, surf schools, or watersports spots can partner with BimBeachTracker to reach thousands of locals and visitors daily.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/sponsor"
                    className="rounded-sm bg-amber-300 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-amber-200 text-center"
                  >
                    Rates &amp; How to Sponsor
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSponsorModalSlug(selectedBundle.beach.slug)}
                    className="rounded-sm border border-amber-300/60 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-300 transition hover:bg-amber-300/10"
                  >
                    Apply to Get Listed
                  </button>
                  <a
                    href="https://wa.me/12468508210?text=Hi%20Ryan!%20I%20run%20a%20business%20in%20Barbados%20and%20want%20to%20get%20featured%20on%20BimBeachTracker.com."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-sm border border-emerald-400 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300 transition hover:bg-emerald-400/10 text-center"
                  >
                    WhatsApp Us
                  </a>
                </div>
              </div>

              {featuredPartners.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredPartners.map((partner) => (
                    <div
                      key={partner.beachSlug}
                      className="flex flex-col justify-between rounded-sm border border-white/15 bg-[#061220] p-6 space-y-4 transition hover:border-amber-300/60"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] uppercase tracking-wider">
                          <span className="font-semibold text-amber-300">
                            {partner.beachLabel || partner.beachSlug}
                          </span>
                          <span className="text-slate-400">{partner.category}</span>
                        </div>

                        <h3 className="font-serif text-xl font-bold text-white">
                          {partner.partnerName}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                          {partner.perkOffer}
                        </p>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-white/10">
                        {partner.priceHint && (
                          <p className="text-xs font-medium text-amber-200">
                            {partner.priceHint}
                          </p>
                        )}

                        <div className="flex items-center gap-2.5">
                          <a
                            href={partner.ctaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-amber-300 px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                          >
                            <span>{partner.ctaLabel}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleSelectBeachAndScroll(partner.beachSlug, "map")}
                            className="rounded-sm border border-white/25 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-200 hover:border-white hover:text-white transition"
                          >
                            View on Map
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  {[
                    { coast: "South Coast", sample: "Pebbles Beach, Miami Beach, Accra" },
                    { coast: "West Coast", sample: "Mullins, Sandy Lane, Folkestone" },
                    { coast: "East & North Coasts", sample: "Bathsheba, Martin's Bay, Little Bay" },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="border border-dashed border-amber-300/35 bg-[#040c16] p-5 space-y-3 rounded-sm"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                        {item.coast} · Empty Sponsor Slots
                      </span>
                      <h4 className="font-serif text-lg font-bold text-white">
                        Rent This Space (From BDS $30/wk)
                      </h4>
                      <p className="text-xs text-slate-300 font-light">
                        Sponsor slots open on beach pages including {item.sample}. Direct WhatsApp click or link to your booking desk.
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                          href="/sponsor"
                          className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                        >
                          Rates &amp; Payment Info →
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSponsorModalSlug(selectedBundle.beach.slug)}
                          className="text-xs font-semibold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
                        >
                          Quick Inquiry
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <DonateSupportCard />

          <AdUnit
            slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BEACH_BOTTOM || "4800798822"}
            variant="beach"
            label="Sponsored"
          />

          {/* COMMUNITY & SPONSOR FOOTER */}
          <footer className="rounded-sm border border-white/15 bg-[#061220]/90 backdrop-blur-md p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  100% Free Public Utility · Built for Barbados
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                  Free for Everyone. Backed by Local Sponsors.
                </h2>
                <p className="text-sm text-slate-300 font-light leading-relaxed">
                  I see a problem, I solve a problem. I don&apos;t ask permission to solve the problem, and I hope the public benefits. BimBeachTracker.com is built and maintained as a 100% free public tool for Barbados by Ryan Bedisee (Digital Dads LLC).
                </p>
                <p className="text-sm text-slate-300 font-light leading-relaxed">
                  Want to help keep live cameras and marine telemetry free for every swimmer, surfer, and family on the island? Local beach bars, chair and umbrella rentals, fish cutter spots, catamarans, and Bajan brands can sponsor a beach page or partner with the platform.
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-white/10 lg:pl-6">
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <Link
                    href="/sponsor"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-300 px-5 py-3 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                  >
                    <span>Sponsorship Rates &amp; Info (/sponsor)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSponsorModalSlug(selectedBundle.beach.slug)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-amber-300/60 bg-amber-300/10 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-amber-300 transition hover:bg-amber-300/20"
                  >
                    <span>Quick Sponsor Inquiry</span>
                  </button>
                  <a
                    href="https://www.digital-dads-llc.com/news/why-i-built-bim-beach-tracker"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:border-amber-300 hover:text-amber-300"
                  >
                    <span>Read the Why Story</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="https://www.digital-dads-llc.com/links"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/15 bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition hover:border-cyan-300 hover:text-cyan-200"
                  >
                    <span>All Links &amp; Contact (@chaosspawner)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="rounded-sm border border-emerald-400/30 bg-emerald-950/30 p-4 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 block">
                    Community Environmental Partner
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Digital Dads LLC is proud to be THE official site sponsor of{" "}
                    <a
                      href="https://www.keepbarbadosclean.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-300 hover:text-emerald-200 underline underline-offset-4"
                    >
                      KeepBarbadosClean.com
                    </a>
                    , supporting island cleanups across Barbados.
                  </p>
                </div>
              </div>
            </div>

            {/* SEO & Quick Beach Directory Index (All 46 Beaches Crawlable from Home) */}
            <div className="border-t border-white/10 pt-5 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                All {data.beaches.length} Barbados Beach Guides &amp; Live Reports
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-300">
                {data.beaches.map((item) => (
                  <Link
                    key={item.beach.slug}
                    href={`/beach/${item.beach.slug}`}
                    className="hover:text-amber-300 underline decoration-white/15 underline-offset-4 transition"
                  >
                    {item.beach.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Data Sources, Simple Terms & Privacy Bar */}
            <div className="border-t border-white/10 pt-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-400">
              <p className="font-light leading-relaxed max-w-2xl">
                <strong className="text-slate-200 font-semibold">Data Sources:</strong> Marine &amp; weather telemetry from{" "}
                <strong className="text-slate-200">Open-Meteo</strong>, tide times from{" "}
                <strong className="text-slate-200">TideTime.org</strong>, and coastal webcams from{" "}
                <strong className="text-slate-200">Barbados NCC / IWCP</strong> &amp; local partners. Optional GPS distance stays in your browser.
              </p>
              <div className="flex flex-wrap items-center gap-4 shrink-0 text-[11px] font-bold uppercase tracking-wider">
                <Link href="/terms" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
                  Simple Terms &amp; Data Sources
                </Link>
                <Link href="/privacy" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
                  Privacy &amp; Data
                </Link>
                <Link href="/sponsor" className="text-amber-300 hover:text-amber-200 underline underline-offset-4">
                  Sponsor Rates
                </Link>
              </div>
            </div>
          </footer>
        </section>
      </main>

      {/* Live Camera Modal */}
      <CamHUDModal
        bundle={camModalBundle}
        onClose={() => setCamModalSlug(null)}
      />

      {/* Local Business Listing Modal */}
      <SponsorInquiryModal
        isOpen={Boolean(sponsorModalSlug)}
        defaultBeachSlug={sponsorModalSlug || selectedBundle.beach.slug}
        onClose={() => setSponsorModalSlug(null)}
      />

      {/* Coastal Safety & Emergency Directory Modal */}
      <SafetyDirectoryModal
        isOpen={showSafetyModal}
        onClose={() => setShowSafetyModal(false)}
      />
    </div>
  );
}
