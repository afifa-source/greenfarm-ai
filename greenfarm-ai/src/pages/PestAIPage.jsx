import React from "react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import GlassCard from "../components/ui/GlassCard";
import PestUpload from "../components/PestUpload";
import { useLanguage } from "../context/LanguageContext";

export default function PestAIPage() {
  const { t } = useLanguage();
  const p = t.pestAI;

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{p.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{p.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{p.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal>
          <GlassCard className="p-6">
            <PestUpload />
          </GlassCard>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
