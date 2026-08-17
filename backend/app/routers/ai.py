import json
import os

import httpx
from fastapi import APIRouter, Depends, HTTPException

from .. import models, schemas
from ..deps import get_current_user

router = APIRouter(prefix="/ai", tags=["ai"])

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
VISION_MODEL = "google/gemma-4-26b-a4b-it:free"


@router.post("/crop-reasoning")
async def crop_reasoning(payload: schemas.CropReasoningRequest, user: models.User = Depends(get_current_user)):
    if not GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="Groq API key not configured on the server.")

    prompt = (
        f"You are an agricultural advisor AI. A farmer's field shows: crop candidate = {payload.crop_name}, "
        f"current temperature = {payload.temp}°C, this week's rainfall = {payload.rain}mm, "
        f"land moisture signature = {payload.moisture}%, market price change (7-day) = {payload.change}%, "
        f"market signal = {payload.risk_label}. In ONE short, plain-language sentence (max 32 words, no preamble, "
        f"no markdown), explain why {payload.crop_name} is a strong fit for this farmer's field this season, "
        f"naturally referencing the weather and market signals."
    )

    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(
            GROQ_URL,
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {GROQ_API_KEY}"},
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.4,
                "max_tokens": 300,
            },
        )
    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Groq error: {res.text[:200]}")

    data = res.json()
    text = data["choices"][0]["message"]["content"].strip().strip('"')
    return {"reasoning": text}


@router.post("/field-recommendation")
async def field_recommendation(payload: schemas.FieldRecommendationRequest, user: models.User = Depends(get_current_user)):
    if not GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="Groq API key not configured on the server.")

    rotation_line = (
        f"Last season this field grew {payload.previous_crop} — factor crop rotation into your reasoning "
        f"(avoiding back-to-back repeats protects soil health and reduces disease/pest carryover) if relevant.\n"
        if payload.previous_crop else ""
    )
    prompt = (
        f"You are an agricultural advisor AI analyzing a farmer's field.\n"
        f"Field data: location = {payload.lat:.3f}, {payload.lon:.3f}, size = {payload.acres} acres, "
        f"soil type = {payload.soil_type}, water source = {payload.water_source}.\n"
        f"Live signals: current temperature = {payload.temp}°C, this week's rainfall = {payload.rain}mm, "
        f"land moisture signature = {payload.moisture}%, top-ranked crop candidate = {payload.crop_name} "
        f"(computed fit score {payload.confidence_pct}%), market price change (7-day) = {payload.change}%, "
        f"market signal = {payload.risk_label}.\n"
        f"{rotation_line}"
        f"Return ONLY strict JSON, no markdown fences, in exactly this shape:\n"
        f'{{"recommendedCrop": "{payload.crop_name}", "confidenceScore": <integer 0-100, close to '
        f"{payload.confidence_pct} but you may adjust slightly based on soil/water fit>, "
        f'"reasoning": "<one plain-language sentence, max 32 words, naturally referencing the weather/soil/market signals>", '
        f'"bestPlantingWindow": "<short phrase, e.g. \'Next 2-3 weeks\' or a month range, grounded in the current season>"}}'
    )

    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(
            GROQ_URL,
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {GROQ_API_KEY}"},
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.4,
                "max_tokens": 300,
                "response_format": {"type": "json_object"},
            },
        )
    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Groq error: {res.text[:200]}")

    data = res.json()
    text = data["choices"][0]["message"]["content"]
    cleaned = text.replace("```json", "").replace("```", "").strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        raise HTTPException(status_code=502, detail="AI returned an unparseable response.")

    confidence = parsed.get("confidenceScore", payload.confidence_pct)
    try:
        confidence = max(0, min(100, round(float(confidence))))
    except (TypeError, ValueError):
        confidence = payload.confidence_pct

    return {
        "recommendedCrop": str(parsed.get("recommendedCrop") or payload.crop_name),
        "confidenceScore": confidence,
        "reasoning": str(parsed.get("reasoning") or "").strip(),
        "bestPlantingWindow": str(parsed.get("bestPlantingWindow") or "").strip(),
    }


PEST_PROMPT = """You are an expert plant pathologist AI analyzing a photo of a crop leaf/plant uploaded by a farmer.

Carefully examine the image for any visible signs of disease, pest damage, nutrient deficiency, or confirm the plant looks healthy. Base every field below strictly on what is actually visible in THIS image — never reuse a generic or previous answer.

Respond with STRICT JSON only, no markdown fences, in exactly this shape:
{
  "identified": <true if you can identify a specific condition (including "healthy"), false only if the image is too unclear, too zoomed out, or not a plant to assess confidently>,
  "name": "<short name of the disease/pest/condition, or 'Healthy Plant' if no issue found>",
  "severity": "<one of exactly: none, low, moderate, high>",
  "confidence": <integer 0-100>,
  "description": "<one plain-language sentence summarizing the condition>",
  "remedy": "<one sentence recommended remedy, or 'No treatment needed' if healthy>",
  "detailedAnalysis": "<2-3 sentences explaining specifically what visual characteristics in THIS image — colors, spot patterns, texture, leaf shape, discoloration location, etc. — led to this diagnosis>",
  "symptoms": ["<symptom actually visible in this image>"],
  "diseaseType": "<e.g. Fungal, Bacterial, Viral, Pest infestation, Nutrient deficiency, or 'N/A' if healthy>",
  "affectedParts": "<plant parts showing symptoms>",
  "spreadMethod": "<brief explanation of how this specific condition typically spreads>",
  "favorableConditions": "<brief explanation of environmental conditions that favor this condition>",
  "recommendations": ["<3-5 practical actions covering immediate action, treatment, airflow/environment, and monitoring>"],
  "preventionTips": ["<3-4 disease-specific prevention tips>"]
}

Only include symptoms that genuinely appear present in the image — do not pad the list. If you cannot confidently assess the image, set "identified" to false, "name" to "Unable to identify", "severity" to "none", "confidence" to a low honest number, still fill "detailedAnalysis" explaining why the image couldn't be assessed, and give general "recommendations" for getting a clearer photo. Leave arrays empty rather than inventing content in that case."""


@router.post("/pest-diagnosis")
async def pest_diagnosis(payload: schemas.PestDiagnosisRequest, user: models.User = Depends(get_current_user)):
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=503, detail="OpenRouter API key not configured on the server.")

    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(
            OPENROUTER_URL,
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {OPENROUTER_API_KEY}"},
            json={
                "model": VISION_MODEL,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": PEST_PROMPT},
                            {"type": "image_url", "image_url": {"url": payload.image_base64}},
                        ],
                    }
                ],
            },
        )
    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Vision AI error: {res.text[:300]}")

    data = res.json()
    text = data["choices"][0]["message"]["content"]
    cleaned = text.replace("```json", "").replace("```", "").strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        raise HTTPException(status_code=502, detail="Vision AI returned an unparseable response.")
    return parsed
