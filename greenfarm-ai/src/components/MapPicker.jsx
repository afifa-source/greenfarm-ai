import React, { useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { MapPin, Search, Loader2, Check, Locate } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import Button from "./ui/Button";

const DEFAULT_CENTER = [31.5204, 74.3587]; // Lahore, PK — same reference point used in the hero

const pinIcon = L.divIcon({
  className: "",
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c4791f;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

function ClickCapture({ onPick }) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function FlyTo({ point, zoom }) {
  const map = useMap();
  React.useEffect(() => {
    map.flyTo(point, zoom ?? map.getZoom(), { duration: 0.8 });
  }, [point, zoom, map]);
  return null;
}

// Leaflet reads its container's size once at mount. When the map is rendered
// inside something that's still animating open (e.g. a modal), it can
// capture a wrong/zero size, which then makes flyTo()/setView() land in the
// wrong visual spot even though the coordinates themselves are correct.
// Re-measuring shortly after mount (and once more after the modal's open
// transition finishes) fixes that without needing to know the map's context.
function MapReady() {
  const map = useMap();
  React.useEffect(() => {
    const t1 = window.setTimeout(() => map.invalidateSize(), 50);
    const t2 = window.setTimeout(() => map.invalidateSize(), 350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [map]);
  return null;
}

export default function MapPicker({ onConfirm }) {
  const { t } = useLanguage();
  const [point, setPoint] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [query, setQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState("idle"); // idle | loading | error
  const [confirmState, setConfirmState] = useState("idle"); // idle | confirming | confirmed
  const [locateStatus, setLocateStatus] = useState("idle"); // idle | loading | error
  const abortRef = useRef(null);
  const m = t.map;

  const latLon = useMemo(
    () => (point ? `${point[0].toFixed(4)}°, ${point[1].toFixed(4)}°` : m.noSelection),
    [point, m.noSelection]
  );

  function pick(coords) {
    setPoint(coords);
  }

  async function handleSearch(e) {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSearchStatus("loading");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&q=${encodeURIComponent(q)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error("search-failed");
      const results = await res.json();
      if (!results.length) {
        setSearchStatus("error");
        return;
      }
      const coords = [Number(results[0].lat), Number(results[0].lon)];
      setPoint(coords);
      setFlyTarget({ point: coords, zoom: 14, key: Date.now() });
      setSearchStatus("idle");
    } catch {
      if (!controller.signal.aborted) setSearchStatus("error");
    }
  }

  function handleLocate() {
    if (!navigator.geolocation) {
      setLocateStatus("error");
      return;
    }
    setLocateStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setPoint(coords);
        setFlyTarget({ point: coords, zoom: 16, key: Date.now() });
        setLocateStatus("idle");
      },
      () => setLocateStatus("error"),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function handleConfirmClick() {
    if (confirmState !== "idle" || !point) return;
    setConfirmState("confirming");
    window.setTimeout(() => {
      setConfirmState("confirmed");
      onConfirm?.(point);
      window.setTimeout(() => setConfirmState("idle"), 1000);
    }, 450);
  }

  return (
    <div>
      {/* A plain div, not a <form> — MapPicker gets embedded inside other
          forms (e.g. Officer's "Add a Farmer" modal), and nested <form>
          elements are invalid HTML: the browser silently breaks them,
          which made this "submit" fire the OUTER form and close the modal
          instead of running the search. */}
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft dark:text-mist/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (searchStatus === "error") setSearchStatus("idle"); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleSearch(); } }}
            placeholder={m.searchPlaceholder}
            className="w-full rounded-lg border border-ink/15 bg-canvas py-2.5 pl-9 pr-3 text-[14px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
          />
        </div>
        <Button type="button" size="sm" variant="subtle" onClick={() => handleSearch()} disabled={searchStatus === "loading" || !query.trim()}>
          {searchStatus === "loading" ? <Loader2 size={15} className="animate-spin" /> : m.searchCta}
        </Button>
      </div>

      <Button
        type="button"
        size="sm"
        variant="subtle"
        onClick={handleLocate}
        disabled={locateStatus === "loading"}
        className="mb-3 w-full justify-center"
      >
        {locateStatus === "loading" ? (
          <><Loader2 size={15} className="animate-spin" /> {m.locating}</>
        ) : (
          <><Locate size={15} /> {m.locateCta}</>
        )}
      </Button>
      {searchStatus === "error" && (
        <p className="mb-3 text-xs text-signal">{m.searchNoResults}</p>
      )}
      {locateStatus === "error" && (
        <p className="mb-3 text-xs text-signal">{m.locateError}</p>
      )}

      <div className="h-72 w-full overflow-hidden rounded-2xl border border-black/10 dark:border-white/10">
        <MapContainer center={DEFAULT_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {point && <Marker position={point} icon={pinIcon} />}
          <ClickCapture onPick={pick} />
          <MapReady />
          {flyTarget && <FlyTo key={flyTarget.key} point={flyTarget.point} zoom={flyTarget.zoom} />}
        </MapContainer>
      </div>
      <p className="mt-3 text-sm text-ink-soft dark:text-mist/70">{m.instructions}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-sm text-ink dark:text-mist">
          <MapPin size={15} className="text-harvest" />
          <span>{m.selectedLabel}:</span>
          <span className="font-semibold">{latLon}</span>
        </div>
        <Button
          size="sm"
          onClick={handleConfirmClick}
          disabled={confirmState !== "idle" || !point}
          className={confirmState === "confirmed" ? "!bg-field !from-field !to-field" : ""}
        >
          {confirmState === "confirming" ? (
            <><Loader2 size={15} className="animate-spin" /> {m.confirming}</>
          ) : confirmState === "confirmed" ? (
            <><Check size={15} /> {m.confirmed}</>
          ) : (
            m.confirmCta
          )}
        </Button>
      </div>
    </div>
  );
}
