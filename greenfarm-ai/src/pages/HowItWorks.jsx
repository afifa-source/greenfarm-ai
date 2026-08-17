import React from "react";
import Reveal from "../components/Reveal";
import Footer, { CTA } from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { HOW_INPUTS_META } from "../data/translations";
import locationIcon from "../assets/icons/location.png";
import weatherIcon from "../assets/icons/weather.png";
import landDataIcon from "../assets/icons/land-data.png";
import fieldPhotoIcon from "../assets/icons/field-photo.png";

const ICONS = { pin: locationIcon, drop: weatherIcon, globe: landDataIcon, phone: fieldPhotoIcon };

export default function HowItWorks() {
  const { t } = useLanguage();
  const p = t.pages.howItWorks;

  return (
    <>
      <section className="px-6 pt-32 pb-10 text-center">
        <Reveal>
          <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-harvest">{p.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,50px)] font-semibold leading-tight text-ink dark:text-white">
            {p.titleA}<br /><em className="font-semibold text-harvest not-italic">{p.titleEm}</em>
          </h1>
        </Reveal>
      </section>

      <section className="px-6 pb-16">
        <Reveal>
          <p className="mx-auto max-w-[660px] text-center font-display text-[clamp(19px,2.3vw,25px)] font-medium leading-relaxed text-ink-soft dark:text-mist/80">
            {p.statement}
          </p>
        </Reveal>
        <div className="mx-auto mt-10 flex max-w-2xl flex-wrap justify-center gap-10">
          {HOW_INPUTS_META.map((meta, i) => (
            <Reveal key={i} delay={i * 0.1} as="div" className="flex flex-col items-center gap-2.5 text-sm font-medium text-ink dark:text-white">
              <img src={ICONS[meta.icon]} alt="" className="size-[26px] object-contain" />
              <span>{p.inputs[i]}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <CTA />
      <Footer />
    </>
  );
}
