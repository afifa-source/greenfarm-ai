// Real historical crop yield trends via Our World in Data (FAO-sourced),
// free CSV endpoint, no key required, CORS-open — called directly from the
// browser. Only crops with a confirmed OWID slug get a comparison; others
// simply get no historical line rather than a fabricated one.
const OWID_SLUGS = {
  wheat: "wheat-yields",
  riceBasmati: "rice-yields",
  cotton: "cotton-yield",
  maize: "maize-yields",
  potato: "potato-yields",
  tomato: "tomato-yields",
  barley: "barley-yields",
  soybean: "soybean-yields",
};

export function hasHistoricalYield(cropKey) {
  return Boolean(OWID_SLUGS[cropKey]);
}

export async function fetchHistoricalYield(cropKey) {
  const slug = OWID_SLUGS[cropKey];
  if (!slug) return null;

  const res = await fetch(`https://ourworldindata.org/grapher/${slug}.csv?country=PAK`);
  if (!res.ok) throw new Error("historical-fetch-failed");
  const text = await res.text();

  const rows = text
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(","))
    .filter((cols) => cols[0] === "Pakistan")
    .map((cols) => ({ year: Number(cols[2]), value: Number(cols[3]) }))
    .filter((r) => Number.isFinite(r.year) && Number.isFinite(r.value));

  if (!rows.length) return null;

  const latest = rows[rows.length - 1];
  const fiveYearsAgo = rows[Math.max(0, rows.length - 6)];
  const trend = latest.value > fiveYearsAgo.value * 1.03 ? "up" : latest.value < fiveYearsAgo.value * 0.97 ? "down" : "stable";

  return {
    latestYear: latest.year,
    latestValue: Math.round(latest.value * 100) / 100,
    trend,
    source: "Our World in Data (FAO)",
  };
}
