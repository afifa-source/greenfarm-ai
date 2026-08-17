import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import { fetchLandData } from "../data/cropPlanner";
import { useAuth } from "./AuthContext";

const FieldContext = createContext(null);

export function FieldProvider({ children }) {
  const { user } = useAuth();
  const [field, setField] = useState(null); // [lat, lng] — most recently saved field
  const [fieldMeta, setFieldMeta] = useState(null); // { acres, soilType, waterSource }
  const [fields, setFields] = useState([]); // full list, backs "My Fields"
  const [hydrated, setHydrated] = useState(false);
  const [landData, setLandData] = useState(null); // real soil + NDVI + moisture for `field`
  const [landStatus, setLandStatus] = useState("idle"); // idle | loading | done | error
  const [recommendedCropKey, setRecommendedCropKey] = useState(null); // set by AddLand once it ranks crops for `field`, so every widget (Yield Prediction, Dashboard) shows the same crop as the main recommendation instead of picking its own

  useEffect(() => {
    if (!user) {
      setField(null);
      setFieldMeta(null);
      setFields([]);
      setHydrated(true);
      return;
    }
    apiFetch("/fields")
      .then((list) => {
        setFields(list);
        const latest = list[list.length - 1];
        if (latest) {
          setField([latest.lat, latest.lng]);
          setFieldMeta({ acres: latest.acres, soilType: latest.soil_type, waterSource: latest.water_source, previousCrop: latest.previous_crop });
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, [user]);

  // Real ground data (soil + NDVI + moisture) for the active field —
  // powers the Dashboard's Yield/Irrigation/Fertilizer/Carbon widgets.
  useEffect(() => {
    if (!field) {
      setLandData(null);
      setLandStatus("idle");
      setRecommendedCropKey(null);
      return;
    }
    let cancelled = false;
    setLandStatus("loading");
    fetchLandData(field[0], field[1])
      .then((data) => {
        if (!cancelled) {
          setLandData(data);
          setLandStatus("done");
        }
      })
      .catch(() => {
        if (!cancelled) setLandStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [field]);

  /** Sets the active field locally and persists it as a new row on the
   * backend in one call, so coords and soil/water meta never end up
   * out of sync from two separate writes. */
  async function saveField(coords, meta) {
    setField(coords);
    setFieldMeta(meta ?? null);
    if (!user || !coords) return;
    try {
      const created = await apiFetch("/fields", {
        method: "POST",
        body: {
          lat: coords[0],
          lng: coords[1],
          acres: meta?.acres ?? null,
          soil_type: meta?.soilType ?? null,
          water_source: meta?.waterSource ?? null,
          previous_crop: meta?.previousCrop ?? null,
          recommended_crop: meta?.recommendedCrop ?? null,
          confidence_score: meta?.confidenceScore ?? null,
          predicted_yield: meta?.predictedYield ?? null,
        },
      });
      setFields((prev) => [...prev, created]);
    } catch {
      // local state still reflects the pin even if the backend write fails
    }
  }

  async function removeField(id) {
    try {
      await apiFetch(`/fields/${id}`, { method: "DELETE" });
      setFields((prev) => prev.filter((f) => f.id !== id));
    } catch {
      // ignore — leave the list as-is if the delete failed
    }
  }

  return (
    <FieldContext.Provider value={{ field, fieldMeta, saveField, fields, removeField, hydrated, landData, landStatus, recommendedCropKey, setRecommendedCropKey }}>
      {children}
    </FieldContext.Provider>
  );
}

export function useField() {
  return useContext(FieldContext);
}
