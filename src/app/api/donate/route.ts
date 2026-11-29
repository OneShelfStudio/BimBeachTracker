import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const stripeKey = (process.env.STRIPE_SECRET_KEY || "").trim();
  if (!stripeKey) {
    return NextResponse.json(
      { error: "Stripe checkout is not configured on this server yet." },
      { status: 503 }
    );
  }

  let body: { amountUsd?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedAmount = Number(body.amountUsd);
  if (!Number.isFinite(parsedAmount) || parsedAmount < 2 || parsedAmount > 1000) {
    return NextResponse.json(
      { error: "Please enter a contribution amount between $2 and $1,000 USD." },
      { status: 400 }
    );
  }

  const unitAmountCents = Math.round(parsedAmount * 100);
  const origin = req.nextUrl.origin || "https://www.bimbeachtracker.com";

  const form = new URLSearchParams({
    mode: "payment",
    submit_type: "donate",
    success_url: `${origin}/?donated=1`,
    cancel_url: `${origin}/sponsor`,
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(unitAmountCents),
    "line_items[0][price_data][product_data][name]":
      "BIM Beach Tracker - Direct Platform Support",
    "line_items[0][price_data][product_data][description]":
      "Privately funded public coastal utility for Barbados (not a non-profit). Thank you for helping cover server and live telemetry costs.",
    "line_items[0][quantity]": "1",
  });

  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    const data = await res.json();
    if (!res.ok || !data?.url) {
      return NextResponse.json(
        { error: data?.error?.message || "Unable to create Stripe checkout session." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: data.url });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach Stripe checkout service." },
      { status: 502 }
    );
  }
}
