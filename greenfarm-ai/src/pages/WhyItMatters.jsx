import React from "react";
import { Sprout, Droplet, Bug, Leaf, BarChart3, Coins } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer, { CTA } from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { WHY_ITEMS_META } from "../data/translations";

const ICONS = { seed: Sprout, drop: Droplet, bug: Bug, leaf2: Leaf, chart: BarChart3, coin: Coins };

export default function WhyItMatters() {
  const { t } = useLanguage();
  const p = t.pages.whyItMatters;

  return (
    <>
      <section className="px-6 pt-36 pb-16 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{p.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,50px)] font-semibold leading-tight text-ink dark:text-white">
            {p.titleA}<br /><em className="font-semibold text-harvest not-italic">{p.titleEm}</em>
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1180px] px-6 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_ITEMS_META.map((meta, i) => {
            const Icon = ICONS[meta.icon];
            return (
              <Reveal key={i} delay={i * 0.07}>
                <div className="h-full rounded-2xl border border-black/[0.06] bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]">
                  <Icon size={22} className="text-harvest" />
                  <span className="mb-2 mt-4 block font-mono text-[11px] tracking-wide text-field dark:text-field-light">{p.items[i].label}</span>
                  <p className="text-sm text-ink-soft dark:text-mist/75">{p.items[i].text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <CTA />
      <Footer />
    </>
  );
}
