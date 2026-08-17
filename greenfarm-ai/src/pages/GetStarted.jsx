import React from "react";
import { Smartphone, MapPin, LayoutGrid, Globe2, CheckCircle2, Bug, Droplet, BarChart3 } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import Button from "../components/ui/Button";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { GET_STARTED_META } from "../data/translations";

const ICONS = { phone: Smartphone, pin: MapPin, grid: LayoutGrid, globe: Globe2, check: CheckCircle2, bug: Bug, drop: Droplet, chart: BarChart3 };

export default function GetStarted() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const p = t.pages.getStarted;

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
        <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {GET_STARTED_META.map((meta, i) => {
            const Icon = ICONS[meta.icon];
            return (
              <Reveal key={i} delay={i * 0.06}>
                <div className="relative pt-2">
                  <div className="mb-2.5 font-mono text-xs text-harvest">{String(i + 1).padStart(2, "0")}</div>
                  <Icon size={20} className="mb-2.5 text-field dark:text-field-light" />
                  <h4 className="font-display text-[15.5px] font-semibold text-ink dark:text-white">{p.steps[i].title}</h4>
                  <p className="mt-1.5 text-[13px] text-ink-soft dark:text-mist/70">{p.steps[i].text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="bg-canvas-2 px-6 py-24 text-center dark:bg-abyss-2">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{t.cta.eyebrow}</span>
          <h2 className="font-display text-[clamp(28px,4vw,40px)] font-semibold text-ink dark:text-white">{t.cta.title}</h2>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/75">{t.cta.text}</p>
          <div className="mt-8">
            <Button to={user ? "/dashboard" : "/signup"}>
              {user ? t.nav.dashboard : t.common.requestAccess}
            </Button>
          </div>
        </Reveal>
      </section>
      <Footer />
    </>
  );
}
