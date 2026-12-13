import { NextRequest, NextResponse } from "next/server";
import { ISLAND_PARTNERS, resolvePartnerDestination } from "@/lib/sponsors";
import {
  getMergedPartnerClicksSummary,
  getPersistenceBackendLabel,
  recordPartnerClick,
} from "@/lib/supabase";

export const dynamic = "force-dynamic";

const BOT_UA_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|bingpreview|bytespider|petalbot|semrush|ahrefs|mj12bot|dotbot|gptbot|claudebot|headlesschrome|curl|wget|python-requests|go-http-client|lighthouse|pagespeed/i;

export async function GET() {
  const summary = await getMergedPartnerClicksSummary();
  const persistence = getPersistenceBackendLabel();
  const partners = ISLAND_PARTNERS.map((p) => ({
    id: p.id,
    name: p.name,
    websiteUrl: p.websiteUrl,
    totalClicks: summary.totalByPartner[p.id] || 0,
    bySource: summary.byPartnerAndSource[p.id] || {},
  }));

  return NextResponse.json(
    {
      generatedAtIso: new Date().toISOString(),
      persistence,
      partners,
      summary,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (!ua || BOT_UA_RE.test(ua)) {
      return NextResponse.json({ ok: false, ignored: "bot" }, { status: 200 });
    }

    const body = await req.json();
    const partnerId = String(body?.partnerId || "").trim();
    const source = String(body?.source || "site").trim();
    const destination = partnerId
      ? resolvePartnerDestination(partnerId, source)
      : null;

    if (!destination) {
      return NextResponse.json({ error: "Invalid partnerId" }, { status: 400 });
    }

    await recordPartnerClick(partnerId, source, destination);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
