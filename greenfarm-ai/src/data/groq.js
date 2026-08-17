import { apiFetch } from "../lib/api";

// Text-AI calls now go through the FastAPI backend (see backend/app/routers/ai.py),
// which holds the real Groq key server-side — it's no longer shipped in the
// browser bundle. Function names/shapes are unchanged so existing callers
// (CropPlanner.jsx, AddLand.jsx) didn't need to change.

/** Real AI-generated plain-language reasoning for the crop recommendation,
 * grounded in the actual computed weather/land/market signals. */
export async function generateCropReasoning({ cropName, temp, rain, moisture, change, riskLabel }) {
  const data = await apiFetch("/ai/crop-reasoning", {
    method: "POST",
    body: { crop_name: cropName, temp, rain, moisture, change, risk_label: riskLabel },
  });
  return data.reasoning;
}

/** Structured field recommendation — same "3-signal fusion" data the local
 * ranking already computed (weather + land + market), handed to the backend
 * to turn into a decision object instead of us hand-writing the sentence.
 * Returns { recommendedCrop, confidenceScore, reasoning, bestPlantingWindow }. */
export async function generateFieldRecommendation({ lat, lon, acres, soilType, waterSource, cropName, confidencePct, temp, rain, moisture, change, riskLabel, previousCrop }) {
  return apiFetch("/ai/field-recommendation", {
    method: "POST",
    body: {
      lat, lon, acres, soil_type: soilType, water_source: waterSource,
      crop_name: cropName, confidence_pct: confidencePct,
      temp, rain, moisture, change, risk_label: riskLabel,
      previous_crop: previousCrop || null,
    },
  });
}

// Always attempt the real backend call; consumers fall back to their local
// template on failure (backend unreachable, etc.) exactly as before.
export const hasGroqKey = true;
