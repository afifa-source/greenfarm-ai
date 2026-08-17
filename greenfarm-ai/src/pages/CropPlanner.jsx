import React, { useState } from "react";
import { Sparkles, RefreshCw, TrendingUp, TrendingDown, Droplets, Gauge } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";
import MapPicker from "../components/MapPicker";
import { useLanguage } from "../context/LanguageContext";
import { fetchWeather, landSignature, rankCrops } from "../data/cropPlanner";
import { generateCropReasoning, hasGroqKey } from "../data/groq";

function fmt(str, vars) {
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), str);
}

export default function CropPlanner() {
  const { t } = useLanguage();
  const p = t.cropPlanner;

  const [point, setPoint] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [data, setData] = useState(null);
  const [aiText, setAiText] = useState(null);

  async function analyze(coords) {
    setPoint(coords);
    setStatus("loading");
    setAiText(null);
    try {
      const [lat, lon] = coords;
      const weather = await fetchWeather(lat, lon);
      const land = landSignature(lat, lon);
      const ranked = rankCrops(weather, land);
      setData({ weather, land, ranked });
      setStatus("done");

      if (hasGroqKey) {
        const top = ranked[0];
        generateCropReasoning({
          cropName: t.crops[top.key],
          temp: weather.tempNow,
          rain: weather.precipWeekTotal,
          moisture: land.moisture,
          change: top.marketRow?.change ?? 0,
          risk: top.marketRow?.risk ?? "balanced",
          riskLabel: t.riskLabels[top.marketRow?.risk ?? "balanced"],
        })
          .then(setAiText)
          .catch((e) => console.warn("Groq reasoning fell back to local template:", e.message));
      }
    } catch {
      setStatus("error");
    }
  }

  const top = data?.ranked?.[0];
  const runnerUps = data?.ranked?.slice(1, 4) ?? [];

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{p.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{p.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{p.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <Reveal>
          <GlassCard className="p-6">
            <MapPicker onConfirm={analyze} />
          </GlassCard>
        </Reveal>

        {status === "loading" && (
          <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-black/[0.06] bg-white/60 py-10 dark:border-white/10 dark:bg-white/[0.04]">
            <Sparkles className="animate-pulse text-harvest" size={22} />
            <p className="text-sm font-medium text-ink dark:text-mist">{p.analyzing}</p>
          </div>
        )}

        {status === "error" && (
          <div className="mt-6 rounded-2xl border border-signal/30 bg-signal/5 p-6 text-center">
            <p className="text-sm text-signal">{p.errorWeather}</p>
            <Button size="sm" variant="ghost" className="mt-3" onClick={() => point && analyze(point)}>
              <RefreshCw size={14} /> {p.retryCta}
            </Button>
          </div>
        )}

        {status === "done" && top && (
          <Reveal className="mt-6">
            <GlassCard tint="harvest" className="p-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="block font-mono text-xs tracking-wide text-harvest">{p.resultHeading}</span>
                {hasGroqKey && (
                  <span className="flex items-center gap-1 rounded-full bg-harvest/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-harvest">
                    <Sparkles size={11} /> {p.aiLabel}
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink dark:text-white">{t.crops[top.key]}</h2>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-ink-soft dark:text-mist/70">
                <span className="flex items-center gap-1.5"><Droplets size={14} /> {data.weather.precipWeekTotal}mm · {data.weather.tempNow}°C</span>
                <span className="flex items-center gap-1.5"><Gauge size={14} /> {p.fitScore}: {Math.round(top.total * 100)}%</span>
              </div>

              {aiText ? (
                <p className="mt-4 text-[15px] leading-relaxed text-ink dark:text-mist">{aiText}</p>
              ) : (
                <>
                  {hasGroqKey && <p className="mt-4 text-sm text-ink-soft dark:text-mist/60">{p.aiLoading}</p>}
                  <p className="mt-4 text-[15px] leading-relaxed text-ink dark:text-mist">
                    {fmt(p.reasoningWeatherLand, {
                      temp: data.weather.tempNow,
                      rain: data.weather.precipWeekTotal,
                      moisture: data.land.moisture,
                      crop: t.crops[top.key],
                    })}
                  </p>
                </>
              )}
              {top.marketRow && (
                <p className="mt-2 flex items-center gap-1.5 text-[15px] text-ink dark:text-mist">
                  {top.marketRow.change >= 0 ? <TrendingUp size={15} className="text-field" /> : <TrendingDown size={15} className="text-signal" />}
                  {fmt(p.reasoningMarket, {
                    crop: t.crops[top.key],
                    trend: top.marketRow.change >= 0 ? p.trendUp : p.trendDown,
                    change: Math.abs(top.marketRow.change),
                    risk: t.riskLabels[top.marketRow.risk],
                  })}
                </p>
              )}

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-harvest/15">
                <div className="h-full rounded-full bg-harvest" style={{ width: `${Math.round(top.total * 100)}%` }} />
              </div>
            </GlassCard>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <p className="col-span-full font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{p.runnerUps}</p>
              {runnerUps.map((r) => (
                <GlassCard key={r.key} className="p-4">
                  <h4 className="font-display font-semibold text-ink dark:text-white">{t.crops[r.key]}</h4>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-field/15">
                    <div className="h-full rounded-full bg-field" style={{ width: `${Math.round(r.total * 100)}%` }} />
                  </div>
                  <span className="mt-1.5 block font-mono text-xs text-ink-soft dark:text-mist/60">{Math.round(r.total * 100)}% {p.fitScore.toLowerCase()}</span>
                </GlassCard>
              ))}
            </div>
          </Reveal>
        )}
      </section>

      <Footer />
    </>
  );
}
