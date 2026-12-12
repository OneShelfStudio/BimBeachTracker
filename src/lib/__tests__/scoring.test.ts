import { describe, expect, it } from "vitest";
import { BARBADOS_BEACHES, getBeachBySlug } from "../beaches";
import { BARBADOS_GUIDES } from "../guides";
import { ACTIVE_ISLAND } from "../islandConfig";
import { formatShortCalendarDate } from "../openMeteo";
import { estimateUserDistanceAndDrive, findBestPivotBeach } from "../pivot";
import {
  BEACH_PARTNERS,
  canonicalizePartnerClickId,
  getGeoContextForPartner,
  getPartnerForBeach,
  ISLAND_PARTNERS,
} from "../sponsors";
import {
  computeVectorExposure,
  describeWmoWeatherCode,
  RawMarineTelemetry,
  scoreBeachConditions,
} from "../scoring";

describe("BimBeachCheck Marine & Pivot Telemetry Engine", () => {
  const typicalTradeDay: RawMarineTelemetry = {
    waveHeightM: 1.6,
    swellHeightM: 1.5,
    swellDirectionDeg: 115, // ESE trade swell
    swellPeriodSec: 9,
    windSpeedKmh: 26,
    windDirectionDeg: 110, // ESE trade wind
    waterTempC: 28.2,
    timestampIso: "2026-10-16T15:00:00.000Z",
  };

  it("computes high exposure for East/Southeast coast and low leeward exposure for West coast", () => {
    const crane = getBeachBySlug("crane-beach")!;
    const pebbles = getBeachBySlug("pebbles-beach")!;

    const craneExp = computeVectorExposure(crane.coastalAzimuthDeg, 115);
    const pebblesExp = computeVectorExposure(pebbles.coastalAzimuthDeg, 115);

    expect(craneExp).toBeGreaterThan(0.9);
    expect(pebblesExp).toBeLessThan(0.15);
  });

  it("scores Pebbles Beach as Prime Swim (green) on a brisk ESE trade wind day", () => {
    const pebbles = getBeachBySlug("pebbles-beach")!;
    const telemetry = scoreBeachConditions(pebbles, typicalTradeDay);

    expect(telemetry.statusColor).toBe("green");
    expect(telemetry.swimScore).toBeGreaterThanOrEqual(80);
    expect(telemetry.inshoreChop).toBe("Glassy");
  });

  it("overrides heuristic sargassum model when a fresh (<3h) Gemini 2.5 Flash grade is present", () => {
    const miami = getBeachBySlug("miami-beach")!;
    const nowMs = Date.parse("2026-10-16T15:30:00.000Z");

    const withHeavyAiGrade = scoreBeachConditions(
      miami,
      typicalTradeDay,
      {
        beachSlug: "miami-beach",
        sargassumScore: 88,
        waterClarity: "Brown Tide",
        tractorPresent: true,
        summary: "Heavy sargassum mat along the southern shoreline; NCC tractor actively clearing.",
        gradedAtIso: "2026-10-16T15:00:00.000Z",
      },
      nowMs
    );

    expect(withHeavyAiGrade.effectiveSargassumScore).toBeGreaterThan(70);
    expect(withHeavyAiGrade.waterClarity).toBe("Brown Tide");
    expect(withHeavyAiGrade.statusColor).toBe("red");
  });

  it("calculates a nearby green Safe Pivot beach when Miami Beach is red/amber", () => {
    const nowMs = Date.parse("2026-10-16T15:30:00.000Z");
    const allTelemetries = BARBADOS_BEACHES.map((beach) =>
      scoreBeachConditions(
        beach,
        typicalTradeDay,
        beach.slug === "miami-beach"
          ? {
              beachSlug: "miami-beach",
              sargassumScore: 85,
              waterClarity: "Brown Tide",
              tractorPresent: true,
              summary: "Heavy sargassum influx on south side.",
              gradedAtIso: "2026-10-16T15:00:00.000Z",
            }
          : undefined,
        nowMs
      )
    );

    const miamiTelemetry = allTelemetries.find((t) => t.beach.slug === "miami-beach")!;
    const pivot = findBestPivotBeach(miamiTelemetry, allTelemetries);

    expect(pivot).not.toBeNull();
    expect(pivot!.target.statusColor).toBe("green");
    expect(pivot!.estimatedDriveMinutes).toBeGreaterThanOrEqual(4);
    expect(pivot!.estimatedDriveMinutes).toBeLessThanOrEqual(25);
    expect(pivot!.reasonHeadline).toContain("Pivot to");
  });

  it("maps WMO weather codes into human-readable sky labels and tones", () => {
    expect(describeWmoWeatherCode(0)).toEqual({
      label: "Clear Sunny Sky",
      shortLabel: "Sunny",
      tone: "good",
    });
    expect(describeWmoWeatherCode(2)).toEqual({
      label: "Partly Cloudy",
      shortLabel: "Partly Cloudy",
      tone: "good",
    });
    expect(describeWmoWeatherCode(80)).toEqual({
      label: "Passing Tropical Showers",
      shortLabel: "Showers",
      tone: "ok",
    });
    expect(describeWmoWeatherCode(95)).toEqual({
      label: "Thunderstorm Advisory",
      shortLabel: "T-Storm",
      tone: "bad",
    });
    expect(describeWmoWeatherCode(undefined).shortLabel).toBe("Fair");
  });

  it("exposes Barbados multi-island config, calendar date formatter, drive distance, and geo-sponsor helpers", () => {
    expect(ACTIVE_ISLAND.id).toBe("barbados");
    expect(ACTIVE_ISLAND.coastOrder).toHaveLength(4);
    expect(formatShortCalendarDate("2026-12-04")).toBe("Dec 4");

    const est = estimateUserDistanceAndDrive(13.075, -59.495, 13.0768, -59.6128);
    expect(est.straightKm).toBeGreaterThan(0);
    expect(est.roadKm).toBeGreaterThan(est.straightKm);
    expect(est.driveMinutes).toBeGreaterThanOrEqual(2);
    expect(est.shortBadge).toContain("km");
    expect(est.shortBadge).toContain("min");

    const timeoutPartner = ISLAND_PARTNERS.find((p) => p.id === "timeout-rent-a-car")!;
    const nearAirport = getGeoContextForPartner(timeoutPartner, {
      userCoords: { lat: 13.075, lon: -59.495 },
    });
    expect(nearAirport?.driveMinutes).toBeDefined();
    expect(nearAirport?.label).toContain("min from you");

    const delivery = getGeoContextForPartner(timeoutPartner, {
      beachName: "Dover Beach",
      coast: "South",
    });
    expect(delivery?.label).toBe("Delivers near Dover Beach");
  });

  it("includes G Fish Watersports on Pebbles Beach & Island Partners and local verified beach photos", () => {
    expect(BEACH_PARTNERS["pebbles-beach"]?.isSponsored).toBe(true);
    expect(getPartnerForBeach("pebbles-beach", "Pebbles Beach").ctaUrl).toContain(
      "gfishbarbados.com"
    );
    expect(ISLAND_PARTNERS.some((p) => p.id === "gfish-barbados")).toBe(true);
    expect(canonicalizePartnerClickId("pebbles-beach")).toBe("gfish-barbados");
    expect(canonicalizePartnerClickId("timeout-rent-a-car")).toBe("timeout-rent-a-car");

    for (const b of BARBADOS_BEACHES) {
      expect(b.coverPhoto).toBe(`/images/beaches/${b.slug}.jpg`);
      expect(b.photoAttribution).toBeTruthy();
    }

    expect(BARBADOS_GUIDES).toHaveLength(4);
    expect(BARBADOS_GUIDES.map((g) => g.slug)).toContain("snorkeling-turtles-barbados");
  });
});
