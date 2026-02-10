# Rural Bus Guide (demo)

Tourist-focused web demo for finding rural bus stops and routes in Japan.

There are currently **two implementations** in this folder:

1. `index.html` – static prototype (HTML + CSS + JS only)
2. `web/` – Next.js + TypeScript app (future Supabase integration)

---

## 1. Static HTML prototype

- File: `index.html`
- Tech: plain HTML + CSS + JavaScript
- Features:
  - Multi-language UI (EN / JA / ZH / KO)
  - Simple free-text search (from / to)
  - Preset examples for common tourist situations
  - Route cards with boarding/alighting stops, Google Maps links
  - Landmark text, mini "timetable" info, and bus tips

To view it, open `index.html` directly in a browser.

---

## 2. Next.js app (under `web/`)

The `web/` directory contains a Next.js 14 + TypeScript app that will be
connected to Supabase in the future.

### Structure

- `web/app/page.tsx`
  - Main page with:
    - From/To search (calls `/api/routes`)
    - Preset examples
    - Basic language toggle (EN/JA/ZH/KO)
    - Route list cards
    - "Nearby stops" demo section (uses `/api/nearby-stops` mock)
    - Stop detail stub section (placeholder for future detail page)
- `web/app/api/routes/route.ts`
  - Mock API for route candidates (`GET /api/routes?from=&to=`)
- `web/app/api/nearby-stops/route.ts`
  - Mock API returning example nearby stops (`GET /api/nearby-stops`)
- `web/lib/supabaseClient.ts`
  - Supabase client skeleton (reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `web/db-schema.sql`
  - Draft Postgres/Supabase schema for:
    - `stops`, `routes`, `route_stops`, `timetables`, `stop_photos`, `stop_reviews`
- `web/.env.example`
  - Example environment variables for Supabase

### Run the Next.js app locally

```bash
cd web
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

At this stage, all data is mocked in API handlers – no real Supabase queries
are performed yet. Supabase credentials are optional until real queries are
wired up.

---

## Next steps (future work)

- Hook `/api/routes` and `/api/nearby-stops` up to real Supabase tables
- Add dedicated stop detail pages (with photos and reviews)
- Implement POST APIs for user-contributed photos and reviews
- Integrate real GTFS / open data sources for Japanese bus routes
