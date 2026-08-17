import React, { useEffect, useMemo } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Globe2, Droplet, Sprout, Coins, MapPin, ArrowUpRight, Users, Trash2 } from "lucide-react";
import Reveal from "../components/Reveal";
import GlassCard from "../components/ui/GlassCard";
import MapPicker from "../components/MapPicker";
import MandiTicker from "../components/MandiTicker";
import CarbonWidget from "../components/CarbonWidget";
import YieldWidget from "../components/YieldWidget";
import IrrigationWidget from "../components/IrrigationWidget";
import FertilizerWidget from "../components/FertilizerWidget";
import PestUpload from "../components/PestUpload";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";
import { useField } from "../context/FieldContext";
import { computeCarbonProfile } from "../data/carbonData";
import { computeYieldPrediction, computeIrrigationSchedule, computeFertilizerPlan } from "../data/fieldInsights";

const OFFICER_FARM_COUNT = 23;

const STAT_CARDS = [
  { key: "cardLand", valueKey: "landValue", Icon: Globe2 },
  { key: "cardWeather", valueKey: "weatherValue", Icon: Droplet },
  { key: "cardCrop", valueKey: "cropValue", noteKey: "cropNote", Icon: Sprout },
  { key: "cardMarket", valueKey: "marketValue", Icon: Coins },
];

export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { role } = useRole();
  const navigate = useNavigate();
  const location = useLocation();
  const d = t.dashboard;
  const { field, fieldMeta, saveField, fields, removeField, landData, recommendedCropKey } = useField();

  useEffect(() => {
    if (!location.hash) return;
    const el = document.querySelector(location.hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [location.hash]);

  const carbonProfile = useMemo(() => (field ? computeCarbonProfile(field, landData) : null), [field, landData]);
  const yieldData = useMemo(
    () => (field ? computeYieldPrediction(field, landData, recommendedCropKey) : null),
    [field, landData, recommendedCropKey]
  );
  const irrigationData = useMemo(() => (field ? computeIrrigationSchedule(field, landData) : null), [field, landData]);
  const fertilizerData = useMemo(() => (field ? computeFertilizerPlan(field, landData) : null), [field, landData]);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-32 pb-20">
      <Reveal className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">
            {d.roleLabel} {role === "officer" ? t.common.roleOfficer : t.common.roleFarmer} · {d.welcome}, {user.name.split(" ")[0]}
          </span>
          <h1 className="mt-1 font-display text-[clamp(24px,3vw,32px)] font-semibold text-ink dark:text-white">{d.subtitle}</h1>
        </div>
      </Reveal>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((c, i) => {
          const isCrop = c.key === "cardCrop";
          const Wrapper = isCrop ? Link : "div";
          return (
            <Reveal key={c.key} delay={i * 0.05}>
              <Wrapper {...(isCrop ? { to: "/crop-planner" } : {})}>
                <GlassCard className={`p-5 ${isCrop ? "group cursor-pointer transition-colors hover:border-harvest/40" : ""}`}>
                  <div className="flex items-start justify-between">
                    <c.Icon size={18} className="text-harvest" />
                    {isCrop && <ArrowUpRight size={15} className="text-harvest opacity-0 transition-opacity group-hover:opacity-100" />}
                  </div>
                  <p className="mt-3 font-mono text-xs tracking-wide text-ink-soft dark:text-mist/60">{d[c.key]}</p>
                  <strong className="mt-1 block font-display text-lg font-semibold text-ink dark:text-white">{d[c.valueKey]}</strong>
                  {c.noteKey && <p className="mt-1 text-xs text-field dark:text-field-light">{d[c.noteKey]}</p>}
                </GlassCard>
              </Wrapper>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mb-6">
        <GlassCard className="p-4">
          <MandiTicker />
        </GlassCard>
      </Reveal>

      <div className="mb-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <GlassCard className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink dark:text-white">{d.mapSectionTitle}</h2>
              {field && (
                <span className="flex items-center gap-1 font-mono text-xs text-field">
                  <MapPin size={13} /> {field[0].toFixed(3)}, {field[1].toFixed(3)}
                </span>
              )}
            </div>
            <MapPicker onConfirm={(coords) => saveField(coords, fieldMeta)} />
          </GlassCard>
        </Reveal>

        <Reveal delay={0.05}>
          <GlassCard className="flex h-full flex-col p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink dark:text-white">{d.myFields}</h2>
            </div>
            {fields.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft dark:text-mist/70">{d.noFields}</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2">
                {fields.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-2 rounded-lg bg-ink/[0.03] px-3 py-2 text-sm dark:bg-white/[0.04]">
                    <span className="flex items-center gap-1.5 font-mono text-xs text-ink dark:text-mist">
                      <MapPin size={12} className="text-harvest" /> {f.lat.toFixed(4)}, {f.lng.toFixed(4)}
                    </span>
                    <button type="button" onClick={() => removeField(f.id)} className="text-ink-soft hover:text-signal dark:text-mist/60">
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 border-t border-black/[0.06] pt-4 dark:border-white/10">
              <h3 className="mb-2 font-display text-sm font-semibold text-ink dark:text-white">{d.alerts}</h3>
              <div className="flex items-center gap-2 text-sm text-ink-soft dark:text-mist/70">
                <Droplet size={14} className="text-harvest" />
                {d.alertIrrigation}
              </div>
            </div>

            {role === "officer" && (
              <div className="mt-6 border-t border-black/[0.06] pt-4 dark:border-white/10">
                <div className="flex items-center gap-2 text-sm text-ink dark:text-mist">
                  <Users size={14} className="text-harvest" />
                  <span>{d.farmsMonitored}: <strong>{OFFICER_FARM_COUNT}</strong></span>
                </div>
              </div>
            )}
          </GlassCard>
        </Reveal>
      </div>

      <Reveal className="mb-6">
        <GlassCard className="p-5">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{d.carbonSectionTitle}</h2>
          <CarbonWidget profile={carbonProfile} />
        </GlassCard>
      </Reveal>

      <div className="mb-6 grid gap-5 lg:grid-cols-3">
        <Reveal>
          <GlassCard id="yield-section" className="scroll-mt-28 p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{t.yield.title}</h2>
            <YieldWidget data={yieldData} />
          </GlassCard>
        </Reveal>
        <Reveal delay={0.05}>
          <GlassCard id="irrigation-section" className="scroll-mt-28 p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{t.irrigation.title}</h2>
            <IrrigationWidget data={irrigationData} />
          </GlassCard>
        </Reveal>
        <Reveal delay={0.1}>
          <GlassCard className="p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{t.fertilizer.title}</h2>
            <FertilizerWidget data={fertilizerData} />
          </GlassCard>
        </Reveal>
      </div>

      <Reveal>
        <GlassCard className="p-5">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink dark:text-white">{d.pestSectionTitle}</h2>
          <PestUpload />
        </GlassCard>
      </Reveal>
    </div>
  );
}
