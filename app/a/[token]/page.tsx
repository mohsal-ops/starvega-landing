import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { foundingSpotsLeft } from "@/lib/billing";
import { PitchView, type Pitch } from "./PitchView";

// starvega.site/a/<token> - the private page a prospect gets instead of a
// password: their own site playing in a phone, the Regulars System told with
// their name, and the founding offer. The builder panel makes the token
// ("Copy prospect page link" on the project card) and logs each open.
export const dynamic = "force-dynamic";

const BUILDER = (process.env.BUILDER_API_URL || "https://restaurant-websites-builder.vercel.app").replace(/\/$/, "");

async function load(token: string, log: boolean): Promise<Pitch | null> {
  if (!/^[\w-]{8,40}$/.test(token)) return null;
  const h = await headers();
  const qs = new URLSearchParams();
  if (log) {
    qs.set("c", h.get("x-vercel-ip-country") || "");
    const city = h.get("x-vercel-ip-city");
    if (city) qs.set("city", decodeURIComponent(city));
  } else qs.set("nolog", "1");
  try {
    const r = await fetch(`${BUILDER}/api/pitch/${token}?${qs}`, { cache: "no-store" });
    return r.ok ? ((await r.json()) as Pitch) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const p = await load(token, false);
  return {
    title: p ? `${p.name}: your new website | Starvega` : "Starvega",
    robots: { index: false, follow: false },
  };
}

export default async function PitchPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [p, spots] = await Promise.all([load(token, true), foundingSpotsLeft()]);
  if (!p) notFound();
  return <PitchView p={p} spots={spots} token={token} />;
}
