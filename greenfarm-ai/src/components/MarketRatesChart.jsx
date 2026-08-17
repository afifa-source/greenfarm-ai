import React, { useState } from "react";
import { TrendingUp, TrendingDown, List, BarChart3 } from "lucide-react";
import { MANDI_RATES } from "../data/mandiRates";
import { useLanguage } from "../context/LanguageContext";

// Fixed status palette (validated: distinct in both CVD and normal vision,
// deliberately separate from the brand/categorical hues so a status color
// never gets mistaken for a series identity).
const STATUS_COLOR = {
  balanced: "#0ca30c",
  shortage: "#fab219",
  oversupply: "#d03b3b",
};

export default function MarketRatesChart() {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState(null);
  const [asTable, setAsTable] = useState(false);

  const rows = [...MANDI_RATES].sort((a, b) => b.pricePerMaund - a.pricePerMaund);
  const max = Math.max(...rows.map((r) => r.pricePerMaund));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          {Object.entries(STATUS_COLOR).map(([risk, color]) => (
            <span key={risk} className="flex items-center gap-1.5 text-xs text-ink-soft dark:text-mist/70">
              <span className="size-2.5 rounded-full" style={{ background: color }} />
              {t.riskLabels[risk]}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-harvest dark:border-white/15 dark:text-mist/70"
        >
          {asTable ? <BarChart3 size={13} /> : <List size={13} />}
          {asTable ? "Chart" : "Table"}
        </button>
      </div>

      {asTable ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-black/10 text-left text-ink-soft dark:border-white/10 dark:text-mist/60">
                <th className="py-2 pr-4 font-medium">{t.mandi.colCrop}</th>
                <th className="py-2 pr-4 font-medium">{t.mandi.colPrice}</th>
                <th className="py-2 pr-4 font-medium">{t.mandi.colChange}</th>
                <th className="py-2 font-medium">{t.mandi.colRisk}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.crop} className="border-b border-black/5 dark:border-white/5">
                  <td className="py-2.5 pr-4 font-medium text-ink dark:text-white">{t.crops[r.crop]}</td>
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-ink dark:text-mist">{t.mandi.unit} {r.pricePerMaund.toLocaleString()}</td>
                  <td className={`py-2.5 pr-4 font-mono tabular-nums ${r.change >= 0 ? "text-field" : "text-signal"}`}>
                    {r.change >= 0 ? "+" : ""}{r.change}%
                  </td>
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[r.risk] }} />
                      {t.riskLabels[r.risk]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {rows.map((r) => {
            const pct = (r.pricePerMaund / max) * 100;
            const isHovered = hovered === r.crop;
            return (
              <div
                key={r.crop}
                className="group relative"
                onMouseEnter={() => setHovered(r.crop)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink dark:text-white">{t.crops[r.crop]}</span>
                  <span className="flex items-center gap-2 font-mono text-xs tabular-nums text-ink-soft dark:text-mist/70">
                    {t.mandi.unit} {r.pricePerMaund.toLocaleString()}
                    <span className={`flex items-center gap-0.5 ${r.change >= 0 ? "text-field" : "text-signal"}`}>
                      {r.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {Math.abs(r.change)}%
                    </span>
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-sm bg-ink/[0.06] dark:bg-white/[0.06]">
                  <div
                    className="h-full rounded-r-[4px] transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      background: STATUS_COLOR[r.risk],
                      opacity: isHovered ? 1 : 0.85,
                    }}
                  />
                </div>
                {isHovered && (
                  <div className="pointer-events-none absolute -top-9 left-0 z-10 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 font-mono text-[11px] text-ink shadow-lg dark:border-white/10 dark:bg-abyss-2 dark:text-mist">
                    {t.crops[r.crop]} · {t.mandi.unit} {r.pricePerMaund.toLocaleString()} · {t.riskLabels[r.risk]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
