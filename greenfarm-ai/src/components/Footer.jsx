import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sprout } from "lucide-react";
import Reveal from "./Reveal";
import Button from "./ui/Button";
import LanguageSwitcher from "./LanguageSwitcher";
import { FacebookIcon, InstagramIcon, XIcon } from "./SocialIcons";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export function CTA() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <section className="bg-canvas-2 px-6 py-24 text-center dark:bg-abyss-2">
      <Reveal>
        <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{t.cta.eyebrow}</span>
        <h2 className="mx-auto max-w-xl text-[clamp(28px,4vw,40px)] font-semibold text-ink dark:text-white">{t.cta.title}</h2>
        <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/75">{t.cta.text}</p>
        <div className="mt-8">
          <Button to={user ? "/dashboard" : "/signup"}>
            {user ? t.nav.dashboard : t.cta.button}
            <ArrowRight size={16} />
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

const LINK_CLASS = "m-0 block text-sm leading-none text-ink-soft hover:text-harvest dark:text-mist/70 dark:hover:text-harvest-light";
const HEADING_CLASS = "mb-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-ink-soft dark:text-mist/60";
const SOCIAL_CLASS = "grid size-8 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-harvest dark:text-mist/60 dark:hover:bg-white/10 dark:hover:text-harvest-light";

export default function Footer() {
  const { t } = useLanguage();
  const f = t.footer;

  const productLinks = [
    { to: "/features", label: t.nav.features },
    { to: "/how-it-works", label: t.nav.howItWorks },
  ];
  const companyLinks = [
    { to: "/about", label: f.aboutLink },
    { to: "/get-started", label: t.nav.getStarted },
    { to: "/contact", label: t.nav.contact },
  ];
  const supportLinks = [
    { to: "/help-center", label: f.helpCenterLink },
    { to: "/#faq", label: f.faqLink },
  ];
  const legalLinks = [
    { to: "/privacy", label: f.privacyLink },
    { to: "/terms", label: f.termsLink },
  ];

  return (
    <footer className="border-t border-black/[0.06] bg-white/40 dark:border-white/10 dark:bg-white/[0.02]">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-6 py-16 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink dark:text-white">
            <span className="grid size-7 place-items-center rounded-full bg-harvest text-white"><Sprout size={15} /></span>
            GreenFarm<span className="text-harvest">AI</span>
          </Link>
          <p className="mt-3 max-w-[26ch] text-sm leading-relaxed text-ink-soft dark:text-mist/70">{f.brandBlurb}</p>
        </div>

        <div>
          <h3 className={HEADING_CLASS}>{f.productHeading}</h3>
          <ul className="flex flex-col gap-[10px]">
            {productLinks.map((l) => (
              <li key={l.to} className="m-0"><Link to={l.to} className={LINK_CLASS}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={HEADING_CLASS}>{f.companyHeading}</h3>
          <ul className="flex flex-col gap-[10px]">
            {companyLinks.map((l) => (
              <li key={l.to} className="m-0"><Link to={l.to} className={LINK_CLASS}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={HEADING_CLASS}>{f.supportHeading}</h3>
          <ul className="flex flex-col gap-[10px]">
            {supportLinks.map((l) => (
              <li key={l.to} className="m-0"><Link to={l.to} className={LINK_CLASS}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={HEADING_CLASS}>{f.legalHeading}</h3>
          <ul className="flex flex-col gap-[10px]">
            {legalLinks.map((l) => (
              <li key={l.to} className="m-0"><Link to={l.to} className={LINK_CLASS}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 border-t border-black/[0.06] px-6 py-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono text-xs text-ink-soft/70 dark:text-mist/50">
          &copy; {new Date().getFullYear()} {t.common.brand} — {f.rights}
        </span>
        <div className="flex items-center gap-3">
          <LanguageSwitcher className="scale-[0.92]" />
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Facebook" className={SOCIAL_CLASS}><FacebookIcon size={15} /></button>
            <button type="button" aria-label="Instagram" className={SOCIAL_CLASS}><InstagramIcon size={15} /></button>
            <button type="button" aria-label="X" className={SOCIAL_CLASS}><XIcon size={14} /></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
