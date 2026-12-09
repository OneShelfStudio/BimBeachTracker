import type { CoastSector } from "./beaches";
import { estimateUserDistanceAndDrive } from "./pivot";

export interface BeachPartnerConfig {
  beachSlug: string;
  beachLabel?: string;
  partnerName: string;
  category:
    | "Beach Club & Dining"
    | "Local Fish Cutter Legend"
    | "Catamaran & Snorkel"
    | "Surf & Kite School"
    | "Chair & Umbrella Rental"
    | "East Coast Dining"
    | "Available Slot";
  headline: string;
  perkOffer: string;
  priceHint?: string;
  ctaLabel: string;
  ctaUrl: string;
  isSponsored: boolean;
  monthlyRateUsd: number;
  logoUrl?: string;
  logoTone?: "light" | "dark";
}

export interface IslandPartnerConfig {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  highlights: string[];
  websiteUrl: string;
  ctaLabel: string;
  badge: string;
  logoUrl: string;
  logoTone: "light" | "dark";
  hubCoords?: { lat: number; lon: number; label: string }[];
  priorityCoasts?: CoastSector[];
  deliveryScope?: "island-wide" | "coast";
}

export const ISLAND_PARTNERS: IslandPartnerConfig[] = [
  {
    id: "timeout-rent-a-car",
    name: "Time Out Rent-A-Car Barbados",
    category: "Featured Car Rental Partner",
    tagline: "Airport & Hotel Delivery Across Barbados",
    description:
      "Reliable compact cars, 4x4 Jimnys, hybrid SUVs, and trucks with free Grantley Adams Airport (BGI) terminal handover, hotel delivery, and transparent rates.",
    highlights: [
      "Free BGI Airport Terminal Handover",
      "Airport & Hotel Delivery",
      "St. Michael & Charnocks Locations",
    ],
    websiteUrl: "https://www.timeoutrentacar.com/",
    ctaLabel: "Visit Time Out Rent-A-Car",
    badge: "Island-Wide Partner",
    logoUrl: "/images/partners/timeout-rent-a-car.png",
    logoTone: "light",
    hubCoords: [
      { lat: 13.0746, lon: -59.4925, label: "BGI Airport" },
      { lat: 13.106, lon: -59.613, label: "St. Michael" },
    ],
    deliveryScope: "island-wide",
  },
  {
    id: "ridge-car-rentals",
    name: "Ridge Car Rentals",
    category: "Featured Car Rental Partner",
    tagline: "Long-Term Rentals & Growing Island Fleet",
    description:
      "A growing Barbados car rental fleet specializing in reliable long-term rentals alongside quality SUVs, sedans, and convertibles with convenient island-wide delivery.",
    highlights: [
      "Specializing in Long-Term Rentals",
      "Growing Fleet of Vehicles",
      "Island-Wide Delivery",
    ],
    websiteUrl: "https://ridgecarrentals.com/",
    ctaLabel: "Visit Ridge Car Rentals",
    badge: "Island-Wide Partner",
    logoUrl: "/images/partners/ridge-car-rentals.png",
    logoTone: "light",
    hubCoords: [{ lat: 13.095, lon: -59.545, label: "Christ Church Hub" }],
    deliveryScope: "island-wide",
  },
  {
    id: "gingara-barbados",
    name: "Gingara Barbados",
    category: "Featured Retreat & Cultural Experience",
    tagline: "Boutique Destination Dance & Cultural Retreat",
    description:
      "Boutique Urban Fusion dance and authentic Barbados cultural retreat. Upcoming retreat runs Feb 25 to Mar 1, 2027 (capped at 20 guests), with future retreats currently being booked.",
    highlights: [
      "Upcoming Retreat: Feb 25 to Mar 1, 2027",
      "Future Retreats Now Booking",
      "Private Catamaran & Beach Days",
    ],
    websiteUrl: "https://www.gingarakiz.com/",
    ctaLabel: "Visit Gingara Barbados",
    badge: "Island-Wide Partner",
    logoUrl: "/images/partners/gingara-barbados.webp",
    logoTone: "dark",
    hubCoords: [{ lat: 13.073, lon: -59.591, label: "South Coast Hub" }],
    priorityCoasts: ["South", "West"],
  },
  {
    id: "gfish-barbados",
    name: "G Fish Watersports Barbados",
    category: "PADI Dive Center & Snorkel Tours",
    tagline: "Pebbles Beach Dive & Turtle Snorkel Tours",
    description:
      "Small-group PADI scuba diving and turtle & shipwreck snorkel tours departing right from Pebbles Beach in Carlisle Bay aboard Blessed, including 7:00 AM Early Bird racehorse & snorkel trips.",
    highlights: [
      "Located on Pebbles Beach",
      "Turtle & Shipwreck Snorkel",
      "PADI Scuba Diving",
    ],
    websiteUrl: "https://www.gfishbarbados.com/",
    ctaLabel: "Visit GFishBarbados.com",
    badge: "Pebbles Beach & Island Partner",
    logoUrl: "/images/partners/gfish-barbados.png",
    logoTone: "light",
    hubCoords: [{ lat: 13.0793, lon: -59.6105, label: "Pebbles Beach" }],
    priorityCoasts: ["South", "West"],
  },
  {
    id: "keep-barbados-clean",
    name: "Keep Barbados Clean",
    category: "Community Environmental Partner",
    tagline: "Island-Wide Beach & Community Cleanups",
    description:
      "BimBeachTracker & Digital Dads LLC are proud official sponsors of www.keepbarbadosclean.com, supporting island-wide beach cleanups and community action across Barbados.",
    highlights: [
      "Official Site Sponsor",
      "Island-Wide Beach Cleanups",
      "Community Action",
    ],
    websiteUrl: "https://www.keepbarbadosclean.com/",
    ctaLabel: "Visit KeepBarbadosClean.com",
    badge: "Official Sponsor",
    logoUrl: "/images/partners/keep-barbados-clean.png",
    logoTone: "light",
    deliveryScope: "island-wide",
  },
];

export const BEACH_PARTNERS: Record<string, BeachPartnerConfig> = {
  "pebbles-beach": {
    beachSlug: "pebbles-beach",
    beachLabel: "Pebbles Beach",
    partnerName: "G Fish Watersports Barbados",
    category: "Catamaran & Snorkel",
    headline: "G Fish Watersports: Pebbles Beach Dive & Turtle Snorkel",
    perkOffer:
      "Right on the sand at Pebbles Beach! Join G for small-group PADI scuba diving, Carlisle Bay shipwreck & turtle snorkeling, and 7:00 AM Early Bird horse-swim tours aboard Blessed.",
    priceHint: "Direct Beachfront Departure · gfishbarbados.com",
    ctaLabel: "Book at GFishBarbados.com",
    ctaUrl: "https://www.gfishbarbados.com/",
    isSponsored: true,
    monthlyRateUsd: 50,
    logoUrl: "/images/partners/gfish-barbados.png",
    logoTone: "light",
  },
};

export function getPartnerForBeach(
  beachSlug: string,
  beachName: string
): BeachPartnerConfig {
  return (
    BEACH_PARTNERS[beachSlug] || {
      beachSlug,
      beachLabel: beachName,
      partnerName: `Sponsor Slot Available · ${beachName}`,
      category: "Available Slot",
      headline: `Empty Sponsor Slot: Rent This Space on ${beachName}`,
      perkOffer: `Own a beach bar, chair rental, watersports tour, or local business near ${beachName}? Rent this exclusive sponsor slot to reach locals and visitors checking live conditions here.`,
      priceHint: "From BDS $30/week or BDS $100/month",
      ctaLabel: "Rent This Space",
      ctaUrl: "/sponsor",
      isSponsored: false,
      monthlyRateUsd: 50,
    }
  );
}

export function getFeaturedPartnersList(): BeachPartnerConfig[] {
  return Object.values(BEACH_PARTNERS);
}

/**
 * Maps beach-specific sponsor slugs to their unified partner ID for click attribution.
 */
export const PARTNER_CLICK_ALIASES: Record<string, string> = {
  "pebbles-beach": "gfish-barbados",
};

export function canonicalizePartnerClickId(partnerId: string): string {
  return PARTNER_CLICK_ALIASES[partnerId] || partnerId;
}

/**
 * Returns the first-party outbound redirect URL for any featured partner so every
 * click is counted in `/api/partner-clicks` and UTM-tagged for the partner.
 */
export function buildPartnerOutUrl(partnerId: string, source: string): string {
  return `/api/out?partner=${encodeURIComponent(partnerId)}&src=${encodeURIComponent(source)}`;
}

/**
 * Resolves a partner ID (from ISLAND_PARTNERS or BEACH_PARTNERS) to its destination URL
 * with UTM attribution parameters attached.
 */
export function resolvePartnerDestination(
  partnerId: string,
  source: string
): string | null {
  const islandMatch = ISLAND_PARTNERS.find((p) => p.id === partnerId);
  const beachMatch = BEACH_PARTNERS[partnerId];
  const baseUrl = islandMatch?.websiteUrl || beachMatch?.ctaUrl;
  if (!baseUrl) return null;

  try {
    const parsed = new URL(baseUrl);
    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", "bimbeachtracker");
    }
    if (!parsed.searchParams.has("utm_medium")) {
      parsed.searchParams.set("utm_medium", "partner_spotlight");
    }
    if (!parsed.searchParams.has("utm_campaign")) {
      parsed.searchParams.set("utm_campaign", source || "site");
    }
    return parsed.toString();
  } catch {
    return baseUrl;
  }
}

export function getGeoContextForPartner(
  partner: IslandPartnerConfig,
  opts?: {
    userCoords?: { lat: number; lon: number } | null;
    beachName?: string;
    coast?: CoastSector;
  }
): { label: string; driveMinutes?: number } | null {
  if (opts?.userCoords && partner.hubCoords && partner.hubCoords.length > 0) {
    let bestMins = Infinity;
    let bestLabel = partner.hubCoords[0].label;
    for (const hub of partner.hubCoords) {
      const est = estimateUserDistanceAndDrive(
        opts.userCoords.lat,
        opts.userCoords.lon,
        hub.lat,
        hub.lon
      );
      if (est.driveMinutes < bestMins) {
        bestMins = est.driveMinutes;
        bestLabel = hub.label;
      }
    }
    if (bestMins <= 25) {
      return {
        label: `~${bestMins} min from you (${bestLabel})`,
        driveMinutes: bestMins,
      };
    }
  }

  if (partner.deliveryScope === "island-wide" && opts?.beachName) {
    return {
      label: `Delivers near ${opts.beachName}`,
    };
  }

  if (opts?.coast && partner.priorityCoasts?.includes(opts.coast)) {
    return {
      label: `Featured on ${opts.coast} Coast`,
    };
  }

  return null;
}
