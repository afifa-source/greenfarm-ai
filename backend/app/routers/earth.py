import os
import time
from datetime import datetime, timedelta, timezone

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query

from .. import models
from ..deps import get_current_user

router = APIRouter(prefix="/earth", tags=["earth"])

CLIENT_ID = os.getenv("SENTINEL_HUB_CLIENT_ID")
CLIENT_SECRET = os.getenv("SENTINEL_HUB_CLIENT_SECRET")

TOKEN_URL = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"
STATS_URL = "https://sh.dataspace.copernicus.eu/api/v1/statistics"

# Sentinel-2 pixels are 10m; a small buffer around the pin gives the
# Statistical API a real patch of imagery to aggregate over.
BUFFER_DEG = 0.0015

EVALSCRIPT = """//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B04", "B08", "dataMask"] }],
    output: [
      { id: "ndvi", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(sample) {
  let ndvi = (sample.B08 - sample.B04) / (sample.B08 + sample.B04 + 0.0001);
  return { ndvi: [ndvi], dataMask: [sample.dataMask] };
}"""

# Cached in-process; client-credentials tokens are valid for a while and
# fetching one on every request would waste a round trip.
_token_cache = {"value": None, "expires_at": 0}


async def _get_token() -> str:
    now = time.time()
    if _token_cache["value"] and now < _token_cache["expires_at"]:
        return _token_cache["value"]

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            res = await client.post(
                TOKEN_URL,
                data={
                    "grant_type": "client_credentials",
                    "client_id": CLIENT_ID,
                    "client_secret": CLIENT_SECRET,
                },
            )
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Copernicus identity service didn't respond in time.")
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=f"Couldn't reach Copernicus identity service: {e}")

    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Copernicus auth error: {res.text[:200]}")

    data = res.json()
    _token_cache["value"] = data["access_token"]
    _token_cache["expires_at"] = now + data.get("expires_in", 300) - 30
    return _token_cache["value"]


def _vegetation_label(mean: float) -> str:
    if mean < 0.2:
        return "Bare soil / no vegetation"
    if mean < 0.4:
        return "Sparse vegetation"
    if mean < 0.6:
        return "Moderate vegetation"
    return "Dense, healthy vegetation"


@router.get("/ndvi")
async def get_ndvi(
    lat: float = Query(...),
    lon: float = Query(...),
    user: models.User = Depends(get_current_user),
):
    """Real NDVI (vegetation index) from Sentinel-2 imagery via the
    Copernicus Data Space Ecosystem's Sentinel Hub Statistical API. Averages
    the last 30 days to ride out cloud cover; if every scene in that window
    was too cloudy over this exact spot, we report hasData: false rather
    than inventing a number."""
    if not CLIENT_ID or not CLIENT_SECRET:
        raise HTTPException(status_code=503, detail="Satellite data credentials not configured on the server.")

    token = await _get_token()

    now = datetime.now(timezone.utc)
    date_from = now - timedelta(days=30)
    body = {
        "input": {
            "bounds": {
                "bbox": [lon - BUFFER_DEG, lat - BUFFER_DEG, lon + BUFFER_DEG, lat + BUFFER_DEG],
            },
            "data": [
                {
                    "type": "sentinel-2-l2a",
                    "dataFilter": {"maxCloudCoverage": 40},
                }
            ],
        },
        "aggregation": {
            "timeRange": {
                "from": date_from.strftime("%Y-%m-%dT00:00:00Z"),
                "to": now.strftime("%Y-%m-%dT23:59:59Z"),
            },
            "aggregationInterval": {"of": "P30D"},
            "evalscript": EVALSCRIPT,
            "resx": 10,
            "resy": 10,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            res = await client.post(
                STATS_URL,
                headers={"Authorization": f"Bearer {token}"},
                json=body,
            )
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Sentinel Hub didn't respond in time. Please try again.")
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=f"Couldn't reach Sentinel Hub: {e}")

    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Sentinel Hub error: {res.text[:300]}")

    data = res.json().get("data", [])
    if not data:
        return {"lat": lat, "lon": lon, "hasData": False, "source": "Copernicus Sentinel-2 (via Sentinel Hub)"}

    stats = data[0].get("outputs", {}).get("ndvi", {}).get("bands", {}).get("B0", {}).get("stats", {})
    sample_count = stats.get("sampleCount", 0)
    no_data_count = stats.get("noDataCount", 0)
    if not stats or sample_count <= no_data_count:
        return {
            "lat": lat,
            "lon": lon,
            "hasData": False,
            "source": "Copernicus Sentinel-2 (via Sentinel Hub)",
            "reason": "No cloud-free imagery over this spot in the last 30 days.",
        }

    mean = round(stats["mean"], 3)
    return {
        "lat": lat,
        "lon": lon,
        "hasData": True,
        "ndvi": mean,
        "min": round(stats.get("min", mean), 3),
        "max": round(stats.get("max", mean), 3),
        "label": _vegetation_label(mean),
        "windowDays": 30,
        "source": "Copernicus Sentinel-2 (via Sentinel Hub)",
    }
