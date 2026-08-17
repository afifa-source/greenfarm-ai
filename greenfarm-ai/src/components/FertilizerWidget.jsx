import React from "react";
import { Sprout, MapPin } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import GlassCard from "./ui/GlassCard";

export default function FertilizerWidget({ data }) {
  const { t } = useLanguage();
  const f = t.fertilizer;

  if (!data) {
    return (
      <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
        <MapPin size={22} className="text-harvest" />
        <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{f.emptyState}</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-5">
      <div className="mb-1 flex items-center gap-2">
        <Sprout size={18} className="text-field" />
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {data.map((n) => (
          <div key={n.key}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-ink dark:text-mist">{f[n.key]}</span>
              <span className="font-mono text-xs text-ink-soft dark:text-mist/60">{n.needPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-field/15">
              <div className="h-full rounded-full bg-field" style={{ width: `${n.needPct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
