import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getBeachBySlug } from "@/lib/beaches";
import { ACTIVE_ISLAND } from "@/lib/islandConfig";
import { getIslandConditionsPayload, type IslandConditionsPayload } from "@/lib/openMeteo";
import { plainStatusLabel } from "@/lib/scoring";

export const runtime = "nodejs";

async function getSafePayload(): Promise<IslandConditionsPayload | null> {
  try {
    const timeout = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 3500)
    );
    return await Promise.race([getIslandConditionsPayload(), timeout]);
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "home";
  const slug = searchParams.get("slug") || "";

  const payload = await getSafePayload();

  if (type === "beach" && slug) {
    const beach = getBeachBySlug(slug);
    const telemetry = payload?.beaches.find((b) => b.beach.slug === slug);
    const beachName = beach?.name || "Barbados Beach";
    const coastLabel = `${beach?.parish || "Barbados"} · ${beach?.coast || "Island"} Coast`;
    const statusInfo = telemetry
      ? plainStatusLabel(telemetry)
      : { text: "Live Coastal Telemetry", tone: "good" as const };

    const statusBg =
      statusInfo.tone === "good"
        ? "rgba(16, 185, 129, 0.18)"
        : statusInfo.tone === "ok"
        ? "rgba(251, 191, 36, 0.18)"
        : "rgba(244, 63, 94, 0.18)";
    const statusColor =
      statusInfo.tone === "good"
        ? "#6ee7b7"
        : statusInfo.tone === "ok"
        ? "#fcd34d"
        : "#fda4af";

    const waveStr = telemetry ? `${telemetry.inshoreWaveM.toFixed(2)}m` : "Live";
    const tempStr = telemetry?.marine.airTempC
      ? `${Math.round(telemetry.marine.airTempC)}C / ${(telemetry.marine.waterTempC ?? 28.4).toFixed(1)}C`
      : "29C / 28.4C";
    const skyStr = telemetry?.marine.weatherLabel || "Tropical Breeze";
    const scoreStr = telemetry ? `${telemetry.swimScore}/100` : "Real-Time";

    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 64px",
            background: "linear-gradient(135deg, #030d18 0%, #071c33 60%, #0a2644 100%)",
            color: "#f8fafc",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#fcd34d",
              }}
            >
              {`${ACTIVE_ISLAND.brandName.toUpperCase()} · ${ACTIVE_ISLAND.name.toUpperCase()}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 600,
                color: "#67e8f9",
              }}
            >
              {coastLabel}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "62px",
                fontWeight: 800,
                lineHeight: 1.08,
                color: "#ffffff",
              }}
            >
              {beachName}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "10px 22px",
                  borderRadius: "6px",
                  background: statusBg,
                  color: statusColor,
                  fontSize: "26px",
                  fontWeight: 700,
                }}
              >
                {statusInfo.text}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "24px",
                  color: "#cbd5e1",
                }}
              >
                {`${payload?.tideSchedule.nextTideSummary || "Live Tides & Webcams"}`}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "20px",
              borderTop: "1px solid rgba(255,255,255,0.18)",
              paddingTop: "28px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
                NEARSHORE WAVES
              </div>
              <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#ffffff" }}>
                {waveStr}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
                AIR / WATER TEMP
              </div>
              <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#ffffff" }}>
                {tempStr}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
                LIVE SKY
              </div>
              <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#fcd34d" }}>
                {skyStr}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
                SWIM SCORE
              </div>
              <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#67e8f9" }}>
                {scoreStr}
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  if (type === "weather") {
    const sample = payload?.beaches[0];
    const dateLine = payload?.currentDateFullLabel || "Live Coastal Weather";
    const airTemp = sample?.marine.airTempC
      ? `${Math.round(sample.marine.airTempC)}C`
      : "29C";
    const skyLabel = sample?.marine.weatherLabel || "Tropical Breeze";
    const windLabel = payload?.islandSummary.dominantWindLabel || "Steady Trade Winds";

    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 64px",
            background: "linear-gradient(135deg, #030d18 0%, #071c33 60%, #0a2644 100%)",
            color: "#f8fafc",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#fcd34d",
              }}
            >
              {`${ACTIVE_ISLAND.brandName.toUpperCase()} · WEATHER & SURF`}
            </div>
            <div style={{ display: "flex", fontSize: "20px", fontWeight: 600, color: "#67e8f9" }}>
              {dateLine}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", fontSize: "58px", fontWeight: 800, lineHeight: 1.08 }}>
              Barbados Beach Weather &amp; 7-Day Forecast
            </div>
            <div style={{ display: "flex", fontSize: "28px", color: "#cbd5e1" }}>
              {`${skyLabel} · ${airTemp} · ${windLabel}`}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255,255,255,0.18)",
              paddingTop: "28px",
              fontSize: "24px",
              fontWeight: 700,
              color: "#67e8f9",
            }}
          >
            <div style={{ display: "flex" }}>West Coast</div>
            <div style={{ display: "flex" }}>South Coast</div>
            <div style={{ display: "flex" }}>East/Southeast Coast</div>
            <div style={{ display: "flex" }}>North Coast</div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  const bestName = payload?.islandSummary.bestSwimBeach.name || "Carlisle Bay";
  const greenCount = payload?.islandSummary.greenCount ?? 28;
  const totalCams = payload?.islandSummary.totalLiveCameras ?? 40;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #030d18 0%, #071c33 60%, #0a2644 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#fcd34d",
            }}
          >
            BIM BEACH TRACKER · BARBADOS
          </div>
          <div style={{ display: "flex", fontSize: "20px", fontWeight: 600, color: "#67e8f9" }}>
            bimbeachtracker.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", fontSize: "62px", fontWeight: 800, lineHeight: 1.08 }}>
            Live Barbados Beach Conditions
          </div>
          <div style={{ display: "flex", fontSize: "28px", color: "#cbd5e1" }}>
            46 Beaches · Live Webcams · 7-Day Weather, Tides &amp; Sargassum
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
              CALM BEACHES TODAY
            </div>
            <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#6ee7b7" }}>
              {`${greenCount} Prime Bays`}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
              LIVE CAMERAS
            </div>
            <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#fcd34d" }}>
              {`${totalCams}+ Feeds`}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", fontSize: "16px", color: "#94a3b8" }}>
              #1 SWIM SPOT RIGHT NOW
            </div>
            <div style={{ display: "flex", fontSize: "30px", fontWeight: 700, color: "#67e8f9" }}>
              {bestName}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
