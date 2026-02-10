"use client";

import { useState } from "react";

import type { NearbyStop } from "@/app/api/nearby-stops/route";

export function NearbyStopsSection() {
  const [stops, setStops] = useState<NearbyStop[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchNearby() {
    setLoading(true);
    setError(null);
    try {
      // In the future we will call navigator.geolocation; for now we just hit the API without params.
      const res = await fetch("/api/nearby-stops");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { stops: NearbyStop[] };
      setStops(data.stops);
    } catch (e) {
      console.error(e);
      setError("Failed to load nearby stops.");
      setStops([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ marginTop: 16 }}>
      <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>Nearby bus stops</div>
      <div style={{ fontSize: "0.72rem", color: "#9ca3af", marginBottom: 6 }}>
        (GPS not used yet) This demo button will show example nearby stops.
      </div>
      <button
        type="button"
        onClick={() => void fetchNearby()}
        disabled={loading}
        style={{
          padding: "6px 10px",
          borderRadius: 999,
          border: "1px solid #e5e7eb",
          background: "#f9fafb",
          fontSize: "0.78rem",
          cursor: loading ? "default" : "pointer",
        }}
      >
        {loading ? "Loading..." : "Show nearby stops (demo)"}
      </button>
      {error && (
        <div style={{ fontSize: "0.75rem", color: "#b91c1c", marginTop: 4 }}>
          {error}
        </div>
      )}
      <div style={{ marginTop: 6 }}>
        {stops && stops.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              fontSize: "0.78rem",
            }}
          >
            {stops.map((s) => (
              <li
                key={s.id}
                style={{
                  padding: 6,
                  borderRadius: 10,
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                  marginBottom: 4,
                }}
              >
                <div style={{ fontWeight: 600 }}>{s.nameEn}</div>
                <div style={{ color: "#6b7280" }}>{s.nameJa}</div>
                <div style={{ fontSize: "0.7rem", color: "#9ca3af", marginTop: 2 }}>
                  ~{s.distanceMeters} m from your location (demo)
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
