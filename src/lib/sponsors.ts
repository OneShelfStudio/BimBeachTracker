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
}

export const ISLAND_PARTNERS: IslandPartnerConfig[] = [
  {
    id: "timeout-rent-a-car",
    name: "Time Out Rent-A-Car Barbados",
    category: "Featured Car Rental Partner",
    tagline: "Airport & Hotel Delivery Across Barbados",
    description:
      "Reliable compact cars, 4x4 Jimnys, hybrid SUVs, and trucks with free Grantley Adams Airport (BGI) terminal handover, unlimited island mileage, and transparent rates.",
    highlights: [
      "Free BGI Airport Terminal Handover",
      "Unlimited Island Mileage",
      "St. Michael & Charnocks Locations",
    ],
    websiteUrl: "https://www.timeoutrentacar.com/",
    ctaLabel: "Visit Time Out Rent-A-Car",
    badge: "Island-Wide Partner",
  },
  {
    id: "ridge-car-rentals",
    name: "Ridge Car Rentals",
    category: "Featured Car Rental Partner",
    tagline: "Premium Car Rentals in Barbados",
    description:
      "Quality SUVs, sedans, and convertibles with convenient island-wide delivery so you can explore every coast from Carlisle Bay to Bathsheba in comfort.",
    highlights: [
      "Island-Wide Delivery",
      "SUVs, Sedans & Convertibles",
      "Easy Island Exploration",
    ],
    websiteUrl: "https://ridgecarrentals.com/",
    ctaLabel: "Visit Ridge Car Rentals",
    badge: "Island-Wide Partner",
  },
];

export const BEACH_PARTNERS: Record<string, BeachPartnerConfig> = {};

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
