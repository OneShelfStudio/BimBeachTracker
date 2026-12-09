import { NextRequest, NextResponse } from "next/server";
import { resolvePartnerDestination } from "@/lib/sponsors";
import { recordPartnerClick } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const partnerId = (req.nextUrl.searchParams.get("partner") || "").trim();
  const source = (req.nextUrl.searchParams.get("src") || "site").trim();

  const destination = partnerId
    ? resolvePartnerDestination(partnerId, source)
    : null;

  if (!destination) {
    return NextResponse.redirect(new URL("/partners", req.url), {
      status: 302,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }

  await recordPartnerClick(partnerId, source, destination);

  return NextResponse.redirect(destination, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
