import React, { useEffect, useRef, useState } from "react";
import { Globe, Check } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageSwitcher({ className = "" }) {
  const { lang, setLang, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = languages.find((l) => l.code === lang);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t.common.languageLabel}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-harvest dark:border-white/15 dark:text-mist dark:hover:border-harvest-light"
      >
        <Globe size={14} />
        <span>{current?.label}</span>
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-[70] mt-2 flex min-w-[150px] flex-col gap-0.5 rounded-xl border border-black/10 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-abyss-2 rtl:right-auto rtl:left-0"
        >
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === lang}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-canvas-2 dark:hover:bg-white/10 ${
                l.code === lang ? "font-semibold text-harvest" : "text-ink dark:text-mist"
              }`}
            >
              {l.label}
              {l.code === lang && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
