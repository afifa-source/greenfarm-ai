import React from "react";
import { Sprout, Droplet, Bug, FlaskConical, BarChart3, Coins, Leaf, Globe2 } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer, { CTA } from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { FEATURES_A_META, FEATURES_B_META } from "../data/translations";

const ICONS = { seed: Sprout, drop: Droplet, bug: Bug, beaker: FlaskConical, chart: BarChart3, coin: Coins, leaf2: Leaf, globe: Globe2 };

function FeatureGrid({ meta, items, badgeText }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {meta.map((m, i) => {
        const Icon = ICONS[m.icon];
        return (
          <Reveal key={i} delay={i * 0.08}>
            <div
              className={`relative h-full rounded-2xl border p-6 ${
                m.linked
                  ? "border-harvest/40 bg-harvest/[0.04] dark:bg-harvest/[0.08]"
                  : "border-black/[0.06] bg-white dark:border-white/10 dark:bg-white/[0.03]"
              }`}
            >
              {m.linked && (
                <span className="absolute -top-3 right-4 rounded-full bg-harvest px-2.5 py-1 font-mono text-[10px] font-semibold text-white">
                  {badgeText}
                </span>
              )}
              <Icon size={22} className="text-harvest" />
              <span className="mb-1.5 mt-4 block font-mono text-[10.5px] tracking-wide text-field dark:text-field-light">{items[i].tag}</span>
              <h3 className="font-display text-[17px] font-semibold text-ink dark:text-white">{items[i].title}</h3>
              <p className="mt-1.5 text-sm text-ink-soft dark:text-mist/75">{items[i].text}</p>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export default function Features() {
  const { t } = useLanguage();
  const p = t.pages.features;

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
        <Reveal className="mx-auto mb-10 max-w-xl text-center">
          <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-field dark:text-field-light">{p.headA.eyebrow}</span>
          <h2 className="font-display text-[clamp(22px,3vw,30px)] font-semibold text-ink dark:text-white">{p.headA.title}</h2>
        </Reveal>
        <FeatureGrid meta={FEATURES_A_META} items={p.itemsA} badgeText={p.linkBadgeRight} />

        <Reveal className="mx-auto mb-10 mt-16 max-w-xl text-center">
          <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-field dark:text-field-light">{p.headB.eyebrow}</span>
          <h2 className="font-display text-[clamp(22px,3vw,30px)] font-semibold text-ink dark:text-white">{p.headB.title}</h2>
        </Reveal>
        <FeatureGrid meta={FEATURES_B_META} items={p.itemsB} badgeText={p.linkBadgeLeft} />
      </section>

      <CTA />
      <Footer />
    </>
  );
}
