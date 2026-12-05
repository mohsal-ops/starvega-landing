import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { foundingSpotsLeft } from "@/lib/billing";
import { PitchView, type Pitch, type Dish } from "./PitchView";
import { isBotUA, isMetaDcCity } from "@/lib/bots";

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
  // Link-preview fetchers and Meta's DM link checkers aren't the prospect.
  if (isBotUA(h.get("user-agent")) || isMetaDcCity(h.get("x-vercel-ip-city"))) log = false;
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

// Their own best dish (featured first, with a photo) from the live site's public
// menu feed, to show the app's cut on a real order of theirs.
async function topDish(siteUrl: string): Promise<Dish | null> {
  try {
    const r = await fetch(`${siteUrl}/api/products`, { next: { revalidate: 3600 } });
    if (!r.ok) return null;
    const { products } = (await r.json()) as { products: { name: string; priceInCents: number; image?: string | null; featured?: boolean; isAvailableForPurchase?: boolean }[] };
    const ok = products.filter((x) => x.isAvailableForPurchase !== false && x.priceInCents >= 800);
    const pick = ok.find((x) => x.featured && x.image) ?? ok.find((x) => x.image) ?? ok[0];
    return pick ? { name: pick.name, price: pick.priceInCents / 100, image: pick.image ?? null } : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const p = await load(token, false);
  return {
    title: p ? `${p.name}: your new website | Starvega` : "Starvega",
    description: p ? `Your ordering site is ready, with your real menu and photos. Tap to see it live.` : undefined,
    openGraph: p
      ? { title: `${p.name}: your ordering site is ready`, description: "Your menu, your photos, orders straight to you. Tap to see it live.", type: "website" }
      : undefined,
    twitter: p ? { card: "summary_large_image", title: `${p.name}: your ordering site is ready` } : undefined,
    robots: { index: false, follow: false },
  };
}

export default async function PitchPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [p, spots] = await Promise.all([load(token, true), foundingSpotsLeft()]);
  if (!p) notFound();
  const dish = await topDish(p.siteUrl);
  return <PitchView p={p} spots={spots} token={token} dish={dish} />;
}
