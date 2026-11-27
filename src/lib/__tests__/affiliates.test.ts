import { afterEach, describe, expect, it } from "vitest";
import { BARBADOS_BEACHES } from "../beaches";
import {
  buildAffiliateUrl,
  getContextualAffiliatesForBeach,
  hasConfiguredAffiliates,
} from "../affiliates";

describe("affiliates config & URL builder", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns null and empty recommendations when no affiliate env vars are set", () => {
    delete process.env.NEXT_PUBLIC_VIATOR_PID;
    delete process.env.NEXT_PUBLIC_GYG_PARTNER_ID;
    delete process.env.NEXT_PUBLIC_DISCOVERCARS_ID;

    expect(hasConfiguredAffiliates()).toBe(false);
    expect(buildAffiliateUrl("viator", "Barbados snorkel", "pebbles-beach")).toBeNull();

    const pebbles = BARBADOS_BEACHES.find((b) => b.slug === "pebbles-beach")!;
    expect(getContextualAffiliatesForBeach(pebbles)).toEqual([]);
  });

  it("attaches per-beach subId tracking and matches beach vibe when configured", () => {
    process.env.NEXT_PUBLIC_VIATOR_PID = "P00123456";
    process.env.NEXT_PUBLIC_GYG_PARTNER_ID = "GYG999";
    process.env.NEXT_PUBLIC_DISCOVERCARS_ID = "DC777";

    expect(hasConfiguredAffiliates()).toBe(true);

    const pebbles = BARBADOS_BEACHES.find((b) => b.slug === "pebbles-beach")!;
    const bathsheba = BARBADOS_BEACHES.find((b) => b.slug === "bathsheba")!;

    const pebblesRecs = getContextualAffiliatesForBeach(pebbles);
    expect(pebblesRecs).toHaveLength(3);
    expect(pebblesRecs[0].id).toBe("catamaran-turtle-viator");
    expect(pebblesRecs[0].url).toContain("pid=P00123456");
    expect(pebblesRecs[0].url).toContain("campaign=beach%3Dpebbles-beach");
    expect(pebblesRecs[2].id).toBe("car-rental-compare");
    expect(pebblesRecs[2].url).toContain("a_aid=DC777");
    expect(pebblesRecs[2].url).toContain("utm_campaign=beach%3Dpebbles-beach");

    const bathshebaRecs = getContextualAffiliatesForBeach(bathsheba);
    expect(bathshebaRecs).toHaveLength(3);
    expect(bathshebaRecs[0].id).toBe("surf-lessons");
    expect(bathshebaRecs[1].url).toContain("partner_id=GYG999");
    expect(bathshebaRecs[1].url).toContain("cmp=beach%3Dbathsheba");
  });
});
