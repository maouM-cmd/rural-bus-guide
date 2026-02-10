-- Supabase / Postgres schema draft for Rural Bus Guide

-- =========================
-- 1. Raw GTFS tables
-- =========================

-- Registered GTFS datasets (per operator / region)
create table if not exists public.gtfs_datasets (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,          -- human-friendly name (e.g. 'Yamanashi Pref Bus')
  source_url text not null,           -- GTFS zip URL
  etag text,                          -- last fetched ETag or hash
  last_fetched_at timestamptz,
  created_at timestamptz default now()
);

-- stops.txt
create table if not exists public.gtfs_stops (
  id bigserial primary key,
  dataset_id uuid not null references public.gtfs_datasets(id) on delete cascade,
  stop_id text not null,                       -- GTFS stop_id
  stop_code text,
  stop_name text not null,
  stop_lat double precision not null,
  stop_lon double precision not null,
  zone_id text,
  stop_url text,
  location_type integer,
  parent_station text,
  stop_timezone text,
  wheelchair_boarding integer,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_gtfs_stops_dataset on public.gtfs_stops(dataset_id);
create index if not exists idx_gtfs_stops_stop_id on public.gtfs_stops(dataset_id, stop_id);

-- routes.txt
create table if not exists public.gtfs_routes (
  id bigserial primary key,
  dataset_id uuid not null references public.gtfs_datasets(id) on delete cascade,
  route_id text not null,
  agency_id text,
  route_short_name text,
  route_long_name text,
  route_desc text,
  route_type integer,
  route_color text,
  route_text_color text,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_gtfs_routes_dataset on public.gtfs_routes(dataset_id);
create index if not exists idx_gtfs_routes_route_id on public.gtfs_routes(dataset_id, route_id);

-- trips.txt
create table if not exists public.gtfs_trips (
  id bigserial primary key,
  dataset_id uuid not null references public.gtfs_datasets(id) on delete cascade,
  route_id text not null,
  service_id text,
  trip_id text not null,
  trip_headsign text,
  direction_id integer,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_gtfs_trips_dataset on public.gtfs_trips(dataset_id);
create index if not exists idx_gtfs_trips_trip_id on public.gtfs_trips(dataset_id, trip_id);
create index if not exists idx_gtfs_trips_route_id on public.gtfs_trips(dataset_id, route_id);

-- stop_times.txt
create table if not exists public.gtfs_stop_times (
  id bigserial primary key,
  dataset_id uuid not null references public.gtfs_datasets(id) on delete cascade,
  trip_id text not null,
  arrival_time text,
  departure_time text,
  stop_id text not null,
  stop_sequence integer not null,
  pickup_type integer,
  drop_off_type integer,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_gtfs_stop_times_dataset on public.gtfs_stop_times(dataset_id);
create index if not exists idx_gtfs_stop_times_trip_id on public.gtfs_stop_times(dataset_id, trip_id);
create index if not exists idx_gtfs_stop_times_stop_id on public.gtfs_stop_times(dataset_id, stop_id);

-- calendar.txt (basic service calendar)
create table if not exists public.gtfs_calendar (
  id bigserial primary key,
  dataset_id uuid not null references public.gtfs_datasets(id) on delete cascade,
  service_id text not null,
  monday integer,
  tuesday integer,
  wednesday integer,
  thursday integer,
  friday integer,
  saturday integer,
  sunday integer,
  start_date date,
  end_date date,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_gtfs_calendar_dataset on public.gtfs_calendar(dataset_id);
create index if not exists idx_gtfs_calendar_service_id on public.gtfs_calendar(dataset_id, service_id);

-- =========================
-- 2. App-level tables
-- =========================

-- Bus stops (shared nationwide)
create table if not exists public.stops (
  id uuid primary key default gen_random_uuid(),
  code text,                              -- operator-specific stop code (optional)
  name_en text not null,
  name_ja text,
  name_zh text,
  name_ko text,
  latitude double precision not null,
  longitude double precision not null,
  -- simple text landmark descriptions
  landmark_en text,
  landmark_ja text,
  landmark_zh text,
  landmark_ko text,
  -- GTFS-style references if available
  gtfs_stop_id text,
  city text,                              -- human-friendly area name
  prefecture text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_stops_city on public.stops(city);
create index if not exists idx_stops_prefecture on public.stops(prefecture);
create index if not exists idx_stops_location on public.stops using gist (
  geography(st_point(longitude, latitude))
);

-- Bus routes (logical line like "Blue Line" etc.)
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  short_name text,        -- e.g. "Blue Line"
  long_name_en text,
  long_name_ja text,
  long_name_zh text,
  long_name_ko text,
  description_en text,
  description_ja text,
  description_zh text,
  description_ko text,
  operator_name text,
  color text,             -- hex color like #2563eb
  gtfs_route_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Route stops (sequence along a route)
create table if not exists public.route_stops (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  stop_id uuid not null references public.stops(id) on delete cascade,
  stop_sequence integer not null,
  -- optional: seconds from route start to reach this stop
  travel_time_seconds integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(route_id, stop_id, stop_sequence)
);

create index if not exists idx_route_stops_route on public.route_stops(route_id);
create index if not exists idx_route_stops_stop on public.route_stops(stop_id);

-- Timetable / headway info
create table if not exists public.timetables (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  stop_id uuid not null references public.stops(id) on delete cascade,
  service_pattern text default 'weekday', -- weekday / weekend / holiday etc.
  -- Either explicit times or headway-based description
  departure_times text[],                 -- e.g. ['08:10','09:10','10:10']
  approx_headway_minutes integer,         -- e.g. 60 (runs every 60 minutes)
  last_bus_time text,                     -- e.g. '18:10'
  notes_en text,
  notes_ja text,
  notes_zh text,
  notes_ko text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(route_id, stop_id, service_pattern)
);

create index if not exists idx_timetables_route on public.timetables(route_id);
create index if not exists idx_timetables_stop on public.timetables(stop_id);

-- User-contributed photos for stops
create table if not exists public.stop_photos (
  id uuid primary key default gen_random_uuid(),
  stop_id uuid not null references public.stops(id) on delete cascade,
  -- public URL or storage path (Supabase Storage bucket)
  image_url text not null,
  caption_en text,
  caption_ja text,
  caption_zh text,
  caption_ko text,
  contributor_name text,
  contributor_locale text,
  created_at timestamptz default now()
);

create index if not exists idx_stop_photos_stop on public.stop_photos(stop_id);

-- User reviews / real-time comments
create table if not exists public.stop_reviews (
  id uuid primary key default gen_random_uuid(),
  stop_id uuid not null references public.stops(id) on delete cascade,
  route_id uuid references public.routes(id) on delete set null,
  locale text,                -- 'en','ja','zh','ko', etc.
  display_name text,          -- optional nickname
  rating integer,             -- 1-5 optional
  status_tag text,            -- e.g. 'on-time','delay','crowded','closed'
  comment text,
  created_at timestamptz default now()
);

create index if not exists idx_stop_reviews_stop on public.stop_reviews(stop_id);
create index if not exists idx_stop_reviews_route on public.stop_reviews(route_id);
create index if not exists idx_stop_reviews_created on public.stop_reviews(created_at desc);

-- Simple example view for "nearby stops" queries could be added later,
-- but in Supabase you usually implement geospatial queries via RPC.
