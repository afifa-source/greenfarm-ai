import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Users, MapPin, Trash2, CheckCircle2, Sprout, ArrowLeft } from "lucide-react";
import Reveal from "../components/Reveal";
import GlassCard from "../components/ui/GlassCard";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import MapPicker from "../components/MapPicker";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useFarmers } from "../context/FarmersContext";
import { fetchWeather, landSignature, rankCrops } from "../data/cropPlanner";

const PREVIOUS_CROP_OPTIONS = ["none", "wheat", "riceBasmati", "cotton", "sugarcane", "maize", "other"];

export default function OfficerDashboard() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const { farmers, addFarmer, removeFarmer } = useFarmers();
  const navigate = useNavigate();
  const location = useLocation();
  const d = t.officerDashboard;
  const l = t.addLand;

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const [modalOpen, setModalOpen] = useState(false);

  // The floating back arrow (no meaningful "previous page" on this landing
  // screen) opens this form instead — see components/BackButton.jsx.
  useEffect(() => {
    if (location.state?.openAddFarmer) {
      setModalOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("");
  const [field, setField] = useState(null);
  const [acres, setAcres] = useState("");
  const [waterSource, setWaterSource] = useState("canal");
  const [previousCrop, setPreviousCrop] = useState("none");

  // Quick real-weather-based estimate per farmer card — same rankCrops()
  // fusion AddLand uses, without the heavier soil/NDVI fetches so a whole
  // list of cards stays fast to load.
  const [cardEstimates, setCardEstimates] = useState({}); // farmerId -> { cropKey, confidence }

  useEffect(() => {
    const pending = farmers.filter((f) => f.field && !cardEstimates[f.id]);
    if (!pending.length) return;
    let cancelled = false;
    pending.forEach((f) => {
      const [lat, lon] = f.field;
      fetchWeather(lat, lon)
        .then((weather) => {
          if (cancelled) return;
          const land = landSignature(lat, lon);
          const ranked = rankCrops(weather, land);
          const top1 = ranked[0];
          setCardEstimates((prev) => ({ ...prev, [f.id]: { cropKey: top1.key, confidence: Math.round(top1.total * 100) } }));
        })
        .catch(() => {});
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farmers]);

  function resetForm() {
    setName(""); setPhone(""); setRegion(""); setField(null);
    setAcres(""); setWaterSource("canal"); setPreviousCrop("none");
  }

  function handleSave(e) {
    e.preventDefault();
    if (!name) return;
    addFarmer({ name, phone, region, field, acres: acres ? Number(acres) : null, waterSource, previousCrop });
    resetForm();
    setModalOpen(false);
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-32 pb-20">
      <Reveal className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{d.eyebrow}</span>
          <h1 className="mt-1 font-display text-[clamp(24px,3vw,32px)] font-semibold text-ink dark:text-white">
            {d.welcome}, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-mist/70">{d.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setModalOpen(true)}>{d.addFarmerCta}</Button>
          <Button variant="subtle" size="sm" onClick={() => { logout(); navigate("/"); }}>{d.logout}</Button>
        </div>
      </Reveal>

      <Reveal delay={0.05} className="mb-6 flex items-center gap-2 text-sm font-medium text-ink-soft dark:text-mist/70">
        <Users size={15} className="text-harvest" /> {d.farmersCount}: <strong className="text-ink dark:text-white">{farmers.length}</strong>
      </Reveal>

      {farmers.length === 0 ? (
        <Reveal>
          <GlassCard className="flex flex-col items-center gap-3 p-14 text-center">
            <Users size={26} className="text-harvest" />
            <p className="max-w-sm text-sm text-ink-soft dark:text-mist/70">{d.emptyState}</p>
          </GlassCard>
        </Reveal>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {farmers.map((f, i) => {
            const estimate = cardEstimates[f.id];
            return (
              <Reveal key={f.id} delay={i * 0.04}>
                <GlassCard
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/officer-dashboard/farmer/${f.id}`)}
                  onKeyDown={(e) => { if (e.key === "Enter") navigate(`/officer-dashboard/farmer/${f.id}`); }}
                  className="cursor-pointer p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-ink dark:text-white">{f.name}</h3>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeFarmer(f.id); }}
                      aria-label={d.removeCta}
                      className="text-ink-soft hover:text-signal dark:text-mist/60"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {(f.phone || f.region) && (
                    <p className="mt-1 text-xs text-ink-soft dark:text-mist/60">
                      {[f.phone, f.region].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-1.5 text-xs">
                    {f.field ? (
                      <>
                        <CheckCircle2 size={13} className="text-field" />
                        <span className="text-field dark:text-field-light">{d.fieldPinned}</span>
                        <span className="ml-1 font-mono text-ink-soft dark:text-mist/50">
                          {f.field[0].toFixed(3)}, {f.field[1].toFixed(3)}
                        </span>
                      </>
                    ) : (
                      <>
                        <MapPin size={13} className="text-ink-soft/60 dark:text-mist/40" />
                        <span className="text-ink-soft dark:text-mist/50">{d.noFieldYet}</span>
                      </>
                    )}
                  </div>
                  {estimate && (
                    <div className="mt-3 flex items-center gap-1.5 border-t border-black/[0.06] pt-3 text-xs font-semibold text-harvest dark:border-white/10">
                      <Sprout size={13} /> {t.crops[estimate.cropKey]} — {estimate.confidence}%
                    </div>
                  )}
                </GlassCard>
              </Reveal>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); resetForm(); }}
        title={d.modalTitle}
        icon={<Users size={18} />}
        headerExtra={
          <button
            type="button"
            onClick={() => navigate("/login")}
            aria-label="Back"
            className="grid size-8 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink dark:text-mist/60 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ArrowLeft size={17} />
          </button>
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerNameLabel}</span>
            <input
              required type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerPhoneLabel}</span>
              <input
                type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{d.farmerRegionLabel}</span>
              <input
                type="text" value={region} onChange={(e) => setRegion(e.target.value)}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-semibold text-ink dark:text-mist">{d.pinFieldLabel}</span>
            <MapPicker onConfirm={setField} />
            {field && (
              <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-field">
                <CheckCircle2 size={13} /> {field[0].toFixed(4)}, {field[1].toFixed(4)}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.fieldSizeLabel}</span>
              <input
                type="number" min="0.1" step="0.1" value={acres} onChange={(e) => setAcres(e.target.value)}
                placeholder={l.fieldSizePlaceholder}
                className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{l.waterSourceLabel}</span>
              <select
                value={waterSource} onChange={(e) => setWaterSource(e.target.value)}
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

          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="subtle" onClick={() => { setModalOpen(false); resetForm(); }}>{d.cancelCta}</Button>
            <Button type="submit" disabled={!name}>{d.saveFarmerCta}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
