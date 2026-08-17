import React from "react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import GlassCard from "../components/ui/GlassCard";
import MarketRatesChart from "../components/MarketRatesChart";
import PriceTrendChart from "../components/PriceTrendChart";
import { useLanguage } from "../context/LanguageContext";

export default function MandiRatesPage() {
  const { t } = useLanguage();
  const m = t.mandi;

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="eyebrow mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{m.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{m.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{m.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-8">
        <Reveal>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{m.trendHeading}</h2>
          <GlassCard className="p-6">
            <PriceTrendChart />
          </GlassCard>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{m.compareHeading}</h2>
          <GlassCard className="p-6">
            <MarketRatesChart />
          </GlassCard>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
