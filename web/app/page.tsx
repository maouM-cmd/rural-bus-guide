"use client";

import { useEffect, useState } from "react";
import { NearbyStopsSection } from "./components/NearbyStopsSection";
import { StopDetailStub } from "./components/StopDetailStub";

// Types matching the mock API
export type RouteStep = {
  boardStopNameEn: string;
  boardStopNameJa: string;
  boardStopMapUrl: string;
  alightStopNameEn: string;
  alightStopNameJa: string;
  alightStopMapUrl: string;
  notes: string[];
  announceEn: string;
  announceJa: string;
};

export type RouteCandidate = {
  id: string;
  summaryEn: string;
  summaryJa: string;
  duration: string;
  fare: string;
  busNumber: string;
  step: RouteStep;
};

const PRESETS = [
  { id: "kawaguchiko-iyashi", from: "Kawaguchiko Station", to: "Iyashi no Sato" },
  { id: "kawaguchiko-lake", from: "Kawaguchiko Station", to: "Lake viewpoint" },
  { id: "station-hotel", from: "Station", to: "Hotel / Onsen" },
];

const LANGS = ["en", "ja", "zh", "ko"] as const;
export type UiLang = (typeof LANGS)[number];

const TEXT: Record<
  UiLang,
  {
    title: string;
    subtitle: string;
    fromLabel: string;
    fromPlaceholder: string;
    toLabel: string;
    toPlaceholder: string;
    searchBtn: string;
    presetsTitle: string;
    presetsSub: string;
    routesTitle: string;
    empty: string;
  }
> = {
  en: {
    title: "Rural Bus Guide",
    subtitle:
      "Find bus stops and routes in Japan's countryside. This is the Next.js prototype.",
    fromLabel: "From (your current area)",
    fromPlaceholder: "e.g. Kawaguchiko Station",
    toLabel: "To (destination)",
    toPlaceholder: "e.g. Iyashi no Sato",
    searchBtn: "Search bus routes",
    presetsTitle: "Quick examples",
    presetsSub: "Tap to fill the form.",
    routesTitle: "Suggested routes",
    empty:
      'No route found in this demo data. Try: From "Kawaguchiko Station" / To "Iyashi no Sato".',
  },
  ja: {
    title: "Rural Bus Guide",
    subtitle:
      "日本の地方・田舎エリアでどのバスに乗ればよいかを案内する Next.js 版デモです。",
    fromLabel: "出発地（今いる場所）",
    fromPlaceholder: "例: Kawaguchiko Station",
    toLabel: "目的地",
    toPlaceholder: "例: Iyashi no Sato",
    searchBtn: "バスルートを検索",
    presetsTitle: "よくあるシチュエーション",
    presetsSub: "タップすると入力欄が自動で埋まります。",
    routesTitle: "候補ルート",
    empty:
      'このデモデータでは該当ルートが見つかりませんでした。From に "Kawaguchiko Station"、To に "Iyashi no Sato" を試してください。',
  },
  zh: {
    title: "日本乡村巴士向导",
    subtitle: "这是使用 Next.js 构建的演示版本，帮助在日本乡村寻找巴士路线。",
    fromLabel: "出发地",
    fromPlaceholder: "例如：Kawaguchiko Station",
    toLabel: "目的地",
    toPlaceholder: "例如：Iyashi no Sato",
    searchBtn: "搜索巴士路线",
    presetsTitle: "常见情境",
    presetsSub: "点一下即可自动填写。",
    routesTitle: "推荐路线",
    empty:
      '示例数据中没有找到路线。可以尝试：From "Kawaguchiko Station" / To "Iyashi no Sato"。',
  },
  ko: {
    title: "일본 시골 버스 가이드",
    subtitle:
      "Next.js 로 만든 데모 버전입니다. 일본 지방 버스 노선을 찾는 데 도움을 줍니다.",
    fromLabel: "출발지",
    fromPlaceholder: "예: Kawaguchiko Station",
    toLabel: "도착지",
    toPlaceholder: "예: Iyashi no Sato",
    searchBtn: "버스 경로 검색",
    presetsTitle: "자주 있는 상황",
    presetsSub: "탭하면 입력란이 채워집니다.",
    routesTitle: "추천 경로",
    empty:
      '이 데모 데이터에서는 경로를 찾지 못했습니다. From "Kawaguchiko Station" / To "Iyashi no Sato" 를 시도해 보세요.',
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<UiLang>("en");
  const [from, setFrom] = useState("Kawaguchiko Station");
  const [to, setTo] = useState("Iyashi no Sato");
  const [routes, setRoutes] = useState<RouteCandidate[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TEXT[lang];

  async function search() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ from, to });
      const res = await fetch(`/api/routes?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as { routes: RouteCandidate[] };
      setRoutes(data.routes);
    } catch (e: any) {
      console.error(e);
      setError("Failed to fetch routes.");
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // initial demo search
    void search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePreset = (p: { from: string; to: string }) => {
    setFrom(p.from);
    setTo(p.to);
    void search();
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        padding: "16px",
        background: "#f3f4f6",
      }}
    >
      <div
        style={{
          maxWidth: 480,
          width: "100%",
          background: "#ffffff",
          borderRadius: 18,
          boxShadow: "0 10px 30px rgba(15,23,42,0.1)",
          padding: 16,
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {/* header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            marginBottom: 8,
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.2rem", margin: 0 }}>{t.title}</h1>
            <p
              style={{
                fontSize: "0.8rem",
                color: "#6b7280",
                margin: 0,
                marginTop: 2,
              }}
            >
              {t.subtitle}
            </p>
          </div>
          <div
            style={{
              display: "inline-flex",
              padding: 2,
              borderRadius: 999,
              background: "#e5e7eb",
              gap: 2,
            }}
          >
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                style={{
                  fontSize: "0.7rem",
                  padding: "3px 7px",
                  minWidth: 34,
                  borderRadius: 999,
                  border: "none",
                  cursor: "pointer",
                  background: l === lang ? "#2563eb" : "transparent",
                  color: l === lang ? "#f9fafb" : "#4b5563",
                }}
              >
                {l === "en" && "EN"}
                {l === "ja" && "日本語"}
                {l === "zh" && "中文"}
                {l === "ko" && "한국어"}
              </button>
            ))}
          </div>
        </div>

        {/* form */}
        <div style={{ marginBottom: 10 }}>
          <label
            htmlFor="from"
            style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}
          >
            {t.fromLabel}
          </label>
          <input
            id="from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder={t.fromPlaceholder}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              background: "#f9fafb",
              fontSize: "0.9rem",
            }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label
            htmlFor="to"
            style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}
          >
            {t.toLabel}
          </label>
          <input
            id="to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder={t.toPlaceholder}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              background: "#f9fafb",
              fontSize: "0.9rem",
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => void search()}
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: 999,
            border: "none",
            background: "linear-gradient(90deg,#2563eb,#38bdf8)",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "0.95rem",
            cursor: loading ? "default" : "pointer",
            opacity: loading ? 0.7 : 1,
            marginBottom: 8,
          }}
        >
          {loading ? "Searching..." : t.searchBtn}
        </button>

        {/* presets */}
        <div style={{ fontSize: "0.85rem", fontWeight: 600, marginTop: 10 }}>
          {t.presetsTitle}
        </div>
        <div style={{ fontSize: "0.72rem", color: "#9ca3af", marginBottom: 4 }}>
          {t.presetsSub}
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginBottom: 8,
          }}
        >
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePreset(p)}
              style={{
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                background: "#f9fafb",
                padding: "4px 8px",
                fontSize: "0.72rem",
                cursor: "pointer",
              }}
            >
              {p.from} → {p.to}
            </button>
          ))}
        </div>

        {/* routes */}
        <div style={{ fontSize: "0.85rem", fontWeight: 600, marginTop: 10 }}>
          {t.routesTitle}
        </div>
        {error && (
          <div style={{ fontSize: "0.75rem", color: "#b91c1c", marginTop: 4 }}>
            {error}
          </div>
        )}
        <div style={{ marginTop: 4 }}>
          {routes == null || routes.length === 0 ? (
            <div style={{ fontSize: "0.78rem", color: "#9ca3af" }}>{t.empty}</div>
          ) : (
            routes.map((r) => (
              <div
                key={r.id}
                style={{
                  marginTop: 6,
                  padding: 10,
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 600,
                    }}
                  >
                    {lang === "ja" ? r.summaryJa : r.summaryEn}
                  </div>
                  <div
                    style={{
                      fontSize: "0.76rem",
                      color: "#6b7280",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.duration}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "0.76rem",
                    color: "#4b5563",
                    marginTop: 4,
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      padding: "2px 7px",
                      borderRadius: 999,
                      background: "#eef2ff",
                      border: "1px solid #e5e7eb",
                      fontSize: "0.7rem",
                      marginRight: 4,
                    }}
                  >
                    {r.busNumber}
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      padding: "2px 7px",
                      borderRadius: 999,
                      background: "#eef2ff",
                      border: "1px solid #e5e7eb",
                      fontSize: "0.7rem",
                    }}
                  >
                    {r.fare}
                  </span>
                </div>
                <div style={{ fontSize: "0.76rem", marginTop: 4 }}>
                  <div style={{ color: "#6b7280" }}>Board at:</div>
                  <div style={{ fontWeight: 600 }}>{r.step.boardStopNameEn}</div>
                  <div style={{ color: "#6b7280" }}>{r.step.boardStopNameJa}</div>
                  <a
                    href={r.step.boardStopMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      gap: 4,
                      fontSize: "0.7rem",
                      color: "#2563eb",
                      marginTop: 2,
                    }}
                  >
                    🔗 Open in Google Maps
                  </a>
                </div>
                <div style={{ fontSize: "0.76rem", marginTop: 4 }}>
                  <div style={{ color: "#6b7280" }}>Get off at:</div>
                  <div style={{ fontWeight: 600 }}>{r.step.alightStopNameEn}</div>
                  <div style={{ color: "#6b7280" }}>{r.step.alightStopNameJa}</div>
                  <a
                    href={r.step.alightStopMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      gap: 4,
                      fontSize: "0.7rem",
                      color: "#2563eb",
                      marginTop: 2,
                    }}
                  >
                    🔗 Open in Google Maps
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        <NearbyStopsSection />
        <StopDetailStub />
      </div>
    </main>
  );
}
