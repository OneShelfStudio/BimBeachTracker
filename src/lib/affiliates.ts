import type { BeachDefinition } from "./beaches";

export type AffiliateNetwork = "viator" | "getyourguide" | "discovercars";

export interface AffiliateRecommendation {
  id: string;
  network: AffiliateNetwork;
  networkLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  url: string;
}

function getEnvIds() {
  return {
    viatorPid: (process.env.NEXT_PUBLIC_VIATOR_PID || "").trim(),
    gygPartnerId: (process.env.NEXT_PUBLIC_GYG_PARTNER_ID || "").trim(),
    discoverCarsId: (process.env.NEXT_PUBLIC_DISCOVERCARS_ID || "").trim(),
  };
}

export function hasConfiguredAffiliates(): boolean {
  const { viatorPid, gygPartnerId, discoverCarsId } = getEnvIds();
  return Boolean(viatorPid || gygPartnerId || discoverCarsId);
}

/**
 * Builds an outbound affiliate URL with dynamic per-beach campaign/subId tracking
 * (e.g. `beach=pebbles-beach`) and returns null if the network env var is not configured.
 */
export function buildAffiliateUrl(
  network: AffiliateNetwork,
  query: string,
  beachSlug: string
): string | null {
  const { viatorPid, gygPartnerId, discoverCarsId } = getEnvIds();
  const subId = `beach=${beachSlug}`;

  if (network === "viator") {
    if (!viatorPid) return null;
    const params = new URLSearchParams({
      text: query,
      pid: viatorPid,
      mcid: "42383",
      medium: "link",
      campaign: subId,
    });
    return `https://www.viator.com/searchResults/all?${params.toString()}`;
  }

  if (network === "getyourguide") {
    if (!gygPartnerId) return null;
    const params = new URLSearchParams({
      q: query,
      partner_id: gygPartnerId,
      cmp: subId,
    });
    return `https://www.getyourguide.com/s/?${params.toString()}`;
  }

  if (network === "discovercars") {
    if (!discoverCarsId) return null;
    const params = new URLSearchParams({
      a_aid: discoverCarsId,
      utm_campaign: subId,
    });
    return `https://www.discovercars.com/barbados?${params.toString()}`;
  }

  return null;
}

/**
 * Matches contextual travel excursions and car-rental comparison links to each beach's
 * coast, surf profile, and calm-bay vibe while gracefully hiding unconfigured networks.
 */
export function getContextualAffiliatesForBeach(
  beach: BeachDefinition
): AffiliateRecommendation[] {
  const bestForText = (beach.bestFor || []).join(" ").toLowerCase();
  const isTurtleOrSnorkelBay =
    /turtle|snorkel|shipwreck|calm|catamaran/.test(bestForText) ||
    beach.slug === "pebbles-beach" ||
    beach.slug === "brownes-beach" ||
    beach.slug === "paynes-bay" ||
    beach.slug === "folkestone-park";

  const isEastOrNorthCoast =
    beach.coast === "East/Southeast" || beach.coast === "North";

  const candidates: Array<{
    id: string;
    network: AffiliateNetwork;
    networkLabel: string;
    query: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
  }> = [];

  if (beach.surfSpot) {
    candidates.push({
      id: "surf-lessons",
      network: "viator",
      networkLabel: "Viator",
      query: "Barbados surf lessons",
      title: `Surf Lessons & Board Rentals Near ${beach.name}`,
      subtitle: "Book beginner or intermediate coastal surf coaching with local instructors.",
      ctaLabel: "Check Surf Lessons",
    });
    candidates.push({
      id: "coastal-tour-gyg",
      network: "getyourguide",
      networkLabel: "GetYourGuide",
      query: "Barbados East Coast tour",
      title: "Barbados Coastal & Atlantic Sightseeing Tours",
      subtitle: "Guided island routes covering Bathsheba, cliffs, and scenic overlooks.",
      ctaLabel: "Browse Island Tours",
    });
  } else if (isEastOrNorthCoast) {
    candidates.push({
      id: "island-coast-viator",
      network: "viator",
      networkLabel: "Viator",
      query: "Barbados East Coast island tour",
      title: `Guided Coastal & Island Tours Around ${beach.parish}`,
      subtitle: "Explore rugged Atlantic viewpoints, caves, and historic plantation stops.",
      ctaLabel: "View Coastal Tours",
    });
    candidates.push({
      id: "island-coast-gyg",
      network: "getyourguide",
      networkLabel: "GetYourGuide",
      query: "Barbados island tour",
      title: "Full-Day Barbados Sightseeing & Beach Stops",
      subtitle: "Small-group island tours with local Bajan guides and hotel pickup.",
      ctaLabel: "See Tour Options",
    });
  } else if (isTurtleOrSnorkelBay || beach.coast === "West" || beach.coast === "South") {
    candidates.push({
      id: "catamaran-turtle-viator",
      network: "viator",
      networkLabel: "Viator",
      query: "Barbados catamaran turtle snorkel cruise",
      title: "Catamaran & Sea Turtle Snorkel Cruises",
      subtitle: `Sail calm ${beach.coast} Coast waters with turtle stops, lunch, and open bar.`,
      ctaLabel: "Compare Cruises",
    });
    candidates.push({
      id: "snorkel-gyg",
      network: "getyourguide",
      networkLabel: "GetYourGuide",
      query: "Barbados Carlisle Bay snorkel",
      title: "Carlisle Bay Shipwreck & Reef Snorkel Trips",
      subtitle: "Guided clear-water snorkeling over wrecks and calm coastal reefs.",
      ctaLabel: "View Snorkel Trips",
    });
  }

  candidates.push({
    id: "car-rental-compare",
    network: "discovercars",
    networkLabel: "DiscoverCars",
    query: "Barbados",
    title: "Need wheels to beach-hop? Compare Barbados car rentals",
    subtitle: "Check airport and island-wide rental availability alongside our featured local fleets.",
    ctaLabel: "Compare Rentals",
  });

  return candidates
    .map((c) => {
      const url = buildAffiliateUrl(c.network, c.query, beach.slug);
      if (!url) return null;
      return {
        id: c.id,
        network: c.network,
        networkLabel: c.networkLabel,
        title: c.title,
        subtitle: c.subtitle,
        ctaLabel: c.ctaLabel,
        url,
      };
    })
    .filter((item): item is AffiliateRecommendation => item !== null);
}
