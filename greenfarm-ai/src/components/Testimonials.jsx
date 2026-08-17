import React from "react";
import { Quote, Star } from "lucide-react";
import Reveal from "./Reveal";
import { useLanguage } from "../context/LanguageContext";

export default function Testimonials() {
  const { t } = useLanguage();
  const s = t.testimonials;

  return (
    <section id="testimonials" className="scroll-mt-28 px-6 py-24">
      <Reveal className="mx-auto mb-12 max-w-xl text-center">
        <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{s.eyebrow}</span>
        <h2 className="font-display text-[clamp(24px,3.2vw,34px)] font-semibold text-ink dark:text-white">{s.title}</h2>
      </Reveal>

      <div className="mx-auto grid max-w-[1180px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {s.items.map((item, i) => (
          <Reveal key={item.name} delay={i * 0.08}>
            <div className="flex h-full flex-col rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm shadow-ink/[0.03] transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10 dark:border-white/10 dark:bg-white/[0.03]">
              <span className="grid size-10 place-items-center rounded-xl bg-harvest/10 text-harvest">
                <Quote size={18} fill="currentColor" strokeWidth={0} />
              </span>

              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-ink dark:text-mist">{item.quote}</p>

              <div className="mt-5 flex items-center gap-0.5 text-harvest">
                {Array.from({ length: 5 }).map((_, star) => (
                  <Star key={star} size={14} fill="currentColor" strokeWidth={0} />
                ))}
              </div>

              <div className="mt-3 border-t border-black/[0.06] pt-3 dark:border-white/10">
                <p className="font-display text-sm font-semibold text-ink dark:text-white">{item.name}</p>
                <p className="text-xs text-ink-soft dark:text-mist/60">{item.role}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
