"use client";

// Minimal stop detail stub component.
// Later this can be used on a dedicated page like /stops/[id].

export function StopDetailStub() {
  return (
    <section style={{ marginTop: 16 }}>
      <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>Stop detail (demo)</div>
      <div style={{ fontSize: "0.72rem", color: "#9ca3af", marginBottom: 4 }}>
        This is a placeholder section to show what a stop detail screen might
        include.
      </div>
      <ul
        style={{
          fontSize: "0.78rem",
          color: "#4b5563",
          paddingLeft: 16,
          margin: 0,
        }}
      >
        <li>Bus stop name in multiple languages.</li>
        <li>Landmark description (how to find the stop).</li>
        <li>Small photo gallery from users.</li>
        <li>Recent reviews / status reports (crowded, delay, closed, etc.).</li>
      </ul>
    </section>
  );
}
