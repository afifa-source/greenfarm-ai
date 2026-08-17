import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";
import { MANDI_RATES } from "../data/mandiRates";
import { useLanguage } from "../context/LanguageContext";

function Chip({ item, m, crops }) {
  const up = item.change >= 0;
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-black/[0.06] bg-white/70 px-4 py-2 text-sm dark:border-white/10 dark:bg-white/[0.04]">
      <span className="font-semibold text-ink dark:text-white">{crops[item.crop]}</span>
      <span className="font-mono text-ink-soft dark:text-mist/70">{m.unit} {item.pricePerMaund.toLocaleString()}</span>
      <span className={`flex items-center gap-1 font-mono text-xs ${up ? "text-field" : "text-signal"}`}>
        {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
        {Math.abs(item.change)}%
      </span>
    </div>
  );
}

export default function MandiTicker({ className = "" }) {
  const { t } = useLanguage();
  const items = [...MANDI_RATES, ...MANDI_RATES];

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        className="flex gap-3"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {items.map((item, i) => (
          <Chip key={i} item={item} m={t.mandi} crops={t.crops} />
        ))}
      </motion.div>
    </div>
  );
}
