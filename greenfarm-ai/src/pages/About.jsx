import React from "react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";

export default function About() {
  const { t } = useLanguage();
  const a = t.about;

  return (
    <>
      <section className="px-6 pt-36 pb-24 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{a.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(28px,4.2vw,42px)] font-semibold text-ink dark:text-white">{a.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{a.subtitle}</p>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-10 flex max-w-2xl flex-col gap-4 text-left">
          <p className="text-[15px] leading-relaxed text-ink dark:text-mist">{a.p1}</p>
          <p className="text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{a.p2}</p>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
