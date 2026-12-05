import { NextRequest, NextResponse } from "next/server";
import { isBotUA, isMetaDcCity } from "@/lib/bots";

// Prospect-page activity (sent by PitchTracker via sendBeacon) forwarded to the
// builder panel with the visitor's country/city, where it shows on the project card.
export const dynamic = "force-dynamic";

const BUILDER = (process.env.BUILDER_API_URL || "https://restaurant-websites-builder.vercel.app").replace(/\/$/, "");

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { token?: string; session?: string; events?: unknown[] } | null;
  if (!body?.token || !/^[\w-]{8,40}$/.test(body.token) || !Array.isArray(body.events)) return NextResponse.json({ ok: true });
  const city = req.headers.get("x-vercel-ip-city");
  if (isBotUA(req.headers.get("user-agent")) || isMetaDcCity(city)) return NextResponse.json({ ok: true });
  await fetch(`${BUILDER}/api/pitch/${body.token}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session: body.session,
      events: body.events.slice(0, 60),
      country: req.headers.get("x-vercel-ip-country") || "",
      city: city ? decodeURIComponent(city) : "",
    }),
  }).catch(() => null);
  return NextResponse.json({ ok: true });
}
