import React from "react";
import { Droplets, CloudRain, MapPin } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import GlassCard from "./ui/GlassCard";

const LOCALE_MAP = { en: "en-US", ur: "ur-PK", "ur-roman": "en-US", hi: "hi-IN", pa: "en-US" };

export default function IrrigationWidget({ data }) {
  const { t, lang } = useLanguage();
  const irr = t.irrigation;

  if (!data) {
    return (
      <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
        <MapPin size={22} className="text-harvest" />
        <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{irr.emptyState}</p>
      </GlassCard>
    );
  }

  const locale = LOCALE_MAP[lang] || "en-US";

  return (
    <GlassCard className="p-5">
      <div className="grid grid-cols-7 gap-2">
        {data.map((day) => {
          const date = new Date();
          date.setDate(date.getDate() + day.dayOffset);
          const willWater = day.action === "water";
          return (
            <div
              key={day.dayOffset}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center ${
                willWater ? "border-sky/30 bg-sky/10" : "border-ink/[0.06] bg-ink/[0.02] dark:border-white/10 dark:bg-white/[0.02]"
              }`}
            >
              <span className="font-mono text-[10px] text-ink-soft dark:text-mist/60">
                {date.toLocaleDateString(locale, { weekday: "short" })}
              </span>
              {willWater ? <Droplets size={16} className="text-sky" /> : <CloudRain size={16} className="text-ink-soft/40 dark:text-mist/30" />}
              <span className={`text-[10px] font-semibold ${willWater ? "text-sky" : "text-ink-soft dark:text-mist/50"}`}>
                {willWater ? irr.water : irr.skip}
              </span>
            </div>
          );
        })}
      </div>
      {data.some((d) => d.rainLikely) && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-soft dark:text-mist/60">
          <CloudRain size={13} className="text-sky" /> {irr.rainNote}
        </p>
      )}
    </GlassCard>
  );
}
