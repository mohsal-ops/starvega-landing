import { ImageResponse } from "next/og";

// The link preview a prospect sees in Instagram / WhatsApp / SMS before they
// tap: THEIR logo, THEIR best dish, and "your site is ready". Built per link.
export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Your new ordering website is ready";

const BUILDER = (process.env.BUILDER_API_URL || "https://restaurant-websites-builder.vercel.app").replace(/\/$/, "");

async function data(token: string) {
  try {
    const p = (await (await fetch(`${BUILDER}/api/pitch/${token}?nolog=1`, { cache: "no-store" })).json()) as { name?: string; siteUrl?: string; logoUrl?: string; city?: string | null };
    if (!p.name || !p.siteUrl) return null;
    let dish: { name: string; image: string } | null = null;
    try {
      const { products } = (await (await fetch(`${p.siteUrl}/api/products`)).json()) as { products: { name: string; image?: string | null; featured?: boolean }[] };
      const pick = products.find((x) => x.featured && x.image && !/\.webp/i.test(x.image)) ?? products.find((x) => x.image && !/\.webp/i.test(x.image));
      if (pick?.image) dish = { name: pick.name, image: pick.image };
    } catch {}
    return { ...p, dish } as { name: string; siteUrl: string; logoUrl: string; city?: string | null; dish: typeof dish };
  } catch {
    return null;
  }
}

const FONT = "https://cdn.jsdelivr.net/fontsource/fonts/inter@5.0.18/latin-800-normal.ttf";
const FONT_MED = "https://cdn.jsdelivr.net/fontsource/fonts/inter@5.0.18/latin-500-normal.ttf";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [d, bold, med] = await Promise.all([
    data(token),
    fetch(FONT).then((r) => r.arrayBuffer()).catch(() => null),
    fetch(FONT_MED).then((r) => r.arrayBuffer()).catch(() => null),
  ]);
  const name = d?.name ?? "Your restaurant";
  const fonts = [
    ...(bold ? [{ name: "Inter", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(med ? [{ name: "Inter", data: med, weight: 500 as const, style: "normal" as const }] : []),
  ];

  // Everything sits in the centre: Instagram DMs crop link previews to a
  // square from the middle, so nothing important lives near the sides.
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#141414", fontFamily: "Inter" }}>
        {d?.dish && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.dish.image} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }} alt="" />
        )}
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "radial-gradient(circle at 50% 50%, rgba(10,10,10,0.88) 0%, rgba(10,10,10,0.72) 45%, rgba(10,10,10,0.45) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", color: "white", textAlign: "center" }}>
          {d?.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.logoUrl} width={110} height={110} style={{ borderRadius: 30, background: "white", objectFit: "contain", padding: 8 }} alt="" />
          )}
          <div style={{ display: "flex", fontSize: 34, fontWeight: 500, marginTop: 18, color: "#e5e5e5" }}>{name}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5, marginTop: 14 }}>Your website</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5, color: "#ffb37a" }}>is ready.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}>
            <div style={{ display: "flex", background: "#1f9d55", fontSize: 24, fontWeight: 800, padding: "12px 22px", borderRadius: 999 }}>LIVE NOW</div>
            <div style={{ display: "flex", background: "#e8833a", fontSize: 28, fontWeight: 800, padding: "12px 30px", borderRadius: 999 }}>Tap to see it</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
