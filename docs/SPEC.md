# OpenBody — product spec (v1, private beta)

## Problem

You wear a Whoop strap but don't want the subscription. Today your data is trapped in the vendor
app or a local collector, and your AI can't see it. You want to live in ChatGPT and ask about sleep,
heart rate, stress, and resilience — without opening another health app.

## One-liner

**OpenBody is one Mac helper + one private MCP link.** It pairs with your strap, keeps raw data on your
Mac, and gives ChatGPT or Claude read-only access to daily summaries.

## Product stance

- **All-in-one.** One download: the OpenBody Helper. No other collector app to install.
- **Not a health app.** A data link with a small key-vitals view. The dashboard is for trust; the
  AI is where you live.
- **First dial:** Sleep, Heart Rate, Stress, Resilience. No HRV jargon. Technical numbers
  (HRV, RHR, respiratory rate, SpO2, skin temperature) live under **Advanced**.
- **Sync every 15 minutes** while the Mac is awake.
- **iPhone-only users are out of scope for v1.** The web app is responsive; ingestion needs the Mac
  helper.

## User

Primary: James. AI power user, wears a Whoop strap, uses macOS, lives in ChatGPT/Claude, comfortable
with a one-download setup. Private beta first; public later.

## Jobs to be done

1. Connect my strap once, without a subscription.
2. See that my data is fresh and complete.
3. Give ChatGPT/Claude a safe, revocable link to read it.
4. Ask real questions and run a daily or weekly routine.
5. Know what left my Mac and delete it.

## Core flow

Download the OpenBody Helper → pair your strap → first sync → connect AI (MCP URL + token) → ask in
ChatGPT/Claude → revoke or delete.

## MVP scope (weekend)

- **Web:** Today, Connect AI, Feed, Plan, Settings, Onboarding.
- **Mac helper:** install, pair, sync, status; menu bar wrapper later.
- **Data:** daily metrics, sleep sessions, workouts, sync runs, freshness.
- **MCP:** five read-only tools, bearer token, audit log, rate limit.
- **Not in v1:** billing, native iOS app, direct web BLE, vendor cloud API, teams.
- No separate Trends/Sleep/Workouts pages; Today has the 14-day chart and the Advanced drawer.

## Key vitals (first screen)

| Vital | What it means in plain language |
| --- | --- |
| **Sleep** | Last night's duration + a simple quality read |
| **Heart rate** | Resting HR + how it compares to your normal |
| **Stress** | A simple low / moderate / high read |
| **Resilience** | Whether you're trending up or down over the week |

Advanced drawer: HRV, RHR, respiratory rate, SpO2, skin temperature, raw daily values.

## Non-goals

- Medical advice or diagnosis.
- A dashboard you have to live in.
- Writing to your strap or your helper.
- Workspace or team sharing.
- iPhone/native bridges.

## Performance and latency budgets

- MCP tool response: **p95 under 500 ms** for a 14-day snapshot.
- Dashboard first paint: **under 1.5 s** on a warm cache.
- Sync payload: **under 100 KB** per run (summaries only).
- SVG charts, server components, minimal JS.
- Precomputed daily summaries; indexes on every query; bounded MCP payloads.

## Brand and design

- Warm healthcare, not clinical tech: **soft shell cream `#FAF6EC`**, **dusty rose `#9A5B6B`**,
  **deep plum `#2E2430`**, **lavender `#8E6FB3`**, **sage `#7FA08A`**.
- Fraunces for display; Instrument Sans for UI; IBM Plex Mono for labels and code.
- No Whoop trade dress. One legal compatibility line in Settings: works with Whoop 4.0/5.0 straps,
  not affiliated with Whoop, Inc.

## License

**AGPL-3.0** (recommended): OSI open source, copyleft. Anyone can use, modify, and self-host, but a
modified version offered as a service must publish its source. That prevents a closed 1:1 copy
without blocking personal or noncommercial use. If you want to reserve *all* commercial use, switch
to PolyForm Noncommercial 1.0.0. MIT is too permissive for "don't copy my code one-to-one."

## Implementation note (private beta)

The OpenBody Helper is the collector: BLE, local SQLite, summary sync. The product never asks the user
to install another app. The private-beta helper may reuse open-source BLE protocol packages under
their licenses; required notices live in `NOTICE`. A clean-room collector is required before a
commercial launch.

## Success

- Download → first answer in under 10 minutes.
- ChatGPT and Claude both list the tools and answer "how did I sleep?" correctly.
- James uses it daily for a week without opening the dashboard.

## Answered interview

1. Audience: **private beta**, open-source repo.
2. Home screen: **ChatGPT + Claude** (any MCP client later).
3. Data source v1: **OpenBody Helper on macOS**; no iPhone bridge.
4. Metrics: **sleep, heart rate, stress, resilience**; technical data in Advanced.
5. Prompts: the six Feed examples in the mockup.
6. Freshness: **15 minutes**.
7. Cloud summaries: **yes**, raw data stays on the Mac.
8. Design: **warm healthcare**, cream / dusty rose / plum / lavender / sage.
9. Mac app: **helper first**, menu bar later.
10. Done: **daily use for a week**.
11. Failure mode: stale data, friction, wrong numbers.
