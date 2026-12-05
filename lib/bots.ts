// Meta (Facebook/Instagram/WhatsApp) link checkers: when a link is sent in a DM,
// Meta's servers open it with a normal-looking Chrome from their data centers,
// so they get past user-agent bot filters and show up as "visitors" (several
// cities in the same minute, referrer facebook.com, never scroll). Real people
// in these towns are rare enough that dropping them is the better trade.
// Keep in sync with vegastar-builder-panel/src/lib/bots.ts.

const META_DC_CITIES = new Set(
  [
    // Small towns that are mostly a Meta data center (big cities like Fort Worth,
    // DeKalb or Mesa also host one, but real owners live there: not listed).
    // US
    "prineville", "forest city", "altoona", "los lunas", "papillion", "sarpy", "sandston",
    "new albany", "eagle mountain", "gallatin", "stanton springs", "social circle", "kuna", "rosemount",
    // Europe
    "lulea", "clonee", "esbjerg", "zeewolde", "odense",
  ].map(norm),
);

function norm(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** True when the visit comes from a city where Meta runs a data center. */
export function isMetaDcCity(city?: string | null): boolean {
  if (!city) return false;
  let c = city;
  try {
    c = decodeURIComponent(city);
  } catch {
    /* already decoded */
  }
  return META_DC_CITIES.has(norm(c));
}

/** Link-preview fetchers and other automated clients that announce themselves. */
export function isBotUA(ua?: string | null): boolean {
  return (
    !ua ||
    /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|lighthouse|pagespeed|monitor|uptime|pingdom|gtmetrix|facebookexternalhit|facebookcatalog|meta-externalagent|whatsapp|telegram|slack|discord|twitter|linkedin|embedly|preview|scan|curl|wget|python-requests|axios|node-fetch|go-http|semrush|ahrefs|mj12|dotbot|dataprovider/i.test(
      ua,
    )
  );
}
