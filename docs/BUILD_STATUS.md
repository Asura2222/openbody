# Boop build status

Date: 2026-12-13 · First vertical slice: **working end to end**

## Run it

```bash
pnpm dev                 # http://localhost:3000
pnpm helper install      # writes ~/.config/boop/config.json (0600)
pnpm helper pair         # pairs the collector
pnpm helper sync         # pushes summaries to /api/ingest
pnpm helper status
pnpm tsx scripts/test-mcp.ts
```

The helper's collector is a **mock** for this slice. It returns 14 daily rows, 14 sleep
sessions, and 3 workouts. The BLE collector is the next slice; the `Collector` interface is
already in `helper/collector.ts`, so the swap does not touch the UI, ingest, or MCP.

## Architecture

**Mac app = collector. Web app = always-on MCP relay + control panel.**

- The Mac helper pairs with the strap, keeps raw data local, and syncs daily summaries every
  15 minutes.
- The web app stores summaries, issues the read-only MCP token, serves `/api/mcp`, and holds
  the dashboard, Feed, Plan, and Settings.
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
| MCP | 5 read-only tools, bearer auth, 14/14 checks passing |
| Mac helper | install, pair, sync, status, start (15-minute loop), token-safe config |
| Backend | New Convex project + schema + auth config; local JSON store for this slice |
| Auth | New Clerk app + keys + ClerkProvider/middleware |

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
pnpm tsx scripts/test-mcp.ts  # 14/14 checks
```

## Open items

1. **BLE collector** — replace `MockCollector` with the real strap collector. This is the
   one remaining "make the numbers yours" step.
2. **Clerk → Convex JWT template** — the Convex project and Clerk app exist and are linked,
   but the `convex` JWT template needs the Clerk Convex integration activated in the
   dashboard. The CLI create call returns 404 until that toggle is on. Convex auth is not used
   by the UI yet, so this is not blocking the local slice.
3. **AffectUI** — the app is currently original components in the AffectUI visual language,
   not AffectUI files. The free 75 are MIT; the Pro 228 require a license or
   `AFFECTUI_TOKEN`. Decide: free set swap, or send the Pro token.
4. **Public MCP URL** — deploy to Vercel (or a tunnel) before connecting ChatGPT. Localhost
   only works with local clients and the MCP Inspector. The production endpoint belongs in
   `BOOP_MCP_URL`.
5. **Convex data path** — the local JSON store proves the pipeline. Move the store/ingest/MCP
   reads onto the Convex project once auth is on; the schema is already deployed.

## Data honesty

Every card reads from the same store the helper writes. No card values are hardcoded in the
JSX. For this slice the store is populated by the helper's **mock collector**; the next slice
replaces it with the strap collector. Until then, the numbers are seeded demo data, not the
strap's.
