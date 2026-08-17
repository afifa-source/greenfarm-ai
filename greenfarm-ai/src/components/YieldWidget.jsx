import React, { useEffect, useState } from "react";
import { Wheat, MapPin, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import GlassCard from "./ui/GlassCard";
import { fetchHistoricalYield } from "../data/historicalData";

const TREND_ICON = { up: TrendingUp, down: TrendingDown, stable: Minus };

export default function YieldWidget({ data }) {
  const { t } = useLanguage();
  const y = t.yield;
  const [historical, setHistorical] = useState(null);
  const [historicalStatus, setHistoricalStatus] = useState("idle"); // idle | loading | done | unavailable | error

  useEffect(() => {
    if (!data?.cropKey) {
      setHistorical(null);
      setHistoricalStatus("idle");
      return;
    }
    let cancelled = false;
    setHistoricalStatus("loading");
    fetchHistoricalYield(data.cropKey)
      .then((h) => {
        if (cancelled) return;
        setHistorical(h);
        setHistoricalStatus(h ? "done" : "unavailable");
      })
      .catch(() => {
        if (!cancelled) setHistoricalStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [data?.cropKey]);

  if (!data) {
    return (
      <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
        <MapPin size={22} className="text-harvest" />
        <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{y.emptyState}</p>
      </GlassCard>
    );
  }

  const { cropKey, estimatedYield, confidence } = data;

  return (
    <GlassCard tint="harvest" className="p-5">
      <div className="flex items-center justify-between">
        <Wheat size={18} className="text-harvest" />
        <span className="font-mono text-xs text-ink-soft dark:text-mist/60">{y.forCrop} {t.crops[cropKey]}</span>
      </div>
      <p className="mt-3 font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{y.estimateLabel}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-ink dark:text-white">
        {estimatedYield} <span className="text-base text-ink-soft dark:text-mist/60">{y.unit}</span>
      </p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-harvest/15">
        <div className="h-full rounded-full bg-harvest" style={{ width: `${confidence}%` }} />
      </div>
      <span className="mt-1.5 block font-mono text-xs text-ink-soft dark:text-mist/60">{y.confidenceLabel}: {confidence}%</span>

      {historicalStatus === "done" && historical && (() => {
        const TrendIcon = TREND_ICON[historical.trend];
        return (
          <p className="mt-3 flex items-center gap-1.5 border-t border-black/[0.06] pt-3 text-xs text-ink-soft dark:border-white/10 dark:text-mist/60">
            <TrendIcon size={13} className="text-field" />
            {y.historicalLabel} ({historical.latestYear}): {historical.latestValue} {y.historicalUnit} · {y.trendLabels[historical.trend]}
          </p>
        );
      })()}
    </GlassCard>
  );
}
