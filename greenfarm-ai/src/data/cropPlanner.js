import { MANDI_RATES } from "./mandiRates";
import { apiFetch } from "../lib/api";

// Rough agronomic preferences used to score fit against real weather.
// tempMid/tempSpread define a bell curve; rainMid/rainSpread do the same
// for weekly precipitation (mm). These are simplifications for demo
// purposes, not agronomy-grade thresholds.
const CROP_PROFILES = {
  wheat: { tempMid: 18, tempSpread: 9, rainMid: 15, rainSpread: 20 },
  riceBasmati: { tempMid: 28, tempSpread: 6, rainMid: 60, rainSpread: 35 },
  cotton: { tempMid: 30, tempSpread: 6, rainMid: 10, rainSpread: 15 },
  sugarcane: { tempMid: 27, tempSpread: 7, rainMid: 55, rainSpread: 30 },
  maize: { tempMid: 24, tempSpread: 7, rainMid: 30, rainSpread: 25 },
  potato: { tempMid: 17, tempSpread: 6, rainMid: 20, rainSpread: 18 },
  onion: { tempMid: 20, tempSpread: 7, rainMid: 15, rainSpread: 15 },
  tomato: { tempMid: 23, tempSpread: 6, rainMid: 25, rainSpread: 20 },
};

function gaussianFit(value, mid, spread) {
  const z = (value - mid) / spread;
  return Math.exp(-0.5 * z * z); // 1.0 = perfect fit, decays outward
}

function hashLatLon(lat, lon) {
  const s = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** Real live weather via Open-Meteo — free, no API key required. */
export async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("weather-fetch-failed");
  const data = await res.json();
  const precipDaily = data.daily?.precipitation_sum ?? [0];
  const precipWeekTotal = precipDaily.reduce((a, b) => a + b, 0);
  return {
    tempNow: data.current_weather?.temperature ?? 25,
    precipWeekTotal: Math.round(precipWeekTotal * 10) / 10,
    windNow: data.current_weather?.windspeed ?? 0,
  };
}

/** Simulated land signature — deterministic per coordinate. Used only as a
 * fallback when the real satellite/soil read below has no coverage for a
 * given spot (patchy ISRIC ground-truth, no cloud-free Sentinel-2 pass). */
export function landSignature(lat, lon) {
  const h = hashLatLon(lat, lon);
  const moisture = 35 + (h % 45); // 35-79%
  const vegetationIndex = 0.3 + ((h >> 4) % 50) / 100; // 0.3-0.79 (NDVI-like)
  return { moisture, vegetationIndex };
}

/** Real ground data for a field: ISRIC soil properties, Sentinel-2 NDVI
 * (both via our backend, which holds the credentials), and Open-Meteo's
 * free soil-moisture + 7-day rainfall forecast (called directly — no
 * secret to hide). Never throws — each source fails independently to
 * null so a single outage doesn't take the others down with it. */
export async function fetchLandData(lat, lon) {
  const [soilRes, ndviRes, meteoRes] = await Promise.allSettled([
    apiFetch(`/soil?lat=${lat}&lon=${lon}`),
    apiFetch(`/earth/ndvi?lat=${lat}&lon=${lon}`),
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=soil_moisture_0_to_1cm&daily=precipitation_sum&timezone=auto&forecast_days=7`
    ).then((r) => (r.ok ? r.json() : Promise.reject(new Error("moisture-fetch-failed")))),
  ]);

  const soil = soilRes.status === "fulfilled" ? soilRes.value : null;
  const ndvi = ndviRes.status === "fulfilled" ? ndviRes.value : null;
  const meteo = meteoRes.status === "fulfilled" ? meteoRes.value : null;

  const hourlyMoisture = meteo?.hourly?.soil_moisture_0_to_1cm;
  const moisturePct = hourlyMoisture?.length ? Math.round(hourlyMoisture[hourlyMoisture.length - 1] * 100) : null;
  const precipDaily = meteo?.daily?.precipitation_sum ?? null;

  return { soil, ndvi, moisturePct, precipDaily };
}

/** Classifies soil type from real ISRIC sand/silt/clay percentages —
 * a simplified USDA soil-texture read, not a farmer's guess. Returns null
 * when ISRIC has no ground-truth coverage for this spot, so the caller can
 * fall back to "notSure" honestly instead of inventing a texture. */
export function classifySoilType(soilProperties) {
  const sand = soilProperties?.sand;
  const clay = soilProperties?.clay;
  const silt = soilProperties?.silt;
  if (!sand?.available || !clay?.available || !silt?.available) return null;

  if (clay.value >= 40) return "clay";
  if (sand.value >= 70) return "sandy";
  if (silt.value >= 50) return "silty";
  return "loamy";
}

/** Blends fetchLandData()'s real readings into the same { moisture,
 * vegetationIndex } shape rankCrops() expects, falling back to the
 * deterministic simulation per-field wherever real coverage is missing. */
export function realLandSignature(lat, lon, landData) {
  const fallback = landSignature(lat, lon);
  const ndvi = landData?.ndvi?.hasData ? landData.ndvi.ndvi : null;
  const moisturePct = landData?.moisturePct;
  const hasReal = ndvi !== null || (moisturePct !== null && moisturePct !== undefined);
  return {
    moisture: moisturePct !== null && moisturePct !== undefined ? moisturePct : fallback.moisture,
    vegetationIndex: ndvi !== null ? Math.max(0, ndvi) : fallback.vegetationIndex,
    source: hasReal ? "real" : "simulated",
  };
}

/** Real per-field alerts — genuinely varies with this field's own weather
 * and moisture signals (a dry field near Multan and a waterlogged one near
 * Sialkot won't show the same alert). Returns an empty list when nothing
 * crosses a threshold, rather than always showing a generic message. */
export function deriveFieldAlerts(land, landDataReal, weather) {
  const alerts = [];
  const precipDaily = landDataReal?.precipDaily;

  if (Array.isArray(precipDaily) && precipDaily.some((mm) => mm >= 15)) {
    alerts.push("heavyRain");
  }
  if (weather?.tempNow >= 40) {
    alerts.push("heatwave");
  }
  if (land.moisture < 35) {
    alerts.push("lowMoisture");
  }
  if (land.moisture > 75 && Array.isArray(precipDaily) && precipDaily.some((mm) => mm >= 5)) {
    alerts.push("waterlogging");
  }
  return alerts;
}

function marketFit(cropKey) {
  const row = MANDI_RATES.find((r) => r.crop === cropKey);
  if (!row) return { score: 0.5, row: null };
  let score = 0.5 + row.change / 40; // price momentum
  if (row.risk === "shortage") score += 0.15;
  if (row.risk === "oversupply") score -= 0.15;
  return { score: Math.max(0, Math.min(1, score)), row };
}

/**
 * Fuses live weather + mock land signature + market data into a ranked
 * crop shortlist. This is the core "3-signal fusion" the product pitches —
 * genuinely computed from the fetched weather, not a hardcoded answer.
 *
 * `previousCropKey` (optional) applies a crop-rotation penalty so the same
 * crop isn't recommended back-to-back on the same field — repeated
 * monoculture depletes specific soil nutrients and lets crop-specific pests
 * and diseases build up season over season.
 */
export function rankCrops({ tempNow, precipWeekTotal }, land, previousCropKey = null) {
  const results = Object.entries(CROP_PROFILES).map(([key, profile]) => {
    const tempScore = gaussianFit(tempNow, profile.tempMid, profile.tempSpread);
    const rainScore = gaussianFit(precipWeekTotal, profile.rainMid, profile.rainSpread);
    const weatherScore = tempScore * 0.6 + rainScore * 0.4;
    const landScore = Math.min(1, land.vegetationIndex + land.moisture / 200);
    const { score: marketScore, row } = marketFit(key);

    let total = weatherScore * 0.5 + marketScore * 0.3 + landScore * 0.2;
    const rotationFlag = previousCropKey === key;
    if (rotationFlag) total *= 0.65; // discourage repeating last season's crop

    return { key, total, weatherScore, landScore, marketScore, marketRow: row, rotationFlag };
  });

  return results.sort((a, b) => b.total - a.total);
}
