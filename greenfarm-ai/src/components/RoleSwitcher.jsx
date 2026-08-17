import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sprout, Users } from "lucide-react";
import { useRole } from "../context/RoleContext";
import { useLanguage } from "../context/LanguageContext";

const TOUCH_TOOLTIP_MS = 1400;

export default function RoleSwitcher({ className = "" }) {
  const { role, setRole } = useRole();
  const { t } = useLanguage();
  const [hoveredKey, setHoveredKey] = useState(null);
  const touchTimer = useRef(null);

  const opts = [
    { key: "farmer", label: t.common.roleFarmer, Icon: Sprout },
    { key: "officer", label: t.common.roleOfficer, Icon: Users },
  ];

  function handleTouchStart(key) {
    setHoveredKey(key);
    clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => setHoveredKey(null), TOUCH_TOOLTIP_MS);
  }

  return (
    <div className={`flex items-center rounded-full border border-ink/15 p-0.5 dark:border-white/15 ${className}`}>
      {opts.map(({ key, label, Icon }) => (
        <div key={key} className="relative">
          <button
            type="button"
            onClick={() => setRole(key)}
            onMouseEnter={() => setHoveredKey(key)}
            onMouseLeave={() => setHoveredKey((cur) => (cur === key ? null : cur))}
            onFocus={() => setHoveredKey(key)}
            onBlur={() => setHoveredKey((cur) => (cur === key ? null : cur))}
            onTouchStart={() => handleTouchStart(key)}
            aria-label={label}
            aria-pressed={role === key}
            className={`grid size-8 place-items-center rounded-full transition-colors ${
              role === key
                ? "bg-field text-white"
                : "text-ink/50 hover:text-ink dark:text-mist/50 dark:hover:text-mist"
            }`}
          >
            <Icon size={15} />
          </button>

          <AnimatePresence>
            {hoveredKey === key && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-white dark:text-ink"
              >
                {label}
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-ink dark:border-b-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
