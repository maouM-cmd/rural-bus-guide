// scripts/import-gtfs.ts
//
// Rough skeleton for importing a GTFS zip into the "gtfs_*" tables defined in db-schema.sql.
// This is NOT wired up yet and does not run automatically. It exists as a design reference
// and starting point. When you are ready to use it with Supabase, you will need to:
//
// 1) Provide SUPABASE_SERVICE_URL and SUPABASE_SERVICE_ROLE_KEY (service role) in a .env file
//    or your environment.
// 2) Install required dependencies:
//      npm install @supabase/supabase-js adm-zip csv-parse
// 3) Adjust error handling and batching logic for real-world datasets.
//

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import AdmZip from "adm-zip";
import { parse } from "csv-parse/sync";

const SERVICE_URL = process.env.SUPABASE_SERVICE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_URL || !SERVICE_ROLE_KEY) {
  console.warn("[import-gtfs] SUPABASE_SERVICE_URL / SUPABASE_SERVICE_ROLE_KEY are not set.");
  console.warn("This script is a design stub and will not work without proper configuration.");
}

const supabase =
  SERVICE_URL && SERVICE_ROLE_KEY
    ? createClient(SERVICE_URL, SERVICE_ROLE_KEY)
    : undefined;

type CsvRow = Record<string, string>;

async function insertRows(table: string, rows: any[]) {
  if (!supabase) {
    console.log(`[import-gtfs] Would insert ${rows.length} rows into ${table}`);
    return;
  }
  if (rows.length === 0) return;
  const { error } = await supabase.from(table).insert(rows);
  if (error) {
    console.error(`[import-gtfs] Error inserting into ${table}:`, error.message);
  } else {
    console.log(`[import-gtfs] Inserted ${rows.length} rows into ${table}`);
  }
}

async function importGtfsZip(datasetId: string, zipPathOrUrl: string) {
  console.log(`[import-gtfs] Importing dataset ${datasetId} from ${zipPathOrUrl}`);

  let buffer: Buffer;

  if (zipPathOrUrl.startsWith("http://") || zipPathOrUrl.startsWith("https://")) {
    const res = await fetch(zipPathOrUrl);
    if (!res.ok) throw new Error(`Failed to download GTFS zip: HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    buffer = Buffer.from(arr);
  } else {
    buffer = fs.readFileSync(path.resolve(zipPathOrUrl));
  }

  const zip = new AdmZip(buffer);

  const readCsv = (entryName: string): CsvRow[] => {
    const entry = zip.getEntry(entryName);
    if (!entry) return [];
    const csvText = entry.getData().toString("utf-8");
    if (!csvText.trim()) return [];
    return parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as CsvRow[];
  };

  // stops.txt
  const stops = readCsv("stops.txt");
  await insertRows(
    "gtfs_stops",
    stops.map((r) => ({
      dataset_id: datasetId,
      stop_id: r.stop_id,
      stop_code: r.stop_code ?? null,
      stop_name: r.stop_name,
      stop_lat: parseFloat(r.stop_lat),
      stop_lon: parseFloat(r.stop_lon),
      zone_id: r.zone_id ?? null,
      stop_url: r.stop_url ?? null,
      location_type: r.location_type ? Number(r.location_type) : null,
      parent_station: r.parent_station ?? null,
      stop_timezone: r.stop_timezone ?? null,
      wheelchair_boarding: r.wheelchair_boarding ? Number(r.wheelchair_boarding) : null,
      raw: r,
    }))
  );

  // routes.txt
  const routes = readCsv("routes.txt");
  await insertRows(
    "gtfs_routes",
    routes.map((r) => ({
      dataset_id: datasetId,
      route_id: r.route_id,
      agency_id: r.agency_id ?? null,
      route_short_name: r.route_short_name ?? null,
      route_long_name: r.route_long_name ?? null,
      route_desc: r.route_desc ?? null,
      route_type: r.route_type ? Number(r.route_type) : null,
      route_color: r.route_color ?? null,
      route_text_color: r.route_text_color ?? null,
      raw: r,
    }))
  );

  // trips.txt
  const trips = readCsv("trips.txt");
  await insertRows(
    "gtfs_trips",
    trips.map((r) => ({
      dataset_id: datasetId,
      route_id: r.route_id,
      service_id: r.service_id ?? null,
      trip_id: r.trip_id,
      trip_headsign: r.trip_headsign ?? null,
      direction_id: r.direction_id ? Number(r.direction_id) : null,
      raw: r,
    }))
  );

  // stop_times.txt
  const stopTimes = readCsv("stop_times.txt");
  await insertRows(
    "gtfs_stop_times",
    stopTimes.map((r) => ({
      dataset_id: datasetId,
      trip_id: r.trip_id,
      arrival_time: r.arrival_time ?? null,
      departure_time: r.departure_time ?? null,
      stop_id: r.stop_id,
      stop_sequence: r.stop_sequence ? Number(r.stop_sequence) : null,
      pickup_type: r.pickup_type ? Number(r.pickup_type) : null,
      drop_off_type: r.drop_off_type ? Number(r.drop_off_type) : null,
      raw: r,
    }))
  );

  // calendar.txt (optional)
  const calendar = readCsv("calendar.txt");
  if (calendar.length) {
    await insertRows(
      "gtfs_calendar",
      calendar.map((r) => ({
        dataset_id: datasetId,
        service_id: r.service_id,
        monday: r.monday ? Number(r.monday) : null,
        tuesday: r.tuesday ? Number(r.tuesday) : null,
        wednesday: r.wednesday ? Number(r.wednesday) : null,
        thursday: r.thursday ? Number(r.thursday) : null,
        friday: r.friday ? Number(r.friday) : null,
        saturday: r.saturday ? Number(r.saturday) : null,
        sunday: r.sunday ? Number(r.sunday) : null,
        start_date: r.start_date ?? null,
        end_date: r.end_date ?? null,
        raw: r,
      }))
    );
  }

  console.log("[import-gtfs] Import done for raw GTFS tables.");
  console.log(
    "Next step (not implemented here): transform gtfs_* tables into app-level stops/routes/route_stops/timetables."
  );
}

async function main() {
  const datasetId = process.env.GTFS_DATASET_ID;
  const zipPathOrUrl = process.env.GTFS_ZIP || "./gtfs.zip";

  if (!datasetId) {
    console.error("[import-gtfs] Please set GTFS_DATASET_ID (gtfs_datasets.id). Exiting.");
    process.exit(1);
  }

  await importGtfsZip(datasetId, zipPathOrUrl);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
