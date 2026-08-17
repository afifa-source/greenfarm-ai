import React, { useMemo, useState } from "react";
import { MANDI_RATES } from "../data/mandiRates";
import { getPriceHistory, getPriceForecast } from "../data/priceHistory";
import { useLanguage } from "../context/LanguageContext";

const W = 640;
const H = 260;
const PAD = { top: 20, right: 84, bottom: 32, left: 56 };

function niceMax(n) {
  const mag = 10 ** Math.floor(Math.log10(n));
  return Math.ceil(n / mag) * mag;
}

export default function PriceTrendChart({ defaultCrop, showForecast = true }) {
  const { t, lang } = useLanguage();
  const [cropKey, setCropKey] = useState(defaultCrop ?? MANDI_RATES[0].crop);
  const [hoverIdx, setHoverIdx] = useState(null);

  const history = useMemo(() => getPriceHistory(cropKey), [cropKey]);
  const forecast = useMemo(() => (showForecast ? getPriceForecast(cropKey) : []), [cropKey, showForecast]);
  const points = useMemo(
    () => [
      ...history.map((p) => ({ ...p, isForecast: false })),
      ...forecast.map((p) => ({ ...p, isForecast: true })),
    ],
    [history, forecast]
  );
  const boundaryIdx = history.length - 1;

  const { histPath, areaPath, forecastPath, xForIdx, yForPrice, yMax, yMin } = useMemo(() => {
    if (!points.length) return {};
    const prices = points.map((p) => p.price);
    const rawMax = Math.max(...prices);
    const rawMin = Math.min(...prices);
    const yMax = niceMax(rawMax * 1.08);
    const yMin = Math.max(0, Math.floor((rawMin * 0.92) / 10) * 10);

    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;

    const xForIdx = (i) => PAD.left + (i / (points.length - 1)) * innerW;
    const yForPrice = (v) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

    const histPath = history.map((p, i) => `${i === 0 ? "M" : "L"} ${xForIdx(i)} ${yForPrice(p.price)}`).join(" ");
    const areaPath = `${histPath} L ${xForIdx(boundaryIdx)} ${PAD.top + innerH} L ${xForIdx(0)} ${PAD.top + innerH} Z`;
    const forecastPath = forecast.length
      ? [`M ${xForIdx(boundaryIdx)} ${yForPrice(history[boundaryIdx].price)}`, ...forecast.map((p, i) => `L ${xForIdx(boundaryIdx + 1 + i)} ${yForPrice(p.price)}`)].join(" ")
      : "";

    return { histPath, areaPath, forecastPath, xForIdx, yForPrice, yMax, yMin };
  }, [points, history, forecast, boundaryIdx]);

  if (!points.length) return null;

  const locale = { en: "en-US", ur: "ur-PK", "ur-roman": "en-US", hi: "hi-IN", pa: "en-US" }[lang] || "en-US";
  const gridSteps = 4;
  const last = history[history.length - 1];
  const hovered = hoverIdx !== null ? points[hoverIdx] : null;
  const m = t.mandi;

  function onMove(e) {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const innerW = W - PAD.left - PAD.right;
    const ratio = Math.min(1, Math.max(0, (x - PAD.left) / innerW));
    const idx = Math.round(ratio * (points.length - 1));
    setHoverIdx(idx);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <select
          value={cropKey}
          onChange={(e) => setCropKey(e.target.value)}
          className="rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-sm font-medium text-ink dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
        >
          {MANDI_RATES.map((r) => (
            <option key={r.crop} value={r.crop}>{t.crops[r.crop]}</option>
          ))}
        </select>
        <div className="flex items-center gap-3 font-mono text-xs text-ink-soft dark:text-mist/60">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-harvest" /> {m.historyLabel}</span>
          {showForecast && (
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-sky" /> {m.forecastLabel}
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none"
        onMouseMove={onMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {Array.from({ length: gridSteps + 1 }).map((_, i) => {
          const v = yMin + ((yMax - yMin) * i) / gridSteps;
          const y = yForPrice(v);
          return (
            <g key={i}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="currentColor" strokeWidth="1" className="text-ink/[0.08] dark:text-white/[0.08]" />
              <text x={PAD.left - 10} y={y + 4} textAnchor="end" className="fill-current text-[10px] text-ink-soft dark:text-mist/50" fontFamily="ui-monospace, monospace">
                {Math.round(v).toLocaleString()}
              </text>
            </g>
          );
        })}

        {points.map((p, i) =>
          i % 3 === 0 ? (
            <text key={i} x={xForIdx(i)} y={H - 10} textAnchor="middle" className="fill-current text-[10px] text-ink-soft dark:text-mist/50" fontFamily="ui-monospace, monospace">
              {p.date.toLocaleDateString(locale, { day: "numeric", month: "short" })}
            </text>
          ) : null
        )}

        {showForecast && forecast.length > 0 && (
          <line
            x1={xForIdx(boundaryIdx)} x2={xForIdx(boundaryIdx)} y1={PAD.top} y2={H - PAD.bottom}
            className="stroke-ink/15 dark:stroke-white/15" strokeWidth="1" strokeDasharray="3 3"
          />
        )}

        <path d={areaPath} className="fill-harvest/10" />
        <path d={histPath} fill="none" className="stroke-harvest" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {showForecast && forecastPath && (
          <path d={forecastPath} fill="none" className="stroke-sky" strokeWidth="2" strokeDasharray="6 5" strokeLinejoin="round" strokeLinecap="round" />
        )}

        <circle cx={xForIdx(boundaryIdx)} cy={yForPrice(last.price)} r="4" className="fill-harvest stroke-white dark:stroke-abyss-2" strokeWidth="2" />
        <text x={xForIdx(boundaryIdx) + 8} y={yForPrice(last.price) - 8} className="fill-current text-[11px] font-semibold text-ink dark:text-white" fontFamily="ui-monospace, monospace">
          {m.unit} {last.price.toLocaleString()}
        </text>

        {hovered && (
          <g>
            <line x1={xForIdx(hoverIdx)} x2={xForIdx(hoverIdx)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-ink/20 dark:stroke-white/20" strokeWidth="1" />
            <circle cx={xForIdx(hoverIdx)} cy={yForPrice(hovered.price)} r="5" className={hovered.isForecast ? "fill-sky stroke-white dark:stroke-abyss-2" : "fill-harvest stroke-white dark:stroke-abyss-2"} strokeWidth="2" />
          </g>
        )}
      </svg>

      {hovered && (
        <div className="mt-1 flex items-center justify-center gap-2 font-mono text-xs text-ink dark:text-mist">
          <span>{hovered.date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}</span>
          <span className={`font-semibold ${hovered.isForecast ? "text-sky" : "text-harvest"}`}>{m.unit} {hovered.price.toLocaleString()}</span>
          {hovered.isForecast && <span className="rounded-full bg-sky/10 px-2 py-0.5 text-[10px] font-semibold text-sky">{m.forecastLabel}</span>}
        </div>
      )}
    </div>
  );
}
