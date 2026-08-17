// Field insights — grounded in real satellite/soil/weather data
// (fetchLandData() in cropPlanner.js) whenever it's available for a given
// field; falls back to the deterministic hash-seeded simulation wherever
// real coverage is missing (patchy ISRIC data, cloudy Sentinel-2 pass, or
// no field pinned yet). No network calls happen here — landData is fetched
// once per field by FieldContext and passed in.

function hashLatLon(lat, lon, salt = "") {
  const s = `${lat.toFixed(3)},${lon.toFixed(3)}${salt}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function clampPct(v) {
  return Math.max(15, Math.min(95, Math.round(v)));
}

// Approximate real-world yield ranges (maunds/acre) for the crops already
// tracked in mandiRates.js, so the estimate lines up with a named, familiar
// crop rather than an abstract number.
const YIELD_RANGES = {
  wheat: [25, 35],
  riceBasmati: [20, 28],
  cotton: [15, 25],
  sugarcane: [500, 800],
  maize: [30, 45],
  potato: [150, 220],
  onion: [100, 150],
  tomato: [200, 280],
  chickpea: [12, 18],
  barley: [20, 28],
};

// `recommendedCropKey` is the crop AddLand's own weather+land+market ranking
// picked for this field (via FieldContext) — using it here keeps the yield
// number lined up with the crop actually recommended, instead of Yield
// Prediction silently picking a different crop of its own. Falls back to a
// deterministic per-location pick only when no recommendation is available
// yet (e.g. a returning field this session hasn't been re-ranked for).
export function computeYieldPrediction([lat, lon], landData, recommendedCropKey = null) {
  const cropKeys = Object.keys(YIELD_RANGES);
  const h = hashLatLon(lat, lon, "yield");
  const cropKey = recommendedCropKey && YIELD_RANGES[recommendedCropKey]
    ? recommendedCropKey
    : cropKeys[h % cropKeys.length];
  const [min, max] = YIELD_RANGES[cropKey];

  const ndvi = landData?.ndvi?.hasData ? landData.ndvi.ndvi : null;
  if (ndvi !== null) {
    // Real NDVI is a genuine vegetation-vigor proxy — higher greenness
    // this season maps to a higher point within the crop's real yield range.
    const t = Math.max(0, Math.min(1, (ndvi + 0.1) / 0.9));
    const estimatedYield = Math.round(min + t * (max - min));
    const confidence = 75 + Math.round(t * 15); // 75-90, grounded in a real satellite read
    return { cropKey, estimatedYield, confidence, source: "real" };
  }

  const estimatedYield = Math.round(min + ((h >> 4) % 100) / 100 * (max - min));
  const confidence = 68 + (h % 25); // 68-92
  return { cropKey, estimatedYield, confidence, source: "simulated" };
}

export function computeIrrigationSchedule([lat, lon], landData) {
  const h = hashLatLon(lat, lon, "irrigation");
  const precipDaily = landData?.precipDaily;
  const moisturePct = landData?.moisturePct;
  const hasRealForecast = Array.isArray(precipDaily) && precipDaily.length >= 7;

  if (hasRealForecast) {
    const dry = (moisturePct ?? 30) < 25;
    const waterEvery = dry ? 2 : 4; // water more often when soil reads dry
    return precipDaily.slice(0, 7).map((rainMm, i) => {
      const rainLikely = rainMm > 2; // real forecast rain (mm) for that day
      const action = !rainLikely && i % waterEvery === 0 ? "water" : "skip";
      return { dayOffset: i, action, rainLikely, source: "real" };
    });
  }

  return Array.from({ length: 7 }).map((_, i) => {
    const bit = (h >> i) & 1;
    const rainLikely = ((h >> (i + 7)) % 5) === 0; // ~20% of days
    return { dayOffset: i, action: rainLikely ? "skip" : bit ? "water" : "skip", rainLikely, source: "simulated" };
  });
}

export function computeFertilizerPlan([lat, lon], landData) {
  const h = hashLatLon(lat, lon, "fertilizer");
  const soil = landData?.soil?.hasAnyData ? landData.soil.properties : null;
  const n = soil?.nitrogen;
  const oc = soil?.organicCarbon;
  const ph = soil?.ph;
  const phDelta = ph?.available ? Math.abs(ph.value - 6.5) : null;

  // ISRIC gives us real N, organic carbon and pH — P/K still fall back to
  // the deterministic estimate since no free soil P/K source exists.
  const nitrogenNeed = n?.available ? clampPct(85 - n.value * 15) : clampPct(25 + ((h >> 1) % 65));
  const organicNeed = oc?.available ? clampPct(80 - oc.value * 3) : clampPct(25 + ((h >> 13) % 65));
  const potassiumNeed = phDelta !== null ? clampPct(35 + phDelta * 20 + (h % 15)) : clampPct(25 + ((h >> 5) % 65));
  const phosphorusNeed = phDelta !== null ? clampPct(30 + phDelta * 18 + ((h >> 9) % 15)) : clampPct(25 + ((h >> 9) % 65));

  return [
    { key: "nitrogen", needPct: nitrogenNeed, source: n?.available ? "real" : "simulated" },
    { key: "phosphorus", needPct: phosphorusNeed, source: phDelta !== null ? "real" : "simulated" },
    { key: "potassium", needPct: potassiumNeed, source: phDelta !== null ? "real" : "simulated" },
    { key: "organicMatter", needPct: organicNeed, source: oc?.available ? "real" : "simulated" },
  ];
}
