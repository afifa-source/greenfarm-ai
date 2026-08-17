import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANG, LANGUAGES, getTranslations } from "../data/translations";

const STORAGE_KEY = "gf_lang";

const LanguageContext = createContext(null);

function readStoredLang() {
  if (typeof window === "undefined") return DEFAULT_LANG;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return LANGUAGES.some((l) => l.code === stored) ? stored : DEFAULT_LANG;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const meta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const t = useMemo(() => getTranslations(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
  }, [lang, meta.dir]);

  const setLang = (code) => {
    setLangState(code);
    window.localStorage.setItem(STORAGE_KEY, code);
  };

  const value = { lang, setLang, t, dir: meta.dir, languages: LANGUAGES };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
