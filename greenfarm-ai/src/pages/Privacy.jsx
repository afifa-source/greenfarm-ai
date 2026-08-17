import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";

export default function Privacy() {
  const { t } = useLanguage();
  const p = t.privacy;
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <section className="mx-auto max-w-2xl px-6 pt-36 pb-24">
        <Reveal>
          <h1 className="font-display text-[clamp(26px,3.6vw,36px)] font-semibold text-ink dark:text-white">{p.title}</h1>
        </Reveal>
        <Reveal delay={0.08} className="mt-8 flex flex-col gap-4">
          <p className="text-justify text-[15px] leading-relaxed text-ink dark:text-mist">{p.summary}</p>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-4 overflow-hidden"
              >
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p1}</p>
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p2}</p>
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p3}</p>
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p4}</p>
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p5}</p>
                <p className="text-justify text-[15px] leading-relaxed text-ink-soft dark:text-mist/75">{p.p6}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex w-fit items-center gap-1.5 text-sm font-semibold text-harvest hover:text-harvest-dark"
          >
            {expanded ? p.showLess : p.learnMore}
            <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={16} />
            </motion.span>
          </button>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
