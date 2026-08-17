import React from "react";
import { Leaf, Award, Wallet, MapPin } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import GlassCard from "./ui/GlassCard";

export default function CarbonWidget({ profile }) {
  const { t } = useLanguage();
  const c = t.carbon;

  if (!profile) {
    return (
      <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
        <MapPin size={22} className="text-harvest" />
        <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{c.emptyState}</p>
      </GlassCard>
    );
  }

  const { ecoScore, creditsAccrued, estPayoutPKR, practices } = profile;

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <GlassCard tint="field" className="p-5">
        <Leaf size={18} className="text-field" />
        <p className="mt-3 font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{c.ecoScoreLabel}</p>
        <p className="mt-1 font-display text-3xl font-semibold text-ink dark:text-white">{ecoScore}<span className="text-base text-ink-soft dark:text-mist/60">/100</span></p>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-field/15">
          <div className="h-full rounded-full bg-field" style={{ width: `${ecoScore}%` }} />
        </div>
      </GlassCard>

      <GlassCard tint="harvest" className="p-5">
        <Award size={18} className="text-harvest" />
        <p className="mt-3 font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{c.creditsLabel}</p>
        <p className="mt-1 font-display text-3xl font-semibold text-ink dark:text-white">
          {creditsAccrued} <span className="text-base text-ink-soft dark:text-mist/60">{c.creditsUnit}</span>
        </p>
      </GlassCard>

      <GlassCard className="p-5">
        <Wallet size={18} className="text-sky" />
        <p className="mt-3 font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{c.payoutLabel}</p>
        <p className="mt-1 font-display text-3xl font-semibold text-ink dark:text-white">
          PKR {estPayoutPKR.toLocaleString()}
        </p>
      </GlassCard>

      <GlassCard className="p-5 sm:col-span-3">
        <p className="mb-4 font-semibold text-ink dark:text-white">{c.practicesLabel}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {practices.map((p) => (
            <div key={p.key}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-ink dark:text-mist">{c.practices[p.key]}</span>
                <span className="font-mono text-xs text-ink-soft dark:text-mist/60">{p.pctComplete}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                <div className="h-full rounded-full bg-field" style={{ width: `${p.pctComplete}%` }} />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
