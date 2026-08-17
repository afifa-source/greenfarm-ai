import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import { useAuth } from "./AuthContext";

const FarmersContext = createContext(null);

function toUiShape(f) {
  return {
    id: f.id,
    name: f.name,
    phone: f.phone,
    region: f.region,
    field: f.field_lat != null && f.field_lng != null ? [f.field_lat, f.field_lng] : null,
    acres: f.acres,
    waterSource: f.water_source,
    previousCrop: f.previous_crop,
  };
}

export function FarmersProvider({ children }) {
  const { user } = useAuth();
  const [farmers, setFarmers] = useState([]);

  useEffect(() => {
    if (!user || user.role !== "officer") {
      setFarmers([]);
      return;
    }
    apiFetch("/farmers")
      .then((list) => setFarmers(list.map(toUiShape)))
      .catch(() => {});
  }, [user]);

  function toApiBody({ name, phone, region, field, acres, waterSource, previousCrop }) {
    return {
      name,
      phone: phone || null,
      region: region || null,
      field_lat: field ? field[0] : null,
      field_lng: field ? field[1] : null,
      acres: acres || null,
      water_source: waterSource || null,
      previous_crop: previousCrop || null,
    };
  }

  async function addFarmer(input) {
    const created = await apiFetch("/farmers", { method: "POST", body: toApiBody(input) });
    const farmer = toUiShape(created);
    setFarmers((prev) => [...prev, farmer]);
    return farmer;
  }

  async function updateFarmer(id, input) {
    const updated = await apiFetch(`/farmers/${id}`, { method: "PUT", body: toApiBody(input) });
    const farmer = toUiShape(updated);
    setFarmers((prev) => prev.map((f) => (f.id === id ? farmer : f)));
    return farmer;
  }

  async function removeFarmer(id) {
    try {
      await apiFetch(`/farmers/${id}`, { method: "DELETE" });
      setFarmers((prev) => prev.filter((f) => f.id !== id));
    } catch {
      // ignore — leave the list as-is if the delete failed
    }
  }

  return (
    <FarmersContext.Provider value={{ farmers, addFarmer, updateFarmer, removeFarmer }}>
      {children}
    </FarmersContext.Provider>
  );
}

export function useFarmers() {
  const ctx = useContext(FarmersContext);
  if (!ctx) throw new Error("useFarmers must be used within a FarmersProvider");
  return ctx;
}
