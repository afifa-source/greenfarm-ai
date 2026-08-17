import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Droplet, Droplets, CloudRain, AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import GlassCard from "../components/ui/GlassCard";
import Button from "../components/ui/Button";
import { useLanguage } from "../context/LanguageContext";
import { useField } from "../context/FieldContext";
import { realLandSignature } from "../data/cropPlanner";
import { fetchDetailedWeather, computeSmartIrrigation, deriveWeatherAlerts } from "../data/weatherAdvisory";

const LOCALE_MAP = { en: "en-US", ur: "ur-PK", "ur-roman": "en-US", hi: "hi-IN", pa: "en-US" };
const ALERT_ICON = { heavyRain: CloudRain, heatwave: AlertTriangle, lowHumidity: Droplet, lowMoisture: Droplet, waterlogging: CloudRain };
const ALERT_KEY = { heavyRain: "alertHeavyRain", heatwave: "alertHeatwave", lowHumidity: "alertLowHumidity", lowMoisture: "alertLowMoisture", waterlogging: "alertWaterlogging" };

export default function WeatherIrrigationPage() {
  const { t, lang } = useLanguage();
  const { field, landData } = useField();
  const im = t.irrigationModal;
  const irr = t.irrigation;
  const fm = t.featuresMenu.irrigationAdvisory;

  const [status, setStatus] = useState("loading"); // loading | done | error
  const [weather, setWeather] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [overrides, setOverrides] = useState({});

  const land = field ? realLandSignature(field[0], field[1], landData) : null;

  function loadWeather() {
    if (!field || !land) return;
    setStatus("loading");
    fetchDetailedWeather(field[0], field[1])
      .then((w) => {
        setWeather(w);
        setSchedule(computeSmartIrrigation(w, land));
        setAlerts(deriveWeatherAlerts(w, land));
        setStatus("done");
      })
      .catch(() => setStatus("error"));
  }

  useEffect(() => {
    if (!field) return;
    setOverrides({});
    loadWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field?.[0], field?.[1], landData]);

  function toggleDay(dayOffset) {
    setOverrides((prev) => {
      const current = prev[dayOffset] ?? schedule.find((d) => d.dayOffset === dayOffset).action;
      return { ...prev, [dayOffset]: current === "water" ? "skip" : "water" };
    });
  }

  const locale = LOCALE_MAP[lang] || "en-US";

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{fm.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{fm.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{fm.desc}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal>
          {!field ? (
            <GlassCard className="flex flex-col items-center gap-3 p-14 text-center">
              <MapPin size={22} className="text-harvest" />
              <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{t.carbon.emptyState}</p>
              <Link to="/add-land" className="text-sm font-semibold text-harvest hover:underline">{t.addLand.title}</Link>
            </GlassCard>
          ) : (
            <GlassCard className="p-6">
              {status === "loading" && (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <Loader2 className="animate-spin text-harvest" size={24} />
                  <p className="text-sm font-medium text-ink dark:text-mist">{im.loadingText}</p>
                </div>
              )}

              {status === "error" && (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <p className="text-sm text-signal">{im.errorText}</p>
                  <Button size="sm" variant="ghost" onClick={loadWeather}>
                    <RefreshCw size={14} /> {t.cropPlanner.retryCta}
                  </Button>
                </div>
              )}

              {status === "done" && weather && schedule && (
                <>
                  <div className="mb-5 flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-2 rounded-xl bg-sky/10 px-3.5 py-2 text-sm font-semibold text-sky">
                      <Droplet size={15} /> {im.humidityNowLabel}: {weather.humidityNow}%
                    </span>
                    <span className="flex items-center gap-2 rounded-xl bg-harvest/10 px-3.5 py-2 text-sm font-semibold text-harvest">
                      {Math.round(weather.tempNow)}°C
                    </span>
                  </div>

                  {alerts.length > 0 && (
                    <div className="mb-5 flex flex-col gap-2">
                      {alerts.map((a, i) => {
                        const Icon = ALERT_ICON[a.type];
                        return (
                          <div key={i} className="flex items-start gap-2.5 rounded-xl border border-harvest/25 bg-harvest/5 px-3.5 py-2.5 text-sm text-ink dark:text-mist">
                            <Icon size={15} className="mt-0.5 shrink-0 text-harvest" />
                            <span>{im[ALERT_KEY[a.type]]}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-ink dark:text-white">{im.scheduleTitle}</h3>
                    <span className="text-xs text-ink-soft dark:text-mist/50">{im.tapToToggle}</span>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {schedule.map((day) => {
                      const action = overrides[day.dayOffset] ?? day.action;
                      const willWater = action === "water";
                      const date = new Date();
                      date.setDate(date.getDate() + day.dayOffset);
                      return (
                        <button
                          key={day.dayOffset}
                          type="button"
                          onClick={() => toggleDay(day.dayOffset)}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors ${
                            willWater ? "border-sky/30 bg-sky/10 hover:bg-sky/15" : "border-ink/[0.06] bg-ink/[0.02] hover:bg-ink/[0.05] dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.06]"
                          }`}
                        >
                          <span className="font-mono text-[10px] text-ink-soft dark:text-mist/60">
                            {date.toLocaleDateString(locale, { weekday: "short" })}
                          </span>
                          {willWater ? <Droplets size={16} className="text-sky" /> : <CloudRain size={16} className="text-ink-soft/40 dark:text-mist/30" />}
                          <span className={`text-[10px] font-semibold ${willWater ? "text-sky" : "text-ink-soft dark:text-mist/50"}`}>
                            {willWater ? irr.water : irr.skip}
                          </span>
                          <span className="font-mono text-[9px] text-ink-soft/70 dark:text-mist/40">{day.tempMax}°</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </GlassCard>
          )}
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
