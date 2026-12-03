import { NextRequest, NextResponse } from "next/server";

// One-tap "Yes, put it live" from a prospect page -> builder panel (marks them
// interested, logs it, emails Ben). Nothing is charged here.
export const dynamic = "force-dynamic";

const BUILDER = (process.env.BUILDER_API_URL || "https://restaurant-websites-builder.vercel.app").replace(/\/$/, "");

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as { token?: string; session?: string; contact?: string } | null;
  if (!b?.token || !/^[\w-]{8,40}$/.test(b.token)) return NextResponse.json({ error: "bad token" }, { status: 400 });
  const city = req.headers.get("x-vercel-ip-city");
  const r = await fetch(`${BUILDER}/api/pitch/${b.token}/yes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session: b.session,
      contact: b.contact,
      country: req.headers.get("x-vercel-ip-country") || "",
      city: city ? decodeURIComponent(city) : "",
    }),
  }).catch(() => null);
  return NextResponse.json({ ok: !!r?.ok }, { status: r?.ok ? 200 : 502 });
}
