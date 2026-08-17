import React from "react";
import { motion } from "framer-motion";
import { Sprout, Satellite, Droplet, TrendingUp, Sparkles } from "lucide-react";

const MINI_STATS = [
  { Icon: Satellite, labelKey: "land", value: "Healthy" },
  { Icon: Droplet, labelKey: "weather", value: "31°C" },
  { Icon: TrendingUp, labelKey: "market", value: "+6.1%" },
];

export default function HeroDashboardMockup() {
  return (
    <div className="relative mx-auto w-full max-w-sm px-6 py-8 lg:mx-0">
      <div className="absolute inset-0 -z-10 scale-75 rounded-full bg-harvest/25 blur-[90px] dark:bg-harvest/12" />

      <motion.div
        initial={{ opacity: 0, y: 34, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 rounded-2xl border border-ink/10 bg-white/90 p-5 pt-6 shadow-2xl shadow-ink/15 backdrop-blur-xl dark:border-white/10 dark:bg-abyss-2/90"
      >
        <span className="absolute -top-3 left-5 z-20 rounded-full bg-harvest px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-wide text-white shadow-md shadow-harvest/30">
          Sample Demo
        </span>

        <div className="flex items-center justify-between border-b border-ink/[0.06] pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-harvest text-white">
              <Sprout size={12} />
            </span>
            <span className="font-display text-sm font-semibold text-ink dark:text-white">Field Overview</span>
          </div>
        </div>

        <div className="mt-4">
          <span className="font-mono text-[10px] tracking-wide text-ink-soft dark:text-mist/60">TOP RECOMMENDATION</span>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-display text-xl font-semibold text-ink dark:text-white">Wheat</span>
            <span className="rounded-full bg-harvest/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-harvest">94%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-harvest/15">
            <motion.div
              className="h-full rounded-full bg-harvest"
              initial={{ width: 0 }}
              animate={{ width: "94%" }}
              transition={{ duration: 1.2, delay: 1.1, ease: "easeOut" }}
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {MINI_STATS.map((s) => (
            <div key={s.labelKey} className="rounded-xl bg-ink/[0.03] p-2.5 text-center dark:bg-white/[0.04]">
              <s.Icon size={14} className="mx-auto text-field" />
              <p className="mt-1 font-mono text-[9px] uppercase text-ink-soft dark:text-mist/50">{s.labelKey}</p>
              <p className="text-[11px] font-semibold text-ink dark:text-white">{s.value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 14, y: -14 }}
        animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
        transition={{
          opacity: { duration: 0.6, delay: 1.2 },
          x: { duration: 0.6, delay: 1.2 },
          y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.8 },
        }}
        className="absolute right-0 top-0 z-20 hidden items-center gap-2 rounded-xl border border-ink/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-abyss-2/95 sm:flex"
      >
        <Sparkles size={13} className="text-harvest" />
        <span className="text-[11px] font-semibold text-ink dark:text-white">AI-Powered Insight</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -14, y: 14 }}
        animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
        transition={{
          opacity: { duration: 0.6, delay: 1.4 },
          x: { duration: 0.6, delay: 1.4 },
          y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2 },
        }}
        className="absolute bottom-0 left-0 z-20 hidden items-center gap-2 rounded-xl border border-ink/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-abyss-2/95 sm:flex"
      >
        <TrendingUp size={13} className="text-field" />
        <span className="text-[11px] font-semibold text-ink dark:text-white">Prices Rising +6.1%</span>
      </motion.div>
    </div>
  );
}
