import { NextRequest, NextResponse } from "next/server";
import { resolvePartnerDestination } from "@/lib/sponsors";
import { recordPartnerClick } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const BOT_UA_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|bingpreview|bytespider|petalbot|semrush|ahrefs|mj12bot|dotbot|gptbot|claudebot|headlesschrome|curl|wget|python-requests|go-http-client|lighthouse|pagespeed/i;

export async function GET(req: NextRequest) {
  const partnerId = (req.nextUrl.searchParams.get("partner") || "").trim();
  const source = (req.nextUrl.searchParams.get("src") || "site").trim();

  const destination = partnerId
    ? resolvePartnerDestination(partnerId, source)
    : null;

  if (!destination) {
    return NextResponse.redirect(new URL("/partners", req.url), {
      status: 302,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const ua = req.headers.get("user-agent") || "";
  const purpose = (
    req.headers.get("purpose") ||
    req.headers.get("x-purpose") ||
    req.headers.get("sec-purpose") ||
    ""
  ).toLowerCase();
  const isBotOrPrefetch =
    !ua || BOT_UA_RE.test(ua) || purpose.includes("prefetch");

  if (!isBotOrPrefetch) {
    await recordPartnerClick(partnerId, source, destination);
  }

  return NextResponse.redirect(destination, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
