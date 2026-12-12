import type { BeachTelemetryBundle } from "./openMeteo";

export interface BarbadosGuideConfig {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  intro: string;
  filterKey: "calm" | "sargassum-clear" | "turtles" | "surf";
  faqs: { q: string; a: string }[];
  featuredPartnerId?: string;
}

export const BARBADOS_GUIDES: BarbadosGuideConfig[] = [
  {
    slug: "calm-beaches-barbados",
    title: "Calmest Beaches in Barbados Today",
    metaTitle: "Calmest Beaches in Barbados Today | Live Swimming & Family Guide",
    metaDescription:
      "Live ranking of the calmest swimming beaches in Barbados right now, updated every 5 minutes from offshore swell, trade wind shelter, and reef protection.",
    kicker: "Live Swimming & Family Guide",
    intro:
      "When Atlantic trade winds pick up on the East and South coasts, sheltered bays along the West Coast and Carlisle Bay stay flat and easy for swimming. Below are the calmest bays in Barbados right now based on live swell direction and reef shelter.",
    filterKey: "calm",
    faqs: [
      {
        q: "Which coast in Barbados has the calmest water for swimming?",
        a: "The West Coast (Platinum Coast) and the sheltered south-west curve of Carlisle Bay stay calmest on most days because the island blocks incoming Atlantic trade winds and swells.",
      },
      {
        q: "Where is best for toddlers and weak swimmers in Barbados?",
        a: "Pebbles Beach, Brownes Beach in Carlisle Bay, Paynes Bay, Mullins Beach, and Folkestone Marine Park usually offer the gentlest nearshore water and sandy entries.",
      },
      {
        q: "How often are these calm beach rankings updated?",
        a: "Nearshore wave height, wind chop, and swim scores update every 5 minutes using live marine and coastal weather telemetry.",
      },
    ],
  },
  {
    slug: "barbados-sargassum-report",
    title: "Barbados Sargassum Seaweed Report Today",
    metaTitle: "Barbados Sargassum Seaweed Map & Clear Beach Report Today",
    metaDescription:
      "Check which Barbados beaches are clear of sargassum seaweed today and where onshore trade winds are pushing wrack ashore.",
    kicker: "Live Seaweed & Shoreline Check",
    intro:
      "Sargassum drifts in from the open Atlantic, so beaches facing east and southeast catch more seaweed than sheltered bays facing west. Here is the live coast-by-coast seaweed picture and the cleanest beaches to visit today.",
    filterKey: "sargassum-clear",
    faqs: [
      {
        q: "Which Barbados beaches have no seaweed today?",
        a: "West Coast bays such as Paynes Bay, Mullins, Gibbs, and Carlisle Bay stay clear of heavy sargassum on most days because offshore currents carry floating mats past the leeward side.",
      },
      {
        q: "Why do East and Southeast beaches get more sargassum?",
        a: "Persistent east-southeast trade winds and Atlantic swells push floating sargassum directly toward beaches like Bathsheba, Cattlewash, Bottom Bay, and Crane.",
      },
      {
        q: "How can I double-check before driving to a beach?",
        a: "Open any beach page with a live webcam feed or check recent beachgoer reports alongside the live sargassum score.",
      },
    ],
  },
  {
    slug: "snorkeling-turtles-barbados",
    title: "Where to Swim With Turtles & Snorkel in Barbados",
    metaTitle: "Best Beaches for Sea Turtles & Snorkeling in Barbados Today",
    metaDescription:
      "Find the clearest, calmest snorkeling spots and sea turtle bays in Barbados today, with live visibility conditions and Pebbles Beach boat departures.",
    kicker: "Turtles, Reefs & Shipwrecks",
    intro:
      "Barbados is home to hawksbill and green sea turtles along sheltered reefs and shipwrecks. Calm water and low swell make for much better underwater visibility, especially around Carlisle Bay, Paynes Bay, and Folkestone.",
    filterKey: "turtles",
    featuredPartnerId: "gfish-barbados",
    faqs: [
      {
        q: "Where can you swim with sea turtles in Barbados from the beach?",
        a: "Paynes Bay on the West Coast and Carlisle Bay (Pebbles Beach and Brownes Beach) are the most reliable spots where turtles swim close to shore over sandy grass beds and wrecks.",
      },
      {
        q: "What time of day is best for snorkeling in Carlisle Bay?",
        a: "Early morning between 7:00 AM and 10:00 AM typically brings lighter winds, calmer surface water, fewer boats, and clear visibility over the shipwrecks.",
      },
      {
        q: "Can I book a small-group snorkel or dive trip right from Pebbles Beach?",
        a: "Yes. Local operators like G Fish Watersports run small-group turtle and shipwreck snorkel trips directly off the sand at Pebbles Beach.",
      },
    ],
  },
  {
    slug: "barbados-surf-report",
    title: "Barbados Surf Report & Swell Outlook Today",
    metaTitle: "Barbados Surf Report Today | Bathsheba, Freights Bay & South Point",
    metaDescription:
      "Live Barbados surf report with offshore swell height, period, trade wind direction, and nearshore wave heights for Soup Bowl, Freights Bay, and Surfers Point.",
    kicker: "Live Swell & Surf Breaks",
    intro:
      "Barbados picks up consistent Atlantic groundswell on the East Coast at Soup Bowl alongside clean peeling waves along the South Coast at Freights Bay, Brandons, and Surfers Point. Compare live swell height, period, and wind angles across the island's main breaks below.",
    filterKey: "surf",
    faqs: [
      {
        q: "Where is the best surf spot for beginners in Barbados?",
        a: "Freights Bay and Surfers Point on the South Coast offer gentler, rolling point-break waves when swells are moderate, while Drill Hall works well on clean south-west swells.",
      },
      {
        q: "How big is Soup Bowl in Bathsheba today?",
        a: "Check the live wave height and swell period listed for Bathsheba (Soup Bowl) below, along with the live coastal webcam feed when streaming.",
      },
      {
        q: "What wind direction makes Barbados surf cleanest?",
        a: "Light east or northeast winds keep South Coast breaks clean, while lighter winds with long-period northeast or east swells give Bathsheba its cleanest faces.",
      },
    ],
  },
];

export function getGuideBySlug(slug: string): BarbadosGuideConfig | undefined {
  return BARBADOS_GUIDES.find((g) => g.slug === slug);
}

export function selectBeachesForGuide(
  guide: BarbadosGuideConfig,
  beaches: BeachTelemetryBundle[]
): BeachTelemetryBundle[] {
  switch (guide.filterKey) {
    case "calm":
      return [...beaches]
        .filter((b) => b.statusColor !== "red")
        .sort((a, b) => b.swimScore - a.swimScore)
        .slice(0, 12);
    case "sargassum-clear":
      return [...beaches]
        .sort((a, b) => a.effectiveSargassumScore - b.effectiveSargassumScore || b.swimScore - a.swimScore)
        .slice(0, 12);
    case "turtles":
      return [...beaches]
        .filter(
          (b) =>
            (b.beach.bestFor || []).some((t) => /turtle|snorkel|wreck/i.test(t)) ||
            /turtle|snorkel|wreck|reef/i.test(b.beach.description)
        )
        .sort((a, b) => b.swimScore - a.swimScore)
        .slice(0, 12);
    case "surf":
      return [...beaches]
        .filter((b) => b.beach.surfSpot)
        .sort((a, b) => b.inshoreWaveM - a.inshoreWaveM)
        .slice(0, 12);
  }
}
