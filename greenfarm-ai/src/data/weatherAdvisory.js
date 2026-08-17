// Real hyper-local weather (Open-Meteo, free/no key) fused with the
// deterministic land-moisture signature already used elsewhere, to drive a
// genuinely data-grounded irrigation schedule and alert list — not just a
// hash-seeded placeholder.

/** 7-day forecast with humidity + precipitation probability, for the exact
 * pinned coordinates. */
export async function fetchDetailedWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relative_humidity_2m&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("weather-fetch-failed");
  const data = await res.json();

  const humidityNow = Math.round(data.hourly?.relative_humidity_2m?.[0] ?? 50);
  const days = data.daily?.time ?? [];
  const daily = days.map((date, i) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipSum: Math.round((data.daily.precipitation_sum[i] ?? 0) * 10) / 10,
    precipProbability: data.daily.precipitation_probability_max?.[i] ?? 0,
  }));

  return {
    tempNow: data.current_weather?.temperature ?? 25,
    windNow: data.current_weather?.windspeed ?? 0,
    humidityNow,
    daily,
  };
}

/** Water/skip decision per day, weighing real rain probability against the
 * field's land-moisture signature (from landSignature() in cropPlanner.js). */
export function computeSmartIrrigation(weather, land) {
  return weather.daily.map((d, i) => {
    const rainLikely = d.precipProbability >= 50 || d.precipSum >= 3;
    const soilIsDry = land.moisture < 45;
    const action = rainLikely ? "skip" : soilIsDry || d.precipProbability < 20 ? "water" : "skip";
    return {
      dayOffset: i,
      date: d.date,
      action,
      rainLikely,
      precipProbability: Math.round(d.precipProbability),
      tempMax: Math.round(d.tempMax),
    };
  });
}

/** Plain-language alerts derived from real thresholds crossed in the
 * 7-day window, plus the field's moisture/humidity signals. */
export function deriveWeatherAlerts(weather, land) {
  const alerts = [];

  const heavyRainIdx = weather.daily.findIndex((d) => d.precipSum >= 15 || d.precipProbability >= 70);
  if (heavyRainIdx >= 0) alerts.push({ type: "heavyRain", dayOffset: heavyRainIdx });

  const heatIdx = weather.daily.findIndex((d) => d.tempMax >= 40);
  if (heatIdx >= 0) alerts.push({ type: "heatwave", dayOffset: heatIdx });

  if (weather.humidityNow < 30) alerts.push({ type: "lowHumidity" });
  if (land.moisture < 35) alerts.push({ type: "lowMoisture" });
  if (land.moisture > 75 && weather.daily.some((d) => d.precipProbability >= 50)) alerts.push({ type: "waterlogging" });

  return alerts;
}
