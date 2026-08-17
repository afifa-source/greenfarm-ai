import React, { useState } from "react";
import { Mail, Phone, CheckCircle2 } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";
import { useLanguage } from "../context/LanguageContext";

export default function Contact() {
  const { t } = useLanguage();
  const c = t.contact;
  const [sent, setSent] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <>
      <section className="px-6 pt-36 pb-16 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{c.eyebrow}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(28px,4.2vw,42px)] font-semibold text-ink dark:text-white">{c.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{c.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 sm:grid-cols-[1fr_1.3fr]">
        <Reveal className="flex flex-col gap-4">
          <GlassCard className="flex items-center gap-3 p-5">
            <span className="grid size-10 place-items-center rounded-full bg-harvest/10 text-harvest"><Mail size={17} /></span>
            <div>
              <p className="text-xs text-ink-soft dark:text-mist/60">{c.emailUs}</p>
              <p className="font-semibold text-ink dark:text-white">hello@greenfarmai.com</p>
            </div>
          </GlassCard>
          <GlassCard className="flex items-center gap-3 p-5">
            <span className="grid size-10 place-items-center rounded-full bg-field/10 text-field"><Phone size={17} /></span>
            <div>
              <p className="text-xs text-ink-soft dark:text-mist/60">{c.phoneUs}</p>
              <p className="font-semibold text-ink dark:text-white">+92 300 1234567</p>
            </div>
          </GlassCard>
        </Reveal>

        <Reveal>
          <GlassCard className="p-6">
            {sent ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <CheckCircle2 className="text-field" size={32} />
                <p className="font-medium text-ink dark:text-white">{c.success}</p>
              </div>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={onSubmit}>
                <label className="flex flex-col gap-1.5 text-left">
                  <span className="text-[13px] font-semibold text-ink dark:text-mist">{c.nameLabel}</span>
                  <input required type="text" className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white" />
                </label>
                <label className="flex flex-col gap-1.5 text-left">
                  <span className="text-[13px] font-semibold text-ink dark:text-mist">{c.emailLabel}</span>
                  <input required type="email" className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white" />
                </label>
                <label className="flex flex-col gap-1.5 text-left">
                  <span className="text-[13px] font-semibold text-ink dark:text-mist">{c.orgLabel}</span>
                  <input type="text" className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white" />
                </label>
                <label className="flex flex-col gap-1.5 text-left">
                  <span className="text-[13px] font-semibold text-ink dark:text-mist">{c.messageLabel}</span>
                  <textarea required rows={4} className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white" />
                </label>
                <Button type="submit" className="justify-center">{c.submit}</Button>
              </form>
            )}
          </GlassCard>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
