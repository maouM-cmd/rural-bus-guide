import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import type { RouteCandidate } from "@/app/page";

// Fallback mock data (HTML プロトタイプと同等の内容)
const MOCK_ROUTES: RouteCandidate[] = [
  {
    id: "kawaguchiko-iyashi-1",
    summaryEn: "Direct bus from Kawaguchiko Station to Iyashi no Sato",
    summaryJa: "河口湖駅から西湖いやしの里根場へ直行する観光バス",
    duration: "approx. 40 min",
    fare: "about 1,300 JPY (one way)",
    busNumber: "Sightseeing Bus Blue Line",
    step: {
      boardStopNameEn: "Kawaguchiko Station Bus Stop 1",
      boardStopNameJa: "河口湖駅 1番乗り場",
      boardStopMapUrl:
        "https://www.google.com/maps/search/?api=1&query=Kawaguchiko+Station+Bus+Stop+1",
      alightStopNameEn: "Iyashi no Sato bus stop",
      alightStopNameJa: "西湖いやしの里根場 バス停",
      alightStopMapUrl:
        "https://www.google.com/maps/search/?api=1&query=Iyashi+no+Sato+bus+stop",
      notes: [
        "Pay when you get off.",
        "You can use IC card or cash.",
      ],
      announceEn: "Next, Iyashi no Sato.",
      announceJa: "次は、西湖いやしの里根場です。",
    },
  },
  {
    id: "kawaguchiko-lake-view-1",
    summaryEn: "Lake Kawaguchi scenic viewpoint loop bus",
    summaryJa: "河口湖周辺の景色を巡るレトロバス（湖畔ビュー向け）",
    duration: "approx. 20–30 min",
    fare: "about 1,000 JPY (one-day pass)",
    busNumber: "Sightseeing Bus Red Line",
    step: {
      boardStopNameEn: "Kawaguchiko Station Bus Stop 2",
      boardStopNameJa: "河口湖駅 2番乗り場",
      boardStopMapUrl:
        "https://www.google.com/maps/search/?api=1&query=Kawaguchiko+Station+Bus+Stop+2",
      alightStopNameEn: "Lake View Park bus stop",
      alightStopNameJa: "湖畔公園前 バス停",
      alightStopMapUrl:
        "https://www.google.com/maps/search/?api=1&query=Lake+View+Park+bus+stop",
      notes: [
        "You can get off at several viewpoints and take the next bus.",
      ],
      announceEn: "Next, Lake View Park.",
      announceJa: "次は、湖畔公園前です。",
    },
  },
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^a-z0-9\s/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function searchRoutesFromSupabase(from: string, to: string): Promise<RouteCandidate[] | null> {
  if (!supabase) return null; // env 未設定なら Supabase は使わない

  // ここではまだ Supabase 側に実データがない前提なので、
  // 実際のクエリ例だけを書いておく（TODO: 本番データ投入後に有効化）

  // 例: routes と stops を join して候補ルートを作るイメージ
  try {
    const { data: routes, error } = await supabase
      .from("routes")
      .select("id, short_name, long_name_ja, description_ja")
      .limit(5);

    if (error || !routes) {
      console.warn("[api/routes] Supabase query error or empty", error?.message);
      return null;
    }

    // 今は Supabase の実データがまだなので、
    // 取得できてもダミーの形に変換して返すだけ
    const candidates: RouteCandidate[] = routes.map((r) => ({
      id: String(r.id),
      summaryEn: r.long_name_ja ?? "Route",
      summaryJa: r.long_name_ja ?? "路線",
      duration: "approx.",
      fare: "", // TODO: 後で timetables から算出
      busNumber: r.short_name ?? "Bus",
      step: {
        boardStopNameEn: "Bus stop (EN)",
        boardStopNameJa: "バス停（JA）",
        boardStopMapUrl: "https://www.google.com/maps",
        alightStopNameEn: "Destination stop (EN)",
        alightStopNameJa: "目的地バス停（JA）",
        alightStopMapUrl: "https://www.google.com/maps",
        notes: [],
        announceEn: "Next stop.",
        announceJa: "次は、目的地です。",
      },
    }));

    return candidates;
  } catch (e) {
    console.error("[api/routes] Supabase query threw", e);
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = normalize(searchParams.get("from") ?? "");
  const to = normalize(searchParams.get("to") ?? "");

  // まず Supabase 側を試す（将来本物データが入ったあと用）
  const supabaseResult = await searchRoutesFromSupabase(from, to);

  if (supabaseResult && supabaseResult.length > 0) {
    return NextResponse.json({ routes: supabaseResult });
  }

  // まだ Supabase にデータがない or 失敗した場合は、既存のモックでフィルタ
  let routes = MOCK_ROUTES;
  if (from || to) {
    routes = MOCK_ROUTES.filter((r) => {
      const haystack = `${r.summaryEn} ${r.summaryJa} ${r.step.boardStopNameEn} ${r.step.alightStopNameEn}`;
      const h = normalize(haystack);
      const fromOk = from ? h.includes(from) : true;
      const toOk = to ? h.includes(to) : true;
      return fromOk && toOk;
    });
  }

  return NextResponse.json({ routes });
}
