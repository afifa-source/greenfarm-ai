import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t.common.lightMode : t.common.darkMode}
      title={isDark ? t.common.lightMode : t.common.darkMode}
      className={`grid size-9 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-harvest hover:text-harvest dark:border-white/15 dark:text-mist dark:hover:border-harvest-light dark:hover:text-harvest-light ${className}`}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
