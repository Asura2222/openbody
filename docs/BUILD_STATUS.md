# Boop build status

Date: 2026-12-13 · First vertical slice: **working end to end and deployed**

## Deployed

- **App:** https://boop-theta-gilt.vercel.app
- **MCP:** https://boop-theta-gilt.vercel.app/api/mcp
- **Vercel project:** `asuras-projects-a56a3b40/boop` (personal scope, separate from TalentOS)
- **Data path:** Mac helper → `POST /api/ingest` on Vercel → Convex deployment `boop` →
  dashboard and MCP.
- **Remote MCP check:** 5 tools, 7-day snapshot, timezone `America/Los_Angeles`, all passing.
- **Security note:** the dashboard is public to anyone with the URL, and the Connect page can
  reveal the MCP token. Keep the URL private, or gate the UI with Clerk before sharing it.

## Run it

```bash
pnpm dev                 # http://localhost:3000
pnpm helper install      # writes ~/.config/boop/config.json (0600)
pnpm helper pair         # pairs the collector
pnpm helper sync         # pushes summaries to /api/ingest
pnpm helper status
pnpm tsx scripts/test-mcp.ts
set -a; source .env.local; set +a; pnpm tsx scripts/test-mcp-remote.ts
```

The helper's collector is a **mock** for this slice. It returns 14 daily rows, 14 sleep
sessions, and 3 workouts. The BLE collector is the next slice; the `Collector` interface is
already in `helper/collector.ts`, so the swap does not touch the UI, ingest, or MCP.

## Architecture

**Mac app = collector. Web app = always-on MCP relay + control panel.**

- The Mac helper pairs with the strap, keeps raw data local, and syncs daily summaries every
  15 minutes.
- The web app stores summaries in Convex, issues the read-only MCP token, serves `/api/mcp`,
  and holds the dashboard, Feed, Plan, and Settings.
- A Mac-only build would not work for ChatGPT: ChatGPT cannot reach `localhost`, and a
  sleeping Mac breaks scheduled tasks. A web-only build cannot pair with the strap because
  browsers cannot do the required BLE bond. Both surfaces are needed.

## What is built

| Surface | State |
| --- | --- |
| Landing / onboarding | One-download helper flow, copy install command, live sync status |
| Today | Data-backed readiness, Sleep / Heart Rate / Stress / Resilience, 14-day chart, all-metrics Advanced drawer |
| Metric pages | 12 routes: readiness, sleep, heart-rate, stress, resilience, hrv, respiratory, spo2, skin-temp, strain, steps, calories |
| Connect AI | Real endpoint/token, copy, **real test connection**, ChatGPT / Claude / Cursor / Claude Code setup |
| Feed | Functional filters, click-to-copy cards, open in ChatGPT/Claude, custom prompt box |
| Plan | Beta/Pro cards, real connection card, waitlist mailto, no fake usage numbers |
| Settings | Real last sync, refresh, JSON export, delete, license link |
| MCP | 5 read-only tools, bearer auth, 14/14 local checks, deployed remote client test passing |
| Mac helper | install, pair, sync, status, start (15-minute loop), token-safe config |
| Backend | Live Convex project + schema + `ingest.upsert` / `metrics.snapshot`; production reads Convex |
| Auth | New Clerk app + keys + ClerkProvider/middleware; UI gate still open |
| affectUI free set | SegmentedControl (Feed), ProgressTracker (Settings setup), CodeBlock (Connect/Onboarding), EmptyState (Today no-data) |

## Mobile

Checked at **320 px, 390 px, and 1280 px**:

- Two-column vitals on phones; one-column only on very narrow screens.
- Bottom nav respects the iOS safe area; content has clearance above it.
- Onboarding steps stack on phones instead of scrolling sideways.
- Metric pages have no horizontal overflow; charts use a responsive SVG viewBox.
- Feed, Plan, and Settings stack cleanly; the Plan price/period no longer collides.

## Commands and checks

```bash
pnpm exec tsc --noEmit     # passes
pnpm build                 # passes; 14 routes
pnpm tsx scripts/test-mcp.ts  # 14/14 local checks
set -a; source .env.local; set +a; pnpm tsx scripts/test-mcp-remote.ts
```

## Open items

1. **BLE collector** — replace `MockCollector` with the real strap collector. This is the
   one remaining "make the numbers yours" step.
2. **UI auth gate** — Clerk is installed but the dashboard is public to anyone with the URL.
   Gate the app pages with `auth.protect()` while keeping `/api/mcp`, `/api/mcp/health`, and
   `/api/ingest` on their bearer/sync tokens. Do this before sharing the link.
3. **Clerk → Convex JWT template** — the Convex project and Clerk app exist and are linked,
   but the `convex` JWT template needs the Clerk Convex integration activated in the
   dashboard. The current UI uses server-side read/sync tokens instead, so this is not
   blocking the beta.
4. **affectUI Pro (optional)** — the free set is integrated and themed through `--aui-*`.
   The app's core Button/Card/Badge stay original to keep the brand consistent. The Pro 228
   still require a license or `AFFECTUI_TOKEN`; they are not copied.
5. **Clerk production instance** — the deployment currently uses Clerk development keys.
   Create a production instance and rotate the keys before a public launch.

## Data honesty

Every card reads from the same Convex store the helper writes. No card values are hardcoded in
the JSX. For this slice the store is populated by the helper's **mock collector**; the next
slice replaces it with the strap collector. Until then, the numbers are seeded demo data, not
the strap's.
