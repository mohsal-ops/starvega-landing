// Geo headers give ISO 3166 alpha-2 codes ("CN", "MA"). Show the full English
// name instead so the dashboard, digest and lead emails are readable at a glance.
let names: Intl.DisplayNames | null = null;
try {
  names = new Intl.DisplayNames(["en"], { type: "region" });
} catch {
  names = null;
}

// A few names Intl spells in a long or formal way; keep them short for tight rows.
const SHORT: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  AE: "UAE",
  KR: "South Korea",
  RU: "Russia",
  CZ: "Czechia",
};

export function countryName(code: string | null | undefined): string {
  const c = (code ?? "").trim().toUpperCase();
  if (!c) return "";
  if (SHORT[c]) return SHORT[c];
  if (!/^[A-Z]{2}$/.test(c)) return c;
  try {
    const n = names?.of(c);
    return n && n !== c ? n : c;
  } catch {
    return c;
  }
}

/** "Fort Worth, United States" from a city and a country code. */
export function placeName(city: string | null | undefined, country: string | null | undefined): string {
  return [city, countryName(country)].filter(Boolean).join(", ");
}
