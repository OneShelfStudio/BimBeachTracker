import { NextRequest, NextResponse } from "next/server";
import { getIslandConditionsPayload } from "@/lib/openMeteo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

let lastFreshFetchMs = 0;
const FRESH_COOLDOWN_MS = 20_000;
const ALLOWED_ORIGIN_RE = /bimbeachtracker\.com|localhost|127\.0\.0\.1|\.vercel\.app/i;

export async function GET(request: NextRequest) {
  try {
    const apiSecret = (process.env.BIM_API_SECRET_KEY || "").trim();
    const providedKey = (request.headers.get("x-api-key") || "").trim();
    const hasValidApiKey = Boolean(apiSecret && providedKey === apiSecret);

    const origin = request.headers.get("origin");
    if (origin && !ALLOWED_ORIGIN_RE.test(origin) && !hasValidApiKey) {
      return NextResponse.json(
        {
          error:
            "Unauthorized external origin. Contact Digital Dads LLC for commercial API licensing.",
        },
        { status: 403 }
      );
    }

    const wantsFresh = request.nextUrl.searchParams.get("fresh") === "1";
    const now = Date.now();
    const allowFresh =
      wantsFresh && (hasValidApiKey || now - lastFreshFetchMs >= FRESH_COOLDOWN_MS);
    if (allowFresh) {
      lastFreshFetchMs = now;
    }

    const payload = await getIslandConditionsPayload({ forceFresh: allowFresh });

    // Strip internal coastal physics calibration constants from unauthenticated responses
    const responsePayload = hasValidApiKey
      ? payload
      : {
          ...payload,
          beaches: payload.beaches.map((item) => {
            const {
              coastalAzimuthDeg: _az,
              reefProtectionFactor: _reef,
              sargassumBaselineFactor: _sarg,
              ...publicBeach
            } = item.beach;
            const {
              swellExposureFactor: _sw,
              windExposureFactor: _wi,
              ...publicItem
            } = item;
            return {
              ...publicItem,
              beach: publicBeach,
            };
          }),
        };

    return NextResponse.json(responsePayload, {
      headers: {
        "Cache-Control": allowFresh
          ? "no-store, max-age=0"
          : "public, s-maxage=60, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to compute Barbados coastal telemetry",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
