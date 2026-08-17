import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  MapPin, Layers, Satellite, Loader2, Users, Calendar, ArrowLeft, Pencil, Trash2,
  FileDown, Phone, TrendingUp, TrendingDown, Bug, CheckCircle2, Leaf,
} from "lucide-react";
import Reveal from "../components/Reveal";
import GlassCard from "../components/ui/GlassCard";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import MapPicker from "../components/MapPicker";
import CarbonWidget from "../components/CarbonWidget";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useFarmers } from "../context/FarmersContext";
import { fetchWeather, fetchLandData, realLandSignature, rankCrops, classifySoilType } from "../data/cropPlanner";
import { computeCarbonProfile } from "../data/carbonData";
import { MANDI_RATES } from "../data/mandiRates";

const PREVIOUS_CROP_OPTIONS = ["none", "wheat", "riceBasmati", "cotton", "sugarcane", "maize", "other"];

function fmt(str, vars) {
  return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), str);
}

export default function FarmerDetailPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { farmers, updateFarmer, removeFarmer } = useFarmers();
  const navigate = useNavigate();
  const l = t.addLand;
  const d = t.officerDashboard;

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const farmer = farmers.find((f) => String(f.id) === id);

  const [status, setStatus] = useState("loading"); // loading | done | error | nofield
  const [recommendation, setRecommendation] = useState(null);
  const [soilData, setSoilData] = useState(null);
  const [soilStatus, setSoilStatus] = useState("idle");
  const [ndviData, setNdviData] = useState(null);
  const [ndviStatus, setNdviStatus] = useState("idle");
  const [landDataReal, setLandDataReal] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRegion, setEditRegion] = useState("");
  const [editField, setEditField] = useState(null);
  const [editAcres, setEditAcres] = useState("");
  const [editWaterSource, setEditWaterSource] = useState("canal");
  const [editPreviousCrop, setEditPreviousCrop] = useState("none");

  useEffect(() => {
    if (!farmer) return;
    if (!farmer.field) {
      setStatus("nofield");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    setSoilStatus("loading");
    setNdviStatus("loading");
    const [lat, lon] = farmer.field;

    (async () => {
      try {
        const [weather, ld] = await Promise.all([fetchWeather(lat, lon), fetchLandData(lat, lon)]);
        if (cancelled) return;
        const land = realLandSignature(lat, lon, ld);
        const rotationKey =
          farmer.previousCrop && farmer.previousCrop !== "none" && farmer.previousCrop !== "other" ? farmer.previousCrop : null;
        const ranked = rankCrops(weather, land, rotationKey);
        const top1 = ranked[0];
        const confidencePct = Math.round(top1.total * 100);
        const cropName = t.crops[top1.key];
        const detectedSoilType = classifySoilType(ld.soil?.properties) ?? "notSure";

        setLandDataReal(ld);
        setSoilData(ld.soil);
        setSoilStatus(ld.soil ? "done" : "error");
        setNdviData(ld.ndvi);
        setNdviStatus(ld.ndvi ? "done" : "error");
        setRecommendation({
          cropKey: top1.key,
          recommendedCrop: cropName,
          confidenceScore: confidencePct,
          soilTypeLabel: detectedSoilType === "notSure" ? l.soilNotSure : l[`soil${detectedSoilType[0].toUpperCase()}${detectedSoilType.slice(1)}`],
          reasoning: fmt(t.cropPlanner.reasoningWeatherLand, {
            temp: weather.tempNow, rain: weather.precipWeekTotal, moisture: land.moisture, crop: cropName,
          }),
          rotationKey,
        });
        setStatus("done");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farmer?.id]);

  if (!user) return null;

  if (!farmer) {
    return (
      <section className="mx-auto max-w-2xl px-6 pt-32 pb-24 text-center">
        <p className="text-sm text-ink-soft dark:text-mist/70">{d.emptyState}</p>
      </section>
    );
  }

  const carbonProfile = landDataReal ? computeCarbonProfile(farmer.field, landDataReal) : null;
  const marketRow = recommendation ? MANDI_RATES.find((r) => r.crop === recommendation.cropKey) : null;

  function openEdit() {
    setEditName(farmer.name);
    setEditPhone(farmer.phone || "");
    setEditRegion(farmer.region || "");
    setEditField(farmer.field);
    setEditAcres(farmer.acres || "");
    setEditWaterSource(farmer.waterSource || "canal");
    setEditPreviousCrop(farmer.previousCrop || "none");
    setEditOpen(true);
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editName) return;
    await updateFarmer(farmer.id, {
      name: editName, phone: editPhone, region: editRegion, field: editField,
      acres: editAcres ? Number(editAcres) : null, waterSource: editWaterSource, previousCrop: editPreviousCrop,
    });
    setEditOpen(false);
  }

  async function handleRemove() {
    if (!window.confirm(d.removeConfirm)) return;
    await removeFarmer(farmer.id);
    navigate("/officer-dashboard");
  }

  function exportPdf() {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(`GreenFarm AI — ${farmer.name}`, 14, 20);
    doc.setFontSize(11);
    doc.text(`Officer: ${user.name}`, 14, 32);
    if (farmer.phone || farmer.region) doc.text([farmer.phone, farmer.region].filter(Boolean).join(" · "), 14, 39);

    let y = 55;
    if (recommendation) {
      doc.setFontSize(13);
      doc.text("AI Recommendation", 14, y); y += 8;
      doc.setFontSize(11);
      doc.text(`${l.recommendedCropLabel}: ${recommendation.recommendedCrop}`, 14, y); y += 7;
      doc.text(`${l.confidenceLabel}: ${recommendation.confidenceScore}%`, 14, y); y += 7;
      doc.text(doc.splitTextToSize(recommendation.reasoning, 180), 14, y); y += 14;
    }

    if (carbonProfile) {
      y += 6;
      doc.setFontSize(13);
      doc.text("Sustainability", 14, y); y += 8;
      doc.setFontSize(11);
      doc.text(`${t.carbon.ecoScoreLabel}: ${carbonProfile.ecoScore}/100`, 14, y); y += 7;
      doc.text(`${t.carbon.creditsLabel}: ${carbonProfile.creditsAccrued} ${t.carbon.creditsUnit}`, 14, y); y += 7;
      doc.text(`${t.carbon.payoutLabel}: PKR ${carbonProfile.estPayoutPKR.toLocaleString()}`, 14, y); y += 7;
    }

    if (marketRow) {
      y += 6;
      doc.setFontSize(13);
      doc.text(d.marketRateLabel, 14, y); y += 8;
      doc.setFontSize(11);
      doc.text(`${t.crops[marketRow.crop]}: PKR ${marketRow.pricePerMaund.toLocaleString()} (${marketRow.change >= 0 ? "+" : ""}${marketRow.change}%)`, 14, y);
    }

    doc.save(`greenfarm-ai-${farmer.name.replace(/\s+/g, "-").toLowerCase()}.pdf`);
  }

  return (
    <section className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <Reveal className="mb-6">
        <button
          type="button"
          onClick={() => navigate("/officer-dashboard")}
          className="flex items-center gap-1.5 text-sm font-semibold text-harvest hover:underline"
        >
          <ArrowLeft size={15} /> {d.backToFarmers}
        </button>
      </Reveal>

      <Reveal className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="mb-2 flex items-center gap-1.5 font-mono text-xs tracking-wide text-harvest">
            <Users size={13} /> {d.eyebrow}
          </span>
          <h1 className="font-display text-[clamp(24px,3.2vw,34px)] font-semibold text-ink dark:text-white">{farmer.name}</h1>
          {(farmer.phone || farmer.region) && (
            <p className="mt-1 text-sm text-ink-soft dark:text-mist/70">{[farmer.phone, farmer.region].filter(Boolean).join(" · ")}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={openEdit}>
            <Pencil size={14} /> {d.editDetailsCta}
          </Button>
          <Button variant="ghost" size="sm" onClick={exportPdf} disabled={!recommendation}>
            <FileDown size={14} /> {t.dashboard.exportPdf}
          </Button>
          {farmer.phone ? (
            <Button variant="subtle" size="sm" href={`tel:${farmer.phone}`}>
              <Phone size={14} /> {d.contactFarmerCta}
            </Button>
          ) : (
            <Button variant="subtle" size="sm" disabled title={d.noPhone}>
              <Phone size={14} /> {d.contactFarmerCta}
            </Button>
          )}
          <Button variant="subtle" size="sm" onClick={handleRemove} className="!text-signal">
            <Trash2 size={14} /> {d.removeFarmerCta}
          </Button>
        </div>
      </Reveal>

      {status === "nofield" && (
        <GlassCard className="flex flex-col items-center gap-3 p-14 text-center">
          <MapPin size={22} className="text-harvest" />
          <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{d.noFieldYet}</p>
        </GlassCard>
      )}

      {status === "loading" && (
        <GlassCard className="flex flex-col items-center gap-3 p-14 text-center">
          <Loader2 size={22} className="animate-spin text-harvest" />
          <p className="text-sm text-ink-soft dark:text-mist/70">{l.analyzing}</p>
        </GlassCard>
      )}

      {status === "error" && (
        <GlassCard className="p-6 text-center">
          <p className="text-sm text-signal">{t.cropPlanner.errorWeather}</p>
        </GlassCard>
      )}

      {status === "done" && recommendation && (
        <>
          <Reveal>
            <GlassCard tint="harvest" className="p-6">
              <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-harvest">
                <MapPin size={13} /> {farmer.field[0].toFixed(4)}°, {farmer.field[1].toFixed(4)}°
              </span>

              <span className="mt-3 block font-mono text-[11px] uppercase tracking-wide text-ink-soft dark:text-mist/60">{l.recommendedCropLabel}</span>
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

              {farmer.acres && (
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink/[0.05] px-3 py-1.5 text-xs font-semibold text-ink dark:bg-white/10 dark:text-mist">
                  <Calendar size={13} className="text-harvest" /> {l.fieldSizeLabel}: {farmer.acres}
                </span>
              )}

              {recommendation.rotationKey && (
                <p className="mt-3 text-xs text-ink-soft dark:text-mist/60">
                  {fmt(l.rotationNote, { crop: t.crops[recommendation.rotationKey] })}
                </p>
              )}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.04} className="mt-4">
            <GlassCard className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-field">
                  {marketRow && (Number(marketRow.change) >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />)}
                  {d.marketRateLabel}
                </span>
              </div>
              {marketRow ? (
                <div className="flex items-center gap-3">
                  <span className="font-display text-xl font-semibold text-ink dark:text-white">{recommendation.recommendedCrop}</span>
                  <span className="font-mono text-ink-soft dark:text-mist/70">{t.mandi.unit} {marketRow.pricePerMaund.toLocaleString()}</span>
                  <span className={`flex items-center gap-1 font-mono text-xs font-semibold ${marketRow.change >= 0 ? "text-field" : "text-signal"}`}>
                    {marketRow.change >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {Math.abs(marketRow.change)}%
                  </span>
                </div>
              ) : (
                <p className="text-sm text-ink-soft dark:text-mist/70">—</p>
              )}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.05} className="mt-4">
            <GlassCard className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-field">
                  <Layers size={13} /> {l.soilDataLabel}
                </span>
                {soilStatus === "done" && <span className="font-mono text-[10px] text-ink-soft dark:text-mist/50">{l.soilSource}</span>}
              </div>

              {soilStatus === "done" && (
                <p className="mb-3 text-sm text-ink dark:text-mist">
                  {l.soilTypeDetectedLabel}: <span className="font-semibold">{recommendation.soilTypeLabel}</span>
                </p>
              )}

              {soilStatus === "done" && soilData && (
                soilData.hasAnyData ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {Object.entries(soilData.properties).filter(([, v]) => v.available).map(([key, v]) => (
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
              {soilStatus === "error" && <p className="text-sm text-ink-soft dark:text-mist/70">{l.soilNoData}</p>}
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
              {ndviStatus === "error" && <p className="text-sm text-ink-soft dark:text-mist/70">{l.ndviNoData}</p>}
            </GlassCard>
          </Reveal>

          <Reveal delay={0.07} className="mt-4">
            <GlassCard className="p-6">
              <span className="mb-4 flex items-center gap-1.5 font-mono text-xs tracking-wide text-field">
                <Leaf size={13} /> {t.carbon.title}
              </span>
              <CarbonWidget profile={carbonProfile} />
            </GlassCard>
          </Reveal>

          <Reveal delay={0.08} className="mt-4">
            <GlassCard className="p-6">
              <div className="mb-1 flex items-center gap-2">
                <Bug size={15} className="text-harvest" />
                <span className="font-mono text-xs tracking-wide text-field">{d.pestStatusLabel}</span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft dark:text-mist/70">
                <CheckCircle2 size={14} className="text-field" /> {d.noIssuesReported}
              </p>
            </GlassCard>
          </Reveal>
        </>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={d.editModalTitle} icon={<Pencil size={18} />} maxWidth="max-w-xl">
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerNameLabel}</span>
            <input
              required type="text" value={editName} onChange={(e) => setEditName(e.target.value)}
              className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerPhoneLabel}</span>
              <input
                type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerRegionLabel}</span>
              <input
                type="text" value={editRegion} onChange={(e) => setEditRegion(e.target.value)}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-semibold text-ink dark:text-mist">{d.pinFieldLabel}</span>
            <MapPicker onConfirm={setEditField} />
            {editField && (
              <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-field">
                <CheckCircle2 size={13} /> {editField[0].toFixed(4)}, {editField[1].toFixed(4)}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.fieldSizeLabel}</span>
              <input
                type="number" min="0.1" step="0.1" value={editAcres} onChange={(e) => setEditAcres(e.target.value)}
                placeholder={l.fieldSizePlaceholder}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.waterSourceLabel}</span>
              <select
                value={editWaterSource} onChange={(e) => setEditWaterSource(e.target.value)}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              >
                <option value="canal">{l.waterCanal}</option>
                <option value="tubewell">{l.waterTubewell}</option>
                <option value="rainfed">{l.waterRainfed}</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.previousCropLabel}</span>
            <select
              value={editPreviousCrop} onChange={(e) => setEditPreviousCrop(e.target.value)}
              className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            >
              {PREVIOUS_CROP_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {key === "none" ? l.previousCropNone : key === "other" ? l.previousCropOther : t.crops[key]}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="subtle" onClick={() => setEditOpen(false)}>{d.cancelCta}</Button>
            <Button type="submit" disabled={!editName}>{d.saveChangesCta}</Button>
          </div>
        </form>
      </Modal>

      <Footer />
    </section>
  );
}
