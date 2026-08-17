import React, { useMemo } from "react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import YieldWidget from "../components/YieldWidget";
import { useLanguage } from "../context/LanguageContext";
import { useField } from "../context/FieldContext";
import { computeYieldPrediction } from "../data/fieldInsights";

export default function YieldPredictionPage() {
  const { t } = useLanguage();
  const { field, landData, recommendedCropKey } = useField();
  const fm = t.featuresMenu.yieldPrediction;
  const data = useMemo(
    () => (field ? computeYieldPrediction(field, landData, recommendedCropKey) : null),
    [field, landData, recommendedCropKey]
  );

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{fm.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{fm.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{fm.desc}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-xl px-6 pb-24">
        <Reveal>
          <YieldWidget data={data} />
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
