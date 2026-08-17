import React, { useRef, useState } from "react";
import {
  Upload, Loader2, ShieldCheck, AlertTriangle, RefreshCw, Sparkles,
  Search, ListChecks, Info, ClipboardList, ShieldAlert,
} from "lucide-react";
import { diagnoseFromFile } from "../data/pestLibrary";
import { diagnosePestImageWithGemini, hasGeminiKey } from "../data/gemini";
import { useLanguage } from "../context/LanguageContext";
import GlassCard from "./ui/GlassCard";

const SEVERITY_TONE = {
  none: "text-field bg-field/10 border-field/30",
  low: "text-field bg-field/10 border-field/30",
  moderate: "text-harvest bg-harvest/10 border-harvest/30",
  high: "text-signal bg-signal/10 border-signal/30",
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Shapes the local deterministic fallback into the same result object the
// real Gemini call returns, so the render below never has to branch on
// where the data came from — only on whether the extra fields are present.
function localResultToUnified(local, p) {
  const copy = p.results[local.key];
  return {
    identified: true,
    name: copy.name,
    severity: local.severity,
    confidence: local.confidence,
    description: copy.symptoms,
    remedy: copy.remedy,
    detailedAnalysis: "",
    symptoms: [],
    diseaseType: "", affectedParts: "", spreadMethod: "", favorableConditions: "",
    recommendations: [], preventionTips: [],
  };
}

export default function PestUpload() {
  const { t } = useLanguage();
  const p = t.pestAI;
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [aiPowered, setAiPowered] = useState(false);

  async function handleFile(file) {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setAiPowered(false);
    setAnalyzing(true);

    if (hasGeminiKey) {
      try {
        const base64 = await fileToBase64(file);
        const geminiResult = await diagnosePestImageWithGemini(base64);
        setResult(geminiResult);
        setAiPowered(true);
      } catch (e) {
        console.warn("Gemini pest analysis failed, falling back to local simulation:", e.message);
        setResult(localResultToUnified(diagnoseFromFile(file), p));
      }
    } else {
      await new Promise((r) => window.setTimeout(r, 1200));
      setResult(localResultToUnified(diagnoseFromFile(file), p));
    }
    setAnalyzing(false);
  }

  function reset() {
    setPreview(null);
    setResult(null);
    setAiPowered(false);
  }

  const isUnclear = result && result.identified === false;
  const hasDeepDive = Boolean(
    result && (result.detailedAnalysis || result.symptoms?.length || result.diseaseType || result.recommendations?.length || result.preventionTips?.length)
  );

  return (
    <div>
      {!preview && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink/20 py-14 text-center transition-colors hover:border-harvest dark:border-white/20 dark:hover:border-harvest-light"
        >
          <span className="grid size-12 place-items-center rounded-full bg-harvest/10 text-harvest">
            <Upload size={20} />
          </span>
          <span className="font-semibold text-ink dark:text-white">{p.uploadCta}</span>
          <span className="max-w-xs text-sm text-ink-soft dark:text-mist/70">{p.uploadHint}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {preview && (
        <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
          <div className="sm:sticky sm:top-4 sm:self-start">
            <img src={preview} alt="" className="h-56 w-full rounded-2xl object-cover sm:h-auto" />
            {!analyzing && result && aiPowered && (
              <span className="mt-2.5 flex items-center justify-center gap-1.5 rounded-full bg-field/10 px-3 py-1.5 text-xs font-semibold text-field dark:bg-field/15 dark:text-field-light">
                <Sparkles size={12} /> {p.aiAnalyzedBadge}
              </span>
            )}
          </div>

          <div>
            {analyzing && (
              <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-black/[0.06] bg-white/60 py-10 text-center dark:border-white/10 dark:bg-white/[0.04]">
                <Loader2 className="animate-spin text-harvest" size={24} />
                <p className="text-sm font-medium text-ink dark:text-mist">{p.analyzing}</p>
              </div>
            )}

            {!analyzing && result && (
              <GlassCard className="max-h-[70vh] overflow-y-auto p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-ink dark:text-white">
                    {isUnclear ? p.unclearTitle : result.name}
                  </h3>
                  <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${SEVERITY_TONE[result.severity]}`}>
                    {result.severity === "none" ? <ShieldCheck size={13} /> : <AlertTriangle size={13} />}
                    {p.severityLabels[result.severity]}
                  </span>
                </div>

                {result.description && <p className="text-sm text-ink-soft dark:text-mist/80">{result.description}</p>}

                <div className="mt-4 flex items-center gap-2 font-mono text-xs text-ink-soft dark:text-mist/60">
                  <span>{p.confidenceLabel}:</span>
                  <span className="font-semibold text-ink dark:text-mist">{result.confidence}%</span>
                </div>

                {result.remedy && (
                  <div className="mt-4 rounded-xl bg-field/10 p-3.5 text-sm text-ink dark:bg-field/15 dark:text-mist">
                    <span className="mb-1 block font-semibold text-field dark:text-field-light">{p.remedyLabel}</span>
                    {result.remedy}
                  </div>
                )}

                {hasDeepDive && (
                  <div className="mt-5 flex flex-col gap-4 border-t border-black/[0.06] pt-4 dark:border-white/10">
                    {result.detailedAnalysis && (
                      <div>
                        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-mist/60">
                          <Search size={13} className="text-harvest" /> {p.detailedAnalysisLabel}
                        </span>
                        <p className="text-sm leading-relaxed text-ink dark:text-mist">{result.detailedAnalysis}</p>
                      </div>
                    )}

                    {result.symptoms?.length > 0 && (
                      <div>
                        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-mist/60">
                          <ListChecks size={13} className="text-harvest" /> {p.symptomsLabel}
                        </span>
                        <ul className="flex flex-col gap-1">
                          {result.symptoms.map((s, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-ink dark:text-mist">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-harvest" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(result.diseaseType || result.affectedParts || result.spreadMethod || result.favorableConditions) && (
                      <div>
                        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-mist/60">
                          <Info size={13} className="text-harvest" /> {p.diseaseInfoLabel}
                        </span>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-ink/[0.03] p-3.5 text-sm dark:bg-white/[0.04]">
                          {result.diseaseType && (
                            <div>
                              <dt className="text-xs text-ink-soft dark:text-mist/60">{p.diseaseTypeLabel}</dt>
                              <dd className="font-medium text-ink dark:text-mist">{result.diseaseType}</dd>
                            </div>
                          )}
                          {result.affectedParts && (
                            <div>
                              <dt className="text-xs text-ink-soft dark:text-mist/60">{p.affectedPartsLabel}</dt>
                              <dd className="font-medium text-ink dark:text-mist">{result.affectedParts}</dd>
                            </div>
                          )}
                          {result.spreadMethod && (
                            <div className="col-span-2">
                              <dt className="text-xs text-ink-soft dark:text-mist/60">{p.spreadLabel}</dt>
                              <dd className="font-medium text-ink dark:text-mist">{result.spreadMethod}</dd>
                            </div>
                          )}
                          {result.favorableConditions && (
                            <div className="col-span-2">
                              <dt className="text-xs text-ink-soft dark:text-mist/60">{p.conditionsLabel}</dt>
                              <dd className="font-medium text-ink dark:text-mist">{result.favorableConditions}</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    )}

                    {result.recommendations?.length > 0 && (
                      <div>
                        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-mist/60">
                          <ClipboardList size={13} className="text-harvest" /> {p.recommendationsLabel}
                        </span>
                        <ul className="flex flex-col gap-1">
                          {result.recommendations.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-ink dark:text-mist">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-field" /> {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.preventionTips?.length > 0 && (
                      <div>
                        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft dark:text-mist/60">
                          <ShieldAlert size={13} className="text-harvest" /> {p.preventionLabel}
                        </span>
                        <ul className="flex flex-col gap-1">
                          {result.preventionTips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-ink dark:text-mist">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-sky" /> {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={reset}
                  className="mt-5 flex items-center gap-1.5 text-sm font-medium text-harvest hover:underline"
                >
                  <RefreshCw size={13} /> {p.uploadCta}
                </button>
              </GlassCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
