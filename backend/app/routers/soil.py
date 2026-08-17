import asyncio

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query

from .. import models
from ..deps import get_current_user

router = APIRouter(prefix="/soil", tags=["soil"])

SOILGRIDS_URL = "https://rest.isric.org/soilgrids/v2.0/properties/query"

# property name -> (SoilGrids id, conversion divisor to reach the target unit, target unit label)
PROPERTIES = {
    "ph": ("phh2o", 10, "pH"),                 # mapped as pH*10
    "nitrogen": ("nitrogen", 100, "g/kg"),      # mapped as cg/kg
    "organicCarbon": ("soc", 10, "g/kg"),       # mapped as dg/kg
    "sand": ("sand", 10, "%"),
    "silt": ("silt", 10, "%"),
    "clay": ("clay", 10, "%"),
}

# SoilGrids' 250m raster reports no-data on the exact pixel a pin lands on
# fairly often — usually because that pixel (and the built-up area around
# it) is urban/water, which the model excludes even though real farmland a
# few km out has full coverage. A large Pakistani city's built-up footprint
# can run 5+ km across, so the fallback ring has to reach that far. Every
# value returned is still a genuine ISRIC pixel, never an invented number.
RING_OFFSETS_DEG = [
    (0.05, 0), (-0.05, 0), (0, 0.05), (0, -0.05),
]


def _parse_layers(data: dict):
    layers = {layer["name"]: layer for layer in data.get("properties", {}).get("layers", [])}
    result = {}
    any_available = False
    for key, (sg_id, divisor, unit) in PROPERTIES.items():
        raw = layers.get(sg_id, {}).get("depths", [{}])[0].get("values", {}).get("mean")
        if raw is None:
            result[key] = {"available": False, "value": None, "unit": unit}
        else:
            result[key] = {"available": True, "value": round(raw / divisor, 2), "unit": unit}
            any_available = True
    return result, any_available


async def _query(client: httpx.AsyncClient, lat: float, lon: float, sg_properties: list[str]):
    params = [("lon", lon), ("lat", lat)]
    for sg_id in sg_properties:
        params.append(("property", sg_id))
    params += [("depth", "0-5cm"), ("value", "mean")]
    res = await client.get(SOILGRIDS_URL, params=params)
    if res.status_code != 200:
        raise HTTPException(status_code=502, detail=f"SoilGrids error: {res.text[:200]}")
    return res.json()


ALL_SG_IDS = [sg_id for sg_id, _, _ in PROPERTIES.values()]

# ISRIC's REST query API (rest.isric.org) and its WMS map service
# (maps.isric.org) serve the same underlying rasters but run as independent
# deployments — when the REST API is down/erroring, the WMS one is often
# still up. We read the exact pixel value off it via GetFeatureInfo as a
# fallback, so a REST outage doesn't take down real soil data entirely.
WMS_URL = "https://maps.isric.org/mapserv"


async def _query_wms_property(client: httpx.AsyncClient, lat: float, lon: float, sg_id: str):
    d = 0.01
    layer = f"{sg_id}_0-5cm_mean"
    params = {
        "map": f"/map/{sg_id}.map",
        "SERVICE": "WMS",
        "VERSION": "1.3.0",
        "REQUEST": "GetFeatureInfo",
        "LAYERS": layer,
        "QUERY_LAYERS": layer,
        "CRS": "EPSG:4326",
        "BBOX": f"{lat - d},{lon - d},{lat + d},{lon + d}",
        "WIDTH": "101",
        "HEIGHT": "101",
        "I": "50",
        "J": "50",
        "INFO_FORMAT": "application/geo+json",
        "STYLES": "",
    }
    for attempt in range(2):
        try:
            res = await client.get(WMS_URL, params=params)
        except httpx.RequestError:
            continue  # transient blip on one of the 6 parallel calls — retry once
        if res.status_code != 200:
            return None
        features = res.json().get("features", [])
        if not features:
            return None
        return features[0]["properties"].get("pixel_value")
    return None


async def _query_wms_all(client: httpx.AsyncClient, lat: float, lon: float):
    tasks = [_query_wms_property(client, lat, lon, sg_id) for sg_id in ALL_SG_IDS]
    values = await asyncio.gather(*tasks, return_exceptions=True)
    result, any_available = {}, False
    for (key, (sg_id, divisor, unit)), val in zip(PROPERTIES.items(), values):
        if isinstance(val, Exception) or val is None:
            result[key] = {"available": False, "value": None, "unit": unit}
        else:
            result[key] = {"available": True, "value": round(val / divisor, 2), "unit": unit}
            any_available = True
    return result, any_available

# Soil composition doesn't change day to day, and ISRIC's free API is slow
# (often 5-25s per request) — cache by a ~1km grid cell so repeat/nearby
# pins for the same area come back instantly instead of re-querying.
_CACHE: dict[tuple[float, float], dict] = {}


@router.get("")
async def get_soil(
    lat: float = Query(...),
    lon: float = Query(...),
    user: models.User = Depends(get_current_user),
):
    """Real soil properties from ISRIC SoilGrids (free, no key, global 250m
    resolution). If the exact pinned pixel has no reading (often because
    it's built-up/urban), we cheaply probe a real ring of nearby points
    (single-property, so it stays fast) and fetch full data for whichever
    one actually has coverage. Every value returned is a genuine ISRIC
    pixel, never invented."""
    cache_key = (round(lat, 2), round(lon, 2))
    cached = _CACHE.get(cache_key)
    if cached:
        return {**cached, "lat": lat, "lon": lon}

    source = "ISRIC SoilGrids"
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            approx_km = None
            try:
                data = await _query(client, lat, lon, ALL_SG_IDS)
                result, any_available = _parse_layers(data)

                if not any_available:
                    # Cheap single-property probes to find a real nearby pixel fast.
                    probe_tasks = [_query(client, lat + dlat, lon + dlon, ["phh2o"]) for dlat, dlon in RING_OFFSETS_DEG]
                    probe_results = await asyncio.gather(*probe_tasks, return_exceptions=True)

                    winner = None
                    for (dlat, dlon), resp in zip(RING_OFFSETS_DEG, probe_results):
                        if isinstance(resp, Exception):
                            continue
                        _, has_probe_data = _parse_layers(resp)
                        if has_probe_data:
                            winner = (dlat, dlon)
                            break

                    if winner:
                        dlat, dlon = winner
                        try:
                            full_data = await _query(client, lat + dlat, lon + dlon, ALL_SG_IDS)
                            result, any_available = _parse_layers(full_data)
                            approx_km = round(((dlat * 111) ** 2 + (dlon * 111 * 0.85) ** 2) ** 0.5, 1)
                        except HTTPException:
                            pass  # keep the honest "no data" result below
            except HTTPException:
                # REST query API errored (e.g. an outage) — ISRIC's WMS map
                # service serves the same rasters through an independent
                # deployment, so try that before giving up.
                result, any_available = await _query_wms_all(client, lat, lon)
                source = "ISRIC SoilGrids (WMS)"

                if not any_available:
                    for dlat, dlon in RING_OFFSETS_DEG:
                        result, any_available = await _query_wms_all(client, lat + dlat, lon + dlon)
                        if any_available:
                            approx_km = round(((dlat * 111) ** 2 + (dlon * 111 * 0.85) ** 2) ** 0.5, 1)
                            break
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="SoilGrids didn't respond in time. Please try again.")
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=f"Couldn't reach SoilGrids: {e}")

    payload = {
        "lat": lat,
        "lon": lon,
        "hasAnyData": any_available,
        "properties": result,
        "source": source,
        "approxDistanceKm": approx_km,
    }
    # Only cache real hits. Caching a "no data" result is dangerous — a
    # transient network blip on the handful of parallel WMS calls can
    # produce a false negative, and that would otherwise get stuck in the
    # cache forever for that grid cell.
    if any_available:
        _CACHE[cache_key] = payload
    return payload
