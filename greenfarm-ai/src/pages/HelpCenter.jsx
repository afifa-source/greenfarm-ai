import React from "react";
import { ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import Button from "../components/ui/Button";
import FaqAccordion from "../components/FaqAccordion";
import { useLanguage } from "../context/LanguageContext";

export default function HelpCenter() {
  const { t } = useLanguage();
  const h = t.helpCenter;

  return (
    <>
      <section className="px-6 pt-36 pb-6 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{h.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(28px,4.2vw,42px)] font-semibold text-ink dark:text-white">{h.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{h.subtitle}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-8">
          <p className="mb-3 text-sm text-ink-soft dark:text-mist/70">{h.contactText}</p>
          <Button to="/contact">{h.contactCta} <ArrowRight size={16} /></Button>
        </Reveal>
      </section>

      <FaqAccordion />

      <Footer />
    </>
  );
}
