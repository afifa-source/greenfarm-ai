import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import locationIcon from "../assets/icons/location.png";
import earthIcon from "../assets/icons/earth.png";
import whyItMattersIcon from "../assets/icons/why-it-matters.png";
import featuresIcon from "../assets/icons/features.png";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import Button from "../components/ui/Button";
import MandiTicker from "../components/MandiTicker";
import AmbientField from "../components/AmbientField";
import HeroVideo from "../components/HeroVideo";
import HeroDashboardMockup from "../components/HeroDashboardMockup";
import FaqAccordion from "../components/FaqAccordion";
import Testimonials from "../components/Testimonials";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";
import { HOME_TEASERS_META } from "../data/translations";

const TEASER_ICONS = { bug: whyItMattersIcon, globe: earthIcon, seed: featuresIcon, pin: locationIcon };
const TEASER_TONE = "bg-harvest/10 text-harvest";

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { role } = useRole();
  const location = useLocation();
  const isOfficer = role === "officer";

  useEffect(() => {
    if (!location.hash) return;
    const el = document.querySelector(location.hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.hash]);

  return (
    <>
      <section className="isolate relative overflow-hidden px-6 pt-36 pb-20">
        <HeroVideo />
        <AmbientField />

        <div className={`relative mx-auto grid max-w-6xl items-center gap-16 lg:gap-10 ${isOfficer ? "" : "lg:grid-cols-[1.1fr_1fr]"}`}>
          <div className={`text-center ${isOfficer ? "mx-auto max-w-2xl" : "lg:text-left"}`}>
            <motion.span
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="mb-4 inline-block font-mono text-xs tracking-[0.16em] text-harvest"
            >
              {isOfficer ? t.home.officerEyebrow : t.home.eyebrow}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(32px,5vw,58px)] font-semibold leading-[1.1] text-ink dark:text-white"
            >
              {isOfficer ? t.home.officerTitleA : t.home.titleA}<br /><em className="font-semibold text-harvest not-italic">{isOfficer ? t.home.officerTitleEm : t.home.titleEm}</em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }}
              className="mx-auto mt-6 max-w-xl text-lg text-ink-soft dark:text-mist/75 lg:mx-0"
            >
              {isOfficer ? t.home.officerSub : t.home.sub}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
              className={`mt-8 flex flex-wrap justify-center gap-3 ${isOfficer ? "" : "lg:justify-start"}`}
            >
              <Button to={user ? "/dashboard" : "/signup"}>
                {isOfficer ? t.home.officerCtaPrimary : t.home.ctaPrimary} <ArrowRight size={16} />
              </Button>
              <Button to="/how-it-works" variant="ghost">{t.home.ctaSecondary}</Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.7 }}
              className={`mt-10 flex flex-wrap justify-center gap-6 font-mono text-xs text-ink-soft/70 dark:text-mist/50 ${isOfficer ? "" : "lg:justify-start"}`}
            >
              <span>LAT 31.5204° N</span>
              <span>LON 74.3587° E</span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 animate-pulse rounded-full bg-field" /> {t.home.coordsSignal}
              </span>
            </motion.div>
          </div>

          {!isOfficer && <HeroDashboardMockup />}
        </div>
      </section>

      <section className="border-y border-black/[0.05] bg-white/40 py-4 dark:border-white/10 dark:bg-white/[0.02]">
        <MandiTicker className="mx-auto max-w-[1240px] px-6" />
      </section>

      <section className="px-6 py-24">
        <Reveal className="mx-auto mb-12 max-w-xl text-center">
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-field">{t.home.exploreEyebrow}</span>
          <h2 className="font-display text-[clamp(24px,3.2vw,34px)] font-semibold text-ink dark:text-white">{t.home.exploreTitle}</h2>
        </Reveal>
        <div className="mx-auto grid max-w-[1180px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_TEASERS_META.map((meta, i) => (
            <Reveal key={meta.key} delay={i * 0.06}>
              <Link
                to={meta.to}
                className="group block h-full rounded-2xl border border-black/[0.06] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-harvest hover:shadow-xl hover:shadow-ink/10 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-harvest-light"
              >
                <span className={`mb-4 grid size-11 place-items-center rounded-xl ${TEASER_TONE}`}>
                  <img src={TEASER_ICONS[meta.icon]} alt="" className="size-[19px] object-contain" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink dark:text-white">{t.home.teasers[meta.key].title}</h3>
                <p className="mt-2 text-sm text-ink-soft dark:text-mist/70">{t.home.teasers[meta.key].text}</p>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-harvest opacity-60 transition-opacity group-hover:opacity-100">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <Testimonials />

      <FaqAccordion />

      <Footer />
    </>
  );
}
