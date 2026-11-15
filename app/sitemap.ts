import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { PUBLISHED_PAGES, learnHref } from "@/lib/learn";

// /sitemap.xml - the funnel page plus every /learn article. Public, indexable
// routes only; admin / owner-mode / checkout / onboard / api are excluded here
// and Disallow'd in robots.ts. URLs are built from lib/learn.ts so the sitemap
// can't drift from the pages that actually exist.
// No lastModified: stamping every URL with "now" on each request tells Google
// nothing changed meaningfully and teaches it to ignore the field.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");

  const home: MetadataRoute.Sitemap[number] = {
    url: `${base}/`,
    changeFrequency: "weekly",
    priority: 1,
  };

  const learn: MetadataRoute.Sitemap = PUBLISHED_PAGES.map((p) => ({
    url: `${base}${learnHref(p.slug)}`,
    changeFrequency: "monthly",
    // Pillars are the hubs authority flows to - rank them above clusters.
    priority: p.kind === "pillar" ? 0.8 : 0.6,
  }));

  const learnIndex: MetadataRoute.Sitemap[number] = {
    url: `${base}/learn`,
    changeFrequency: "monthly",
    priority: 0.7,
  };

  const regulars: MetadataRoute.Sitemap[number] = {
    url: `${base}/regulars`,
    changeFrequency: "monthly",
    priority: 0.9,
  };

  return [home, regulars, learnIndex, ...learn];
}
