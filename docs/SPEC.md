# Boop — product spec (v1, private beta)

## Problem

You wear a Whoop but don't want the subscription. Noop already reads the strap locally and keeps the
data on your Mac. But your AI can't see it, so you still open an app to check sleep, heart rate, and
stress. You want to live in ChatGPT and ask questions or run a routine over your own data.

## One-liner

**Boop turns your local wearable data into a private, read-only MCP link any AI can use.**

## Product stance

Boop is **not a health app**. It is a data link: a clean, fast repository with a small "key vitals"
view, and an MCP/API endpoint that does the real work. The dashboard exists so you can trust the data,
not so you have to live in it.

- First dial: **Sleep, Heart Rate, Stress, Resilience** — plain language, no HRV jargon.
- Technical metrics (HRV, RHR, respiratory rate, SpO2, skin temperature) live under **Advanced**.
- Sync every **15 minutes** while the Mac is awake.
- iPhone-only users are **out of scope for v1**. No native bridges. The web app is responsive, but
  ingestion requires a Mac running Noop.

## User

Primary: James. AI power user, wears a Whoop, runs Noop on macOS, lives in ChatGPT/Claude, comfortable
with a one-line install. Private beta first; public later.

## Jobs to be done

1. Connect my wearable once, without a Whoop subscription.
2. See that my data is fresh and complete.
3. Give ChatGPT/Claude a safe, revocable link to read it.
4. Ask real questions and run a daily or weekly routine.
5. Know what left my Mac and delete it.

## Core flow

Landing → create account → install the helper (one command) → first sync → connect AI
(MCP URL + token) → ask in ChatGPT/Claude → revoke or delete.

## MVP scope (weekend)

- **Web:** landing, onboarding, Today, Connect AI, Feed, Plan, Settings.
- No separate Trends/Sleep/Workouts pages in v1; Today has the 14-day chart and the Advanced drawer.
- **Mac helper:** `doctor`, `login`, `once`, `watch` (15 min).
- **Data:** daily metrics, sleep sessions, workouts, sync runs, freshness.
- **MCP:** five read-only tools, bearer token, audit log, rate limit.
- **Not in v1:** billing, native app, direct BLE, Whoop API, iPhone bridge, teams.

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
- Writing to Whoop/Noop.
- Workspace or team sharing.
- Whoop branding, API, or code.
- iPhone/native bridges.

## Performance and latency budgets

- MCP tool response: **p95 under 500 ms** for a 14-day snapshot.
- Dashboard first paint: **under 1.5 s** on a warm cache.
- Sync payload: **under 100 KB** per run (summaries only).
- No client-side chart library in v1; SVG charts, server components, minimal JS.
- MCP payloads bounded; daily summaries precomputed; indexes on every query.

## License

**AGPL-3.0** (recommended): OSI open source, copyleft. Anyone can use, modify, and self-host, but a
modified version offered as a service must publish its source. That prevents a closed 1:1 copy without
blocking personal or noncommercial use. If you want to reserve *all* commercial use, switch to
PolyForm Noncommercial 1.0.0. MIT is too permissive for "don't copy my code one-to-one."

## Success

- Landing → first answer in under 10 minutes.
- ChatGPT and Claude both list the tools and answer "how did I sleep?" correctly.
- James uses it daily for a week without opening the dashboard.

## Answered interview

1. Audience: **private beta**, open-source repo.
2. Home screen: **ChatGPT + Claude** (any MCP client later).
3. Data source v1: **macOS Noop only**; no iPhone bridge.
4. Metrics: **sleep, heart rate, stress, resilience**; technical data in Advanced.
5. Prompts: five Feed examples, to be confirmed in the mockup.
6. Freshness: **15 minutes**.
7. Cloud summaries: **yes**, raw data stays on the Mac.
8. Design: **clean, playful Boop, not clinical**; electric blue accent.
9. Mac app: **CLI first**, menu bar later.
10. Done: **daily use for a week**.
11. Failure mode: stale data, friction, wrong numbers.

## Open for the mockup review

- Does the Today screen show the right four vitals?
- Are the five Feed prompts the ones you'd actually use?
- Is the Connect AI flow short enough?
- Does Boop feel like a data tool, not a health app?
