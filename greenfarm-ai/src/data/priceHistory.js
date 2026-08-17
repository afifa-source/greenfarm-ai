import { MANDI_RATES } from "./mandiRates";

// Deterministic 14-day price history per crop, seeded from the crop key so
// it's stable across renders/reloads without needing a real time-series
// backend. Walks backward from today's known price using the 7-day change
// as the overall drift, with small daily noise layered on top.
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const DAYS = 14;

export function getPriceHistory(cropKey) {
  const row = MANDI_RATES.find((r) => r.crop === cropKey);
  if (!row) return [];

  const rand = seededRandom(hashString(cropKey));
  const dailyDrift = row.change / 100 / 7; // spread the 7-day % change across days
  const points = [];
  let price = row.pricePerMaund / (1 + row.change / 100); // back out the starting price

  for (let i = 0; i < DAYS; i++) {
    const noise = (rand() - 0.5) * 0.018; // +/-1.8% daily wobble
    price = price * (1 + dailyDrift + noise);
    const date = new Date();
    date.setDate(date.getDate() - (DAYS - 1 - i));
    points.push({ date, price: Math.round(price) });
  }
  // Force the last point to match the real current price exactly.
  points[points.length - 1].price = row.pricePerMaund;
  return points;
}

const FORECAST_DAYS = 7;

/** Deterministic forward projection continuing the same 7-day drift the
 * historical series already used — clearly a model estimate, not a real
 * quote, so callers must label it "forecast" in the UI. */
export function getPriceForecast(cropKey) {
  const row = MANDI_RATES.find((r) => r.crop === cropKey);
  if (!row) return [];

  const rand = seededRandom(hashString(cropKey + "-forecast"));
  const dailyDrift = row.change / 100 / 7;
  const points = [];
  let price = row.pricePerMaund;

  for (let i = 1; i <= FORECAST_DAYS; i++) {
    const noise = (rand() - 0.5) * 0.018;
    price = price * (1 + dailyDrift + noise);
    const date = new Date();
    date.setDate(date.getDate() + i);
    points.push({ date, price: Math.round(price) });
  }
  return points;
}
