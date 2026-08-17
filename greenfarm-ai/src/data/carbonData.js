// Simulated carbon credit / sustainability metrics, deterministically derived
// from the farmer's pinned field location — nothing is shown until a field
// is pinned, since the whole point is that the numbers come *from* the land,
// not before it.
function hashLatLon(lat, lon) {
  const s = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const PRACTICE_KEYS = ["noTill", "coverCrop", "dripIrrigation", "organicInput"];

export function computeCarbonProfile([lat, lon], landData) {
  const h = hashLatLon(lat, lon);
  const ndvi = landData?.ndvi?.hasData ? landData.ndvi.ndvi : null;

  // Real NDVI is a genuine proxy for standing biomass/vegetation
  // health, which carbon-credit programs use as a sequestration signal.
  let ecoScore, creditsAccrued, source;
  if (ndvi !== null) {
    const t = Math.max(0, Math.min(1, ndvi));
    ecoScore = Math.max(30, Math.min(98, Math.round(55 + t * 45)));
    creditsAccrued = Math.round((6 + t * 22) * 10) / 10; // 6.0-28.0 tCO2e
    source = "real";
  } else {
    ecoScore = 55 + (h % 40); // 55-94
    creditsAccrued = Math.round((6 + ((h >> 3) % 180) / 10) * 10) / 10; // 6.0-24.0 tCO2e
    source = "simulated";
  }
  const estPayoutPKR = Math.round((creditsAccrued * 5200) / 100) * 100;

  // Farming-practice adoption is self-reported behaviour, not something a
  // satellite read can verify — this stays a deterministic per-field stand-in.
  const practices = PRACTICE_KEYS.map((key, i) => ({
    key,
    pctComplete: 20 + ((h >> (i * 3 + 2)) % 80),
  }));

  return { ecoScore, creditsAccrued, estPayoutPKR, practices, source };
}
