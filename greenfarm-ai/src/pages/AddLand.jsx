import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { jsPDF } from "jspdf";
import { Sparkles, MapPin, Calendar, ArrowRight, TrendingUp, Bug, Leaf, Droplet, BarChart3, RefreshCw, Layers, Loader2, Satellite, FileDown, Bell, CloudRain, AlertTriangle } from "lucide-react";
import Reveal from "../components/Reveal";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";
import Modal from "../components/ui/Modal";
import MapPicker from "../components/MapPicker";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useField } from "../context/FieldContext";
import { fetchWeather, fetchLandData, realLandSignature, rankCrops, classifySoilType, deriveFieldAlerts } from "../data/cropPlanner";
import { computeYieldPrediction } from "../data/fieldInsights";
import { generateFieldRecommendation, hasGroqKey } from "../data/groq";
import { FEATURES_MENU_META } from "../data/translations";

const FEATURE_ICONS = { trend: TrendingUp, bug: Bug, leaf: Leaf, drop: Droplet, chart: BarChart3 };
const ALERT_ICON = { heavyRain: CloudRain, heatwave: AlertTriangle, lowMoisture: Droplet, waterlogging: CloudRain };
const ALERT_KEY = { heavyRain: "alertHeavyRain", heatwave: "alertHeatwave", lowMoisture: "alertLowMoisture", waterlogging: "alertWaterlogging" };
const GRID_KEYS = ["marketTrends", "pestDetection", "carbonCredits", "irrigationAdvisory", "yieldPrediction"];
const GRID_ROUTES = {
  marketTrends: "/field-intelligence/market-trends",
  pestDetection: "/field-intelligence/pest-disease",
  carbonCredits: "/field-intelligence/carbon-credits",
  irrigationAdvisory: "/field-intelligence/weather-irrigation",
  yieldPrediction: "/field-intelligence/yield-prediction",
};
const GRID_ICON_TONE = {
  marketTrends: "bg-sky/10 text-sky",
  pestDetection: "bg-harvest/10 text-harvest",
  carbonCredits: "bg-field/10 text-field",
  irrigationAdvisory: "bg-sky/10 text-sky",
  yieldPrediction: "bg-harvest/10 text-harvest",
};
const PREVIOUS_CROP_OPTIONS = ["none", "wheat", "riceBasmati", "cotton", "sugarcane", "maize", "other"];

function fmt(str, vars) {
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), str);
}

export default function AddLand() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const { field, fieldMeta, saveField, hydrated, landData: contextLandData, landStatus: contextLandStatus, setRecommendedCropKey } = useField();
  const navigate = useNavigate();
  const location = useLocation();
  const l = t.addLand;

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const fieldDetailsRef = useRef(null);
  const [point, setPoint] = useState(null);
  const [acres, setAcres] = useState("");
  const [soilType, setSoilType] = useState("notSure");
  const [waterSource, setWaterSource] = useState("canal");
  const [previousCrop, setPreviousCrop] = useState("none");
  const [status, setStatus] = useState("form"); // form | loading | error | done
  const [context, setContext] = useState(null); // { weather, land, ranked }
  const [recommendation, setRecommendation] = useState(null); // { recommendedCrop, confidenceScore, reasoning, bestPlantingWindow, source }
  const [showAlerts, setShowAlerts] = useState(false);
  const [fieldAlerts, setFieldAlerts] = useState([]);
  const [soilData, setSoilData] = useState(null);
  const [soilStatus, setSoilStatus] = useState("idle"); // idle | loading | done | error
  const [ndviData, setNdviData] = useState(null);
  const [ndviStatus, setNdviStatus] = useState("idle"); // idle | loading | done | error

  useEffect(() => {
    if (point && fieldDetailsRef.current) {
      fieldDetailsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [point]);

  // The "Your Field Intelligence" detail pages send their back-arrow here
  // with { showResults: true } in nav state when they expect the results
  // view, not the pin form — so ONLY that explicit signal (never just "a
  // field happens to be saved") jumps straight to results. A normal visit
  // to this page always starts at the pin form, even if a field was saved
  // earlier — see BackButton.jsx.
  useEffect(() => {
    if (!location.state?.showResults) return;
    if (!hydrated || point || !field) return;
    if (contextLandStatus !== "done" && contextLandStatus !== "error") return;
    const meta = {
      acres: fieldMeta?.acres ?? 0,
      waterSource: fieldMeta?.waterSource || "canal",
      previousCrop: fieldMeta?.previousCrop || "none",
    };
    setPoint(field);
    setAcres(meta.acres ? String(meta.acres) : "");
    setWaterSource(meta.waterSource);
    setPreviousCrop(meta.previousCrop);
    analyzeField(field, meta, { persist: false, preFetchedLandData: contextLandData });
    navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, field, contextLandStatus, location.state]);

  async function analyzeField(pt, meta, { persist = true, preFetchedLandData = null } = {}) {
    setStatus("loading");
    setRecommendation(null);
    setSoilStatus("loading");
    setNdviStatus("loading");
    try {
      const [lat, lon] = pt;
      const [weather, landDataReal] = await Promise.all([
        fetchWeather(lat, lon),
        preFetchedLandData ? Promise.resolve(preFetchedLandData) : fetchLandData(lat, lon),
      ]);
      const land = realLandSignature(lat, lon, landDataReal);
      const rotationKey = meta.previousCrop === "none" || meta.previousCrop === "other" ? null : meta.previousCrop;
      const ranked = rankCrops(weather, land, rotationKey);
      const top1 = ranked[0];
      const confidencePct = Math.round(top1.total * 100);
      const cropName = t.crops[top1.key];
      const riskLabel = t.riskLabels[top1.marketRow?.risk ?? "balanced"];

      // Soil type is detected from real ISRIC data, never guessed by the
      // farmer — falls back to "notSure" honestly when ISRIC has no
      // ground-truth coverage for this exact spot.
      const detectedSoilType = classifySoilType(landDataReal.soil?.properties) ?? "notSure";
      setSoilType(detectedSoilType);

      const yieldData = computeYieldPrediction(pt, landDataReal, top1.key);
      if (persist) {
        saveField(pt, {
          acres: meta.acres,
          soilType: detectedSoilType,
          waterSource: meta.waterSource,
          previousCrop: meta.previousCrop,
          recommendedCrop: top1.key,
          confidenceScore: confidencePct,
          predictedYield: yieldData.estimatedYield,
        });
      }
      setRecommendedCropKey(top1.key);
      setContext({ weather, land, ranked, top1, rotationKey, landDataReal });
      setFieldAlerts(deriveFieldAlerts(land, landDataReal, weather));

      setSoilData(landDataReal.soil);
      setSoilStatus(landDataReal.soil ? "done" : "error");
      setNdviData(landDataReal.ndvi);
      setNdviStatus(landDataReal.ndvi ? "done" : "error");

      setRecommendation({
        recommendedCrop: cropName,
        confidenceScore: confidencePct,
        reasoning: fmt(t.cropPlanner.reasoningWeatherLand, {
          temp: weather.tempNow, rain: weather.precipWeekTotal, moisture: land.moisture, crop: cropName,
        }),
        bestPlantingWindow: l.defaultPlantingWindow,
        source: "local",
      });
      setStatus("done");

      if (hasGroqKey) {
        generateFieldRecommendation({
          lat, lon, acres: meta.acres, soilType: l[`soil${detectedSoilType[0].toUpperCase()}${detectedSoilType.slice(1)}`], waterSource: l[`water${meta.waterSource[0].toUpperCase()}${meta.waterSource.slice(1)}`],
          cropName, confidencePct,
          temp: weather.tempNow, rain: weather.precipWeekTotal, moisture: land.moisture,
          change: top1.marketRow?.change ?? 0, riskLabel,
          previousCrop: rotationKey ? t.crops[rotationKey] : null,
        })
          .then((rec) => setRecommendation({ ...rec, source: "ai" }))
          .catch((e2) => console.warn("Groq field recommendation fell back to local template:", e2.message));
      }
    } catch {
      setStatus("error");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!point || !acres) return;
    await analyzeField(point, { acres: Number(acres), waterSource, previousCrop });
  }

  function onGridCardClick(key) {
    navigate(GRID_ROUTES[key]);
  }

  function exportPdf() {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("GreenFarm AI — Field Analysis Report", 14, 20);
    doc.setFontSize(11);
    doc.text(`Farmer: ${user.name}    Region: ${user.region ?? "-"}`, 14, 32);

    let y = 48;
    if (point) {
      doc.setFontSize(13);
      doc.text("Field Location", 14, y);
      doc.setFontSize(11);
      y += 8;
      doc.text(`Lat/Lon: ${point[0].toFixed(4)}, ${point[1].toFixed(4)}`, 14, y); y += 7;
      if (acres) { doc.text(`Field Size: ${acres} acres`, 14, y); y += 7; }
      doc.text(`Water Source: ${l[`water${waterSource[0].toUpperCase()}${waterSource.slice(1)}`]}`, 14, y); y += 7;
    }

    if (recommendation) {
      y += 8;
      doc.setFontSize(13);
      doc.text("AI Recommendation", 14, y);
      doc.setFontSize(11);
      y += 8;
      doc.text(`${l.recommendedCropLabel}: ${recommendation.recommendedCrop}`, 14, y); y += 7;
      doc.text(`${l.confidenceLabel}: ${recommendation.confidenceScore}%`, 14, y); y += 7;
      doc.text(doc.splitTextToSize(recommendation.reasoning, 180), 14, y); y += 14;
      doc.text(`${l.plantingWindowLabel}: ${recommendation.bestPlantingWindow}`, 14, y); y += 7;
    }

    y += 8;
    doc.setFontSize(13);
    doc.text("Soil Data (ISRIC SoilGrids)", 14, y);
    doc.setFontSize(11);
    y += 8;
    if (soilData?.hasAnyData) {
      Object.entries(soilData.properties).filter(([, v]) => v.available).forEach(([key, v]) => {
        doc.text(`${l.soilProps[key]}: ${v.value} ${v.unit}`, 14, y); y += 7;
      });
    } else {
      doc.text(l.soilNoData, 14, y, { maxWidth: 180 }); y += 14;
    }

    y += 8;
    doc.setFontSize(13);
    doc.text("Satellite Vegetation Index (Copernicus Sentinel-2)", 14, y);
    doc.setFontSize(11);
    y += 8;
    if (ndviData?.hasData) {
      doc.text(`NDVI: ${ndviData.ndvi} — ${ndviData.label}`, 14, y);
    } else {
      doc.text(l.ndviNoData, 14, y, { maxWidth: 180 });
    }

    doc.save("greenfarm-ai-field-analysis.pdf");
  }

  const canSubmit = Boolean(point && acres);

  if (!user) return null;

  return (
    <section className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <Reveal className="mb-6 flex justify-end gap-2">
        {status === "done" && (
          <Button variant="ghost" size="sm" onClick={() => setShowAlerts(true)} aria-label={t.dashboard.alerts}>
            <Bell size={15} />
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={exportPdf} disabled={!recommendation}>
          <FileDown size={15} /> {t.dashboard.exportPdf}
        </Button>
        <Button variant="subtle" size="sm" onClick={() => { logout(); navigate("/"); }}>
          {t.dashboard.logout}
        </Button>
      </Reveal>

      <Modal open={showAlerts} onClose={() => setShowAlerts(false)} title={t.dashboard.alerts} icon={<Bell size={18} />} maxWidth="max-w-sm">
        {fieldAlerts.length > 0 ? (
          <div className="flex flex-col gap-3">
            {fieldAlerts.map((type) => {
              const Icon = ALERT_ICON[type];
              return (
                <div key={type} className="flex items-start gap-2 text-sm text-ink-soft dark:text-mist/70">
                  <Icon size={14} className="mt-0.5 shrink-0 text-harvest" />
                  {t.irrigationModal[ALERT_KEY[type]]}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-ink-soft dark:text-mist/70">{t.irrigationModal.alertsNone}</p>
        )}
      </Modal>

      {status !== "done" && (
        <>
          <Reveal className="mb-10 text-center">
            <span className="mb-3 block font-mono text-xs tracking-[0.14em] text-harvest">{l.eyebrow}</span>
            <h1 className="font-display text-[clamp(28px,4.2vw,42px)] font-semibold text-ink dark:text-white">{l.title}</h1>
            <p className="mx-auto mt-3 max-w-lg text-ink-soft dark:text-mist/70">{l.subtitle}</p>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6">
              <MapPicker onConfirm={setPoint} />
            </GlassCard>
          </Reveal>

          {point && (
            <Reveal delay={0.08}>
              <form ref={fieldDetailsRef} onSubmit={handleSubmit} className="mt-5 scroll-mt-28">
                <GlassCard className="grid gap-5 p-6 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.fieldSizeLabel}</span>
                    <input
                      type="number" min="0.1" step="0.1" required
                      value={acres} onChange={(e) => setAcres(e.target.value)}
                      placeholder={l.fieldSizePlaceholder}
                      className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.previousCropLabel}</span>
                    <select
                      value={previousCrop} onChange={(e) => setPreviousCrop(e.target.value)}
                      className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
                    >
                      {PREVIOUS_CROP_OPTIONS.map((key) => (
                        <option key={key} value={key}>
                          {key === "none" ? l.previousCropNone : key === "other" ? l.previousCropOther : t.crops[key]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <p className="sm:col-span-2 flex items-center gap-1.5 text-xs text-ink-soft dark:text-mist/60">
                    <Layers size={13} className="text-field" /> {l.soilAutoDetectNote}
                  </p>

                  <div className="sm:col-span-2">
                    <span className="mb-2 block text-[13px] font-semibold text-ink dark:text-mist">{l.waterSourceLabel}</span>
                    <div className="flex gap-2">
                      {[{ key: "canal", label: l.waterCanal }, { key: "tubewell", label: l.waterTubewell }].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setWaterSource(opt.key)}
                          className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                            waterSource === opt.key
                              ? "border-harvest bg-harvest/10 text-harvest"
                              : "border-ink/15 text-ink-soft dark:border-white/15 dark:text-mist/70"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={!canSubmit || status === "loading"} className="w-full justify-center">
                      {status === "loading" ? (
                        <>
                          <Sparkles size={16} className="animate-pulse" /> {l.analyzing}
                        </>
                      ) : (
                        <>{l.submitCta} <ArrowRight size={16} /></>
                      )}
                    </Button>
                  </div>
                </GlassCard>
              </form>
            </Reveal>
          )}

          {status === "error" && (
            <div className="mt-5 rounded-2xl border border-signal/30 bg-signal/5 p-6 text-center">
              <p className="text-sm text-signal">{t.cropPlanner.errorWeather}</p>
              <Button size="sm" variant="ghost" className="mt-3" onClick={handleSubmit}>
                <RefreshCw size={14} /> {t.cropPlanner.retryCta}
              </Button>
            </div>
          )}
        </>
      )}

      {status === "done" && recommendation && context && (
        <>
          <Reveal>
            <GlassCard tint="harvest" className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-harvest">
                  <MapPin size={13} /> {l.bannerLocked}
                </span>
                {hasGroqKey && (
                  <span className="flex items-center gap-1 rounded-full bg-harvest/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-harvest">
                    <Sparkles size={11} className={recommendation.source === "local" ? "animate-pulse" : ""} />
                    {recommendation.source === "ai" ? l.aiLabel : l.aiLoading}
                  </span>
                )}
              </div>

              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft dark:text-mist/60">{l.recommendedCropLabel}</span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink dark:text-white sm:text-3xl">{recommendation.recommendedCrop}</h2>

              <div className="mt-4 max-w-xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-ink-soft dark:text-mist/60">{l.confidenceLabel}</span>
                  <span className="font-semibold text-harvest">{recommendation.confidenceScore}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-harvest/15">
                  <div className="h-full rounded-full bg-harvest transition-all duration-700" style={{ width: `${recommendation.confidenceScore}%` }} />
                </div>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-ink dark:text-mist">{recommendation.reasoning}</p>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink/[0.05] px-3 py-1.5 text-xs font-semibold text-ink dark:bg-white/10 dark:text-mist">
                <Calendar size={13} className="text-harvest" /> {l.plantingWindowLabel}: {recommendation.bestPlantingWindow}
              </span>

              {context.rotationKey && (
                <p className="mt-3 text-xs text-ink-soft dark:text-mist/60">
                  {fmt(l.rotationNote, { crop: t.crops[context.rotationKey] })}
                </p>
              )}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.05} className="mt-4">
            <GlassCard className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-field">
                  <Layers size={13} /> {l.soilDataLabel}
                </span>
                {soilStatus === "done" && (
                  <span className="font-mono text-[10px] text-ink-soft dark:text-mist/50">{l.soilSource}</span>
                )}
              </div>

              {soilStatus === "done" && (
                <p className="mb-3 text-sm text-ink dark:text-mist">
                  {l.soilTypeDetectedLabel}: <span className="font-semibold">{soilType === "notSure" ? l.soilNotSure : l[`soil${soilType[0].toUpperCase()}${soilType.slice(1)}`]}</span>
                </p>
              )}

              {soilStatus === "loading" && (
                <div className="flex items-center gap-2 text-sm text-ink-soft dark:text-mist/70">
                  <Loader2 size={15} className="animate-spin" /> {l.soilLoading}
                </div>
              )}

              {soilStatus === "done" && soilData && (
                soilData.hasAnyData ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {Object.entries(soilData.properties)
                      .filter(([, v]) => v.available)
                      .map(([key, v]) => (
                        <div key={key} className="rounded-xl bg-field/5 p-3 text-center dark:bg-field/10">
                          <p className="text-[9px] uppercase tracking-wide text-ink-soft dark:text-mist/60">{l.soilProps[key]}</p>
                          <p className="mt-1 font-display text-base font-semibold text-ink dark:text-white">
                            {v.value}<span className="ml-0.5 text-[10px] font-normal text-ink-soft dark:text-mist/50">{v.unit}</span>
                          </p>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-ink-soft dark:text-mist/70">{l.soilNoData}</p>
                )
              )}

              {soilStatus === "error" && (
                <p className="text-sm text-ink-soft dark:text-mist/70">{l.soilNoData}</p>
              )}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.06} className="mt-4">
            <GlassCard className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-field">
                  <Satellite size={13} /> {l.ndviLabel}
                </span>
                {ndviStatus === "done" && ndviData?.hasData && (
                  <span className="font-mono text-[10px] text-ink-soft dark:text-mist/50">{l.ndviSource}</span>
                )}
              </div>

              {ndviStatus === "loading" && (
                <div className="flex items-center gap-2 text-sm text-ink-soft dark:text-mist/70">
                  <Loader2 size={15} className="animate-spin" /> {l.ndviLoading}
                </div>
              )}

              {ndviStatus === "done" && ndviData && (
                ndviData.hasData ? (
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-field/5 p-3 text-center dark:bg-field/10">
                      <p className="text-[9px] uppercase tracking-wide text-ink-soft dark:text-mist/60">NDVI</p>
                      <p className="mt-1 font-display text-base font-semibold text-ink dark:text-white">{ndviData.ndvi}</p>
                    </div>
                    <p className="text-sm text-ink dark:text-mist">{ndviData.label}</p>
                  </div>
                ) : (
                  <p className="text-sm text-ink-soft dark:text-mist/70">{l.ndviNoData}</p>
                )
              )}

              {ndviStatus === "error" && (
                <p className="text-sm text-ink-soft dark:text-mist/70">{l.ndviNoData}</p>
              )}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.08} className="mt-10">
            <h2 className="font-display text-lg font-semibold text-ink dark:text-white">{l.gridTitle}</h2>
            <p className="mt-1 text-sm text-ink-soft dark:text-mist/70">{l.gridSubtitle}</p>
          </Reveal>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {GRID_KEYS.map((key, i) => {
              const meta = FEATURES_MENU_META.find((m) => m.key === key);
              const Icon = FEATURE_ICONS[meta.icon];
              const isLast = i === GRID_KEYS.length - 1;
              return (
                <Reveal key={key} delay={0.1 + i * 0.05} className={isLast ? "sm:col-span-2" : ""}>
                  <button
                    type="button"
                    onClick={() => onGridCardClick(key)}
                    className="group flex w-full items-start gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-harvest hover:shadow-xl hover:shadow-ink/10 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-harvest-light"
                  >
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${GRID_ICON_TONE[key]}`}>
                      <Icon size={19} />
                    </span>
                    <span>
                      <span className="block font-display text-[15px] font-semibold text-ink dark:text-white">{t.featuresMenu[key].title}</span>
                      <span className="mt-1 block text-sm text-ink-soft dark:text-mist/70">{t.featuresMenu[key].desc}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.4} className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={() => navigate("/dashboard")}>{l.goToDashboard} <ArrowRight size={16} /></Button>
            <Button variant="ghost" onClick={() => navigate("/season-timeline")}>
              <Calendar size={16} /> {t.seasonTimeline.navCta}
            </Button>
          </Reveal>
        </>
      )}
    </section>
  );
}
