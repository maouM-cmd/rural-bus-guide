import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

// Very simple mock for nearby stops. Later this should query Supabase with geospatial index.

export type NearbyStop = {
  id: string;
  nameEn: string;
  nameJa: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
};

const MOCK_NEARBY_STOPS: NearbyStop[] = [
  {
    id: "kawaguchiko-station-1",
    nameEn: "Kawaguchiko Station Bus Stop 1",
    nameJa: "河口湖駅 1番乗り場",
    latitude: 35.5178,
    longitude: 138.7576,
    distanceMeters: 50,
  },
  {
    id: "kawaguchiko-station-2",
    nameEn: "Kawaguchiko Station Bus Stop 2",
    nameJa: "河口湖駅 2番乗り場",
    latitude: 35.5179,
    longitude: 138.758,
    distanceMeters: 80,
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

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const latStr = url.searchParams.get("lat");
  const lngStr = url.searchParams.get("lng");

  // まず Supabase が使えるか試す（将来、stops テーブルに対して近傍検索する想定）
  if (supabase && latStr && lngStr) {
    const lat = Number(latStr);
    const lng = Number(lngStr);

    try {
      // NOTE: Supabase(Postgres) の geospatial 検索例（実際には extension の有効化が必要）
      // ここではまだ実行せず、クエリ例としてコメント扱いにする。
      //
      // const { data, error } = await supabase
      //   .rpc("find_nearby_stops", { lat, lng, radius_m: 1000 });
      //
      // 将来的には上のような RPC を定義して、stops テーブルから距離付きで返す。

      console.log("[api/nearby-stops] Supabase would be queried here", { lat, lng });
    } catch (e) {
      console.error("[api/nearby-stops] Supabase query error", e);
    }
  }

  // 現時点では、まだ Supabase にデータがない前提なのでモックを返す
  const latBase = latStr ? Number(latStr) : MOCK_NEARBY_STOPS[0].latitude;
  const lngBase = lngStr ? Number(lngStr) : MOCK_NEARBY_STOPS[0].longitude;

  const stops = MOCK_NEARBY_STOPS.map((s) => {
    const dLat = (s.latitude - latBase) * 111_000;
    const dLng = (s.longitude - lngBase) * 111_000;
    const dist = Math.round(Math.sqrt(dLat * dLat + dLng * dLng));
    return { ...s, distanceMeters: dist };
  });

  return NextResponse.json({ stops });
}
