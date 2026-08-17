import React, { useMemo } from "react";
import { Calendar, MapPin, TrendingUp, TrendingDown, Minus } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import GlassCard from "../components/ui/GlassCard";
import { useLanguage } from "../context/LanguageContext";
import { useField } from "../context/FieldContext";

const LOCALE_MAP = { en: "en-US", ur: "ur-PK", "ur-roman": "en-US", hi: "hi-IN", pa: "en-US" };

export default function SeasonTimelinePage() {
  const { t, lang } = useLanguage();
  const { fields } = useField();
  const s = t.seasonTimeline;
  const y = t.yield;
  const locale = LOCALE_MAP[lang] || "en-US";

  // Fields arrive oldest-first (backend orders by created_at). Each entry's
  // yield delta compares against the closest earlier entry that actually has
  // yield data, so gaps from pre-feature saves don't break the chain — then
  // the list is reversed so the most recent season shows first.
  const timeline = useMemo(() => {
    let lastYield = null;
    const withDelta = fields.map((f) => {
      let deltaPct = null;
      if (f.predicted_yield != null && lastYield != null && lastYield !== 0) {
        deltaPct = Math.round(((f.predicted_yield - lastYield) / lastYield) * 100);
      }
      if (f.predicted_yield != null) lastYield = f.predicted_yield;
      return { ...f, deltaPct };
    });
    return [...withDelta].reverse();
  }, [fields]);

  return (
    <>
      <section className="mx-auto max-w-2xl px-6 pt-36 pb-12 text-center">
        <Reveal>
          <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{s.title.toUpperCase()}</span>
          <h1 className="mx-auto max-w-2xl font-display text-[clamp(30px,4.5vw,44px)] font-semibold text-ink dark:text-white">{s.title}</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{s.subtitle}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-2xl px-6 pb-24">
        {timeline.length === 0 ? (
          <Reveal>
            <GlassCard className="flex flex-col items-center gap-3 p-10 text-center">
              <MapPin size={22} className="text-harvest" />
              <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{s.emptyState}</p>
            </GlassCard>
          </Reveal>
        ) : (
          <div className="flex flex-col gap-4">
            {timeline.map((f, i) => {
              const date = new Date(f.created_at);
              const hasData = f.recommended_crop != null;
              return (
                <Reveal key={f.id} delay={Math.min(i * 0.04, 0.3)}>
                  <GlassCard className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-mono text-xs text-ink-soft dark:text-mist/60">
                        <Calendar size={13} className="text-harvest" />
                        {date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      {f.acres != null && (
                        <span className="font-mono text-xs text-ink-soft dark:text-mist/60" title={t.addLand.fieldSizeLabel}>{f.acres}</span>
                      )}
                    </div>

                    {hasData ? (
                      <>
                        <p className="mt-3 font-display text-lg font-semibold text-ink dark:text-white">
                          {t.crops[f.recommended_crop] ?? f.recommended_crop}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft dark:text-mist/70">
                          {f.predicted_yield != null && (
                            <span>{s.yieldLabel}: <span className="font-semibold text-ink dark:text-white">{f.predicted_yield} {y.unit}</span></span>
                          )}
                          {f.confidence_score != null && (
                            <span>{s.confidenceLabel}: <span className="font-semibold text-ink dark:text-white">{Math.round(f.confidence_score)}%</span></span>
                          )}
                        </div>
                        {f.deltaPct !== null && (
                          <p
                            className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${
                              f.deltaPct > 0 ? "text-field" : f.deltaPct < 0 ? "text-signal" : "text-ink-soft dark:text-mist/60"
                            }`}
                          >
                            {f.deltaPct > 0 ? <TrendingUp size={13} /> : f.deltaPct < 0 ? <TrendingDown size={13} /> : <Minus size={13} />}
                            {f.deltaPct > 0 ? "+" : ""}{f.deltaPct}% {s.vsLastSeason}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-3 text-sm text-ink-soft dark:text-mist/60">{s.noData}</p>
                    )}
                  </GlassCard>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
