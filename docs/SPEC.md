# Boop — product spec (draft v0.1)

Status: interview in progress. This is the product contract; `PLAN.md` is the engineering plan.

## Problem

You wear a Whoop but don't want the subscription. Noop already reads the strap locally and keeps
the data on your Mac. But your AI can't see it, so you still open an app to check recovery, sleep,
and strain. You want to live in ChatGPT, ask questions, and run a daily routine over your own data.

## One-liner

**Boop turns your local wearable data into a private, read-only MCP link any AI can use.**

## User

Primary: James. AI power user, wears a Whoop, runs Noop on macOS, lives in ChatGPT/Claude, and is
comfortable with a one-line install.

Secondary (later): iPhone-only users, via Noop iOS → Apple Health → a Shortcut bridge.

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

- **Web:** landing, onboarding, Today, Connect AI, Feed, Settings.
- **Mac helper:** `doctor`, `login`, `once`, `watch`.
- **Data:** daily metrics, sleep sessions, workouts, sync runs, freshness.
- **MCP:** five read-only tools, bearer token, audit log, rate limit.
- **Not in v1:** billing, native app, direct BLE, Whoop API, teams.

## Non-goals

- A dashboard you have to live in.
- Medical advice or diagnosis.
- Writing to Whoop/Noop.
- Workspace or team sharing.
- Whoop branding, API, or code.

## Success

- Landing → first answer in under 10 minutes.
- ChatGPT and Claude both list the tools and answer "how did I sleep?" correctly.
- James uses it daily for a week without opening the dashboard.

## Decisions already made

- Name: **Boop**.
- Shape: Mac collector + cloud relay + public MCP; optional local MCP for Claude Desktop/Code.
- Data source v1: Noop's read-only CLI on macOS.
- MCP auth v1: bearer token; OAuth later.
- Hosting: Next.js on Vercel + a new Convex project (separate from TalentOS).
- No Whoop API, no Noop/Aura code, no Whoop marks.

## Open questions (the interview)

1. Audience: you alone, a private beta, or a public launch?
2. Home screen: ChatGPT, Claude, both, or also Cursor/Codex?
3. Is "Noop on macOS" acceptable for v1, or must iPhone-only users work on day one?
4. Which 3–5 metrics do you actually check?
5. What 5 prompts or routines would you really use?
6. How fresh must the data be: 15 minutes, hourly, daily?
7. Cloud summaries: acceptable, or local-only first?
8. Design vibe and accent color?
9. Mac menu bar app in v1, or CLI first?
10. What does "done" look like: live URL, demo video, or daily use?
