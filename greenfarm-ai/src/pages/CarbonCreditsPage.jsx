import React, { useMemo } from "react";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import GlassCard from "../components/ui/GlassCard";
import CarbonWidget from "../components/CarbonWidget";
import { useLanguage } from "../context/LanguageContext";
import { useField } from "../context/FieldContext";
import { computeCarbonProfile } from "../data/carbonData";

export default function CarbonCreditsPage() {
  const { t } = useLanguage();
  const c = t.carbon;
  const { field, landData } = useField();
  const profile = useMemo(() => (field ? computeCarbonProfile(field, landData) : null), [field, landData]);

  return (
    <>
      <section className="px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{c.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{c.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{c.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 pb-24">
        <Reveal>
          {field ? (
            <CarbonWidget profile={profile} />
          ) : (
            <GlassCard className="flex flex-col items-center gap-3 p-14 text-center">
              <MapPin size={22} className="text-harvest" />
              <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{c.emptyState}</p>
              <Link to="/add-land" className="text-sm font-semibold text-harvest hover:underline">
                {t.addLand.title}
              </Link>
            </GlassCard>
          )}
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
