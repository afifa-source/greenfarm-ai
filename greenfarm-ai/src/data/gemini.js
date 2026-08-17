import { apiFetch } from "../lib/api";

// Vision-AI for Pest & Disease Detection now goes through the FastAPI
// backend (see backend/app/routers/ai.py), which calls Google's Gemma
// vision model via OpenRouter's free tier server-side — the OpenRouter key
// is no longer shipped in the browser bundle. Direct Gemini API access
// stayed blocked for this account/region even across multiple projects
// (free-tier quota limit 0), so Gemma is the real, working, free stand-in;
// swap the backend's MODEL constant to a paid `google/gemini-*` slug the
// moment billing becomes an option.

export const hasGeminiKey = true;

/** Real Vision-AI diagnosis of an uploaded leaf/plant photo, generated
 * fresh per image by the backend — nothing here is hardcoded or reused
 * across uploads. */
export async function diagnosePestImageWithGemini(base64DataUrl) {
  return apiFetch("/ai/pest-diagnosis", {
    method: "POST",
    body: { image_base64: base64DataUrl },
  });
}
