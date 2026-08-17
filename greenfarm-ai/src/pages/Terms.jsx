import React from "react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";

export default function Terms() {
  const { t } = useLanguage();
  const p = t.terms;

  return (
    <>
      <section className="mx-auto max-w-2xl px-6 pt-36 pb-24">
        <Reveal>
          <h1 className="font-display text-[clamp(26px,3.6vw,36px)] font-semibold text-ink dark:text-white">{p.title}</h1>
          <p className="mt-2 font-mono text-xs text-ink-soft dark:text-mist/50">{p.updated}</p>
        </Reveal>
        <Reveal delay={0.08} className="mt-8 flex flex-col gap-4">
          <p className="text-[15px] leading-relaxed text-ink dark:text-mist">{p.p1}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p2}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p3}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p4}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p5}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p6}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p7}</p>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
