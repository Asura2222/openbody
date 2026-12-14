# OpenBody — wearable → MCP health router (working plan)

Status: plan only, nothing scaffolded yet. Working name **OpenBody**.
Date: 2026-12-13.

> **Architecture update (2026-12-13):** the product is all-in-one. The **OpenBody Helper** is the
> collector (BLE + local SQLite); users never install another app. The reference-collector sections
> below are historical research, not the product path. The helper may reuse open-source BLE
> protocol packages under their licenses; required notices live in `NOTICE`.

## 1. One-liner

**Connect your strap without a subscription. We turn it into a private, read-only MCP link any
AI can use.**

Not a Whoop clone. Not a dashboard that traps data. A **data router**: your strap → your local
collector → our repository → an MCP endpoint for ChatGPT, Claude, Cursor, or any agent.

## 2. What the references actually give us

| Source | What it is | What we take | What we do not take |
| --- | --- | --- | --- |
| **Noop** (`ryanbr/noop`) | Offline macOS/iOS/Android Whoop companion. BLE → local SQLite. Ships a read-only stdio MCP/CLI (`noop-local-access`) with 5 tools. PolyForm Noncommercial. | The **data source** for the macOS MVP. We already built its CLI and read the local DB successfully. | Its code. We do not fork or ship it. |
| **Aura** (`gdorgian/aura`) | iPhone app built on Noop. Reads Whoop 4/5/MG over BLE, sideloaded. PolyForm Noncommercial. | UX inspiration: orb, Today, sleep/recovery, calm premium feel. | Its code (noncommercial fork of Noop). |
| **AffectUI** (`affectui.com`) | 303 React items; 75 free MIT, 228 Pro ($249 one-time). Self-contained `.tsx`, no Tailwind, dark mode, a11y. MCP + shadcn CLI. | The component library for the web app. | Pro files without a license. |
| **Bevel** | Health app; Apple Health/Oura/Garmin/Amazfit/Google Health. No Whoop source. | Nothing technically; only market/UX context. | — |
| **MCP clients** | ChatGPT Developer Mode: URL + Token (bearer) or OAuth. Claude: OAuth / API key / no sign-in. Cursor/Claude Code: headers. | A **bearer-token MCP endpoint** works today for all four. OAuth is phase 2. | — |

## 3. The hard constraint (read this first)

A browser **cannot** connect to a Whoop strap for the data we need:

- Whoop 4/5 use a custom GATT service plus a BLE bond/encryption. Web Bluetooth has no bonding,
  and iOS Safari has no Web Bluetooth at all.
- A web page can at best read the standard heart-rate service, which is live HR only — not sleep,
  recovery, HRV, strain, or history.

So the product is **web app + tiny local helper**. The web app is the repository and router; the
helper is the collector. This is not a compromise — it is the honest architecture, and it is the
same reason Noop/Aura are native apps.

```
Whoop strap ──BLE──▶ Noop (macOS) ──▶ local SQLite
                                          │
                                          ▼
                              noop-local-access (read-only CLI/MCP)
                                          │
                                          ▼
                              whoop-sync helper (Node, local)
                                   │                 │
                                   │                 └── local MCP (stdio) → Claude Desktop / Code / Cursor
                                   │  HTTPS POST /api/ingest
                                   ▼
                        OpenBody web app (Next.js) + Convex
                         ├─ dashboard: Today / Trends / Sleep / Workouts
                         ├─ data: devices, coverage, freshness, export, delete
                         └─ /api/mcp (Streamable HTTP, bearer)
                                     │
                     ┌───────────────┼────────────────┐
                     ▼               ▼                ▼
                  ChatGPT         Claude          Cursor / Codex
```

**MVP source: macOS + Noop.** The user already has Noop installed and its CLI builds and reads the
DB (83,058 decoded rows, 5 MCP tools verified). That de-risks the whole pipeline.
**Later sources:** iPhone bridge (Noop iOS → Apple Health → a provided Shortcut → ingest), manual
CSV/SQLite upload, and a native companion if this becomes a real product.

## 3a. Local MCP vs cloud MCP — the architecture decision

The goal is to live in ChatGPT and run scheduled tasks there. That changes the answer:

| Mode | Who can reach it | Works when the Mac sleeps? | Verdict |
| --- | --- | --- | --- |
| **Local MCP** (stdio or `localhost` HTTP) | Claude Desktop, Claude Code, Cursor on the same Mac | No | Great privacy mode; not ChatGPT |
| **Cloud MCP** (public HTTPS) | ChatGPT, Claude web, any remote agent | Yes | Required for ChatGPT routines |
| **Tunnel from the Mac** | ChatGPT/Claude via a public URL | No | Fragile; not the main path |

**Recommendation: both, one codebase.**

- The Mac helper is the collector and sync engine. It always syncs daily summaries to the cloud.
- The cloud openbody hosts the public MCP endpoint. ChatGPT Scheduled Tasks and Claude web use it.
  ChatGPT Scheduled Tasks can use custom MCP connectors on paid plans, so the cloud endpoint is
  what makes a daily "how did I sleep?" task work even when the Mac is asleep.
- The same helper can also expose a **local MCP** (stdio) for Claude Desktop/Code when the user
  wants zero cloud. That is a privacy mode, not the main product.
- Do **not** make the Mac the MCP host for ChatGPT: ChatGPT cannot reach localhost, and a sleeping
  Mac breaks every scheduled task.

So: **Mac app = collector + optional local MCP. Cloud = always-on MCP for ChatGPT.** The dashboard
is a setup/debug surface, not a place the user has to live.

## 4. Product principles

1. **The data is the user's.** Read-only MCP. No writes, no medical advice, no lock-in.
2. **One-time helper, not a subscription to us.** The helper runs locally and pushes summaries.
3. **Private by default.** Per-user tokens, revocable, hashed at rest, audit log, delete everything.
4. **Premium, calm UI.** Subscription-app polish without copying Whoop's trade dress.
5. **Honest labels.** These are Noop-computed metrics, not Whoop's proprietary scores. Say so.
6. **Small surface.** Five MCP tools, a handful of pages, one job done well.
7. **ChatGPT is the home screen.** The web app is setup, tokens, and debugging; daily use happens in
   the AI client, including scheduled tasks.

## 5. User journey

1. **Land** on the marketing page: "Your Whoop data, finally yours. Connect once, ask any AI."
2. **Create account** (email magic link or OAuth).
3. **Connect device:** the page detects macOS and gives one command:
   `npx @openbody/whoop-sync login && npx @openbody/whoop-sync watch`
   The helper finds Noop, reads the last 14/30/90 days, pushes them, and keeps syncing every 15 min.
4. **Watch the dashboard fill in:** Today, sleep, recovery, strain, HRV, RHR.
5. **Connect AI:** copy the MCP URL + token into ChatGPT (Developer Mode → Token), Claude
   (Customize → Connectors → API key), Cursor, or Claude Code. A "Test connection" button calls
   `get_data_freshness`.
6. **Ask anything:** "How did I sleep?", "Should I train hard today?", "What changed this week?"
7. **Explore the Feed:** curated prompts and example use cases, each with "Copy prompt" /
   "Open in ChatGPT" / "Open in Claude".
8. **Manage:** rotate/revoke tokens, see call history, export or delete all data.

## 6. Data model (Convex)

All tables user-scoped. Every public query checks `ctx.auth.getUserIdentity()`; ingest and MCP use
internal mutations/functions only.

| Table | Columns (essential) |
| --- | --- |
| `profiles` | `user_id pk`, `timezone`, `units`, `created_at` |
| `connections` | `id`, `user_id`, `provider` (`noop`), `device_name`, `platform`, `status`, `last_sync_at` |
| `sync_tokens` | `id`, `user_id`, `connection_id`, `token_hash`, `prefix`, `last_used_at`, `revoked_at` |
| `daily_metrics` | `user_id`, `day` (local date), `source`, `recovery`, `strain`, `hrv`, `rhr`, `resp_rate`, `spo2`, `skin_temp`, `sleep_total_min`, `sleep_deep_min`, `sleep_rem_min`, `sleep_light_min`, `sleep_awake_min`, `sleep_efficiency`, `sleep_performance`, `sleep_need_min`, `steps`, `active_kcal`, `weight`, `body_fat` — unique `(user_id, day)` |
| `sleep_sessions` | `id`, `user_id`, `night`, `start_at`, `end_at`, `stages jsonb`, `efficiency`, `rhr`, `hrv`, `resp_rate` |
| `workouts` | `id`, `user_id`, `external_id`, `sport`, `start_at`, `end_at`, `strain`, `avg_hr`, `max_hr`, `kcal`, `distance_m`, `zone_durations jsonb` — unique `(user_id, external_id)` |
| `sync_runs` | `id`, `user_id`, `connection_id`, `started_at`, `finished_at`, `status`, `rows`, `error_code` |
| `mcp_clients` | `id`, `user_id`, `name`, `token_hash`, `prefix`, `last_used_at`, `revoked_at`, `created_at` |
| `mcp_calls` | `id`, `user_id`, `client_id`, `tool`, `args_digest`, `rows`, `duration_ms`, `at` |
| `audit_events` | `id`, `user_id`, `kind`, `detail jsonb`, `at` |

Rules:
- Day keys are the user's local date; timestamps are UTC.
- Daily summaries by default. Raw HR samples are optional, bounded to 24h, deleted after 30 days.
- Every ingest is idempotent: upsert on `(user_id, day)` / `(user_id, external_id)`.
- No cross-user reads, ever. Convex identity checks on reads; token-verified internal functions for
  ingest and MCP.

## 7. Sync helper (`whoop-sync`)

A small Node 22 + TypeScript CLI, run with `npx` from the repo (no npm publish needed for v1).

| Command | What it does |
| --- | --- |
| `login` | Opens a browser device-code page; stores a device token in `~/.config/openbody/config.json` (0600) |
| `doctor` | Finds Noop CLI/DB, prints version, last sample, DB path; redacts values |
| `once` | Reads snapshot/sleep/workouts via `noop-local-access`, POSTs to `/api/ingest`, prints a summary |
| `watch` | Runs `once` every 15 min; backs off on errors; logs to a file |
| `install` | Writes a launchd plist (macOS) so it survives reboots |
| `uninstall` | Removes the plist and token |

Details:
- Calls Noop's **public read-only CLI**, not its SQLite schema. Fallback: read-only SQLite if the
  CLI is missing (with a warning), because users may not have built it.
- Payload: 14–30 days snapshot, 30 days sleep, 90 days workouts; gzip; max 1 MB; no raw streams.
- Auth: `Authorization: Bearer <sync_token>`, device-scoped, revocable.
- Privacy: logs never print metric values; token is 0600; HTTPS only.
- Setup page shows the exact command with the token prefilled, plus a live "waiting for first sync"
  indicator (poll `/api/sync/status`).
- **Mac app roadmap:** v1 is this CLI + launchd. v2 wraps the same engine in a menu bar app (last
  sync, pause, open setup, token status). The menu bar app is UX, not a new data path.

Fallbacks for non-macOS / no-Noop users:
- **Upload:** drag a Noop SQLite file or a CSV export; server parses and stores.
- **iPhone bridge (stretch):** Noop iOS writes to Apple Health; a provided Shortcut posts daily
  summaries to `/api/ingest`. No native app needed.

## 8. MCP server

- Route: `POST /api/mcp` (Streamable HTTP, Node runtime, Vercel-friendly).
- SDK: `@modelcontextprotocol/sdk` (`StreamableHTTPServerTransport`).
- Auth: **bearer token first**. ChatGPT Developer Mode supports "Token"; Claude supports "API key";
  Cursor/Codex support headers. Phase 2: OAuth 2.1 with DCR/CIMD for one-click sign-in.
- Scheduled tasks: ChatGPT Tasks can use custom MCP connectors on paid plans; the cloud endpoint is
  what keeps them working when the Mac is asleep. Test a daily task in Phase 4.
- Token: per-client, read-only, hashed, prefix shown, last used, revocable. Rate limit 60/min and a
  daily cap per user.
- Server `instructions`: "This server exposes the user's own wearable data. Present facts and
  trends; do not diagnose; suggest a professional for medical concerns. Data is Noop-computed."

Tools (all read-only, bounded):

| Tool | Args | Returns |
| --- | --- | --- |
| `get_health_snapshot` | `days` 1–120 (default 14) | daily rows + freshness + source |
| `get_metric_series` | `metric` enum, `days` 1–4000, `from_day`, `to_day`, `limit` 1–2000 | one series with units |
| `get_sleep_summary` | `days` 1–4000 | sessions + duration/efficiency aggregates |
| `get_workout_summary` | `days` 1–4000 | workouts + effort/calorie/duration aggregates |
| `get_data_freshness` | — | last sync, coverage, latest sample, stale flag |

Resources: `openbody://health/snapshot`, `openbody://metrics/catalog`, `openbody://data/freshness`.
Prompts: `weekly_health_review`, `explain_recovery`, `plan_training_day`.

Every response includes `source: "noop"`, units, timezone, and `freshness`. Never invent values;
return `null` for missing metrics and say so.

## 9. Web app pages

| Page | Purpose | Key components |
| --- | --- | --- |
| `/` | Marketing: hero, how it works, privacy, CTA | Button, Card, Code Block, Badge (free) |
| `/onboarding` | 3 steps: account → helper → AI | Stepper Form (Pro) or custom; Progress Tracker (free); Code Block |
| `/app` (Today) | Readiness summary, sleep, heart rate, stress, resilience, 14-day chart, Advanced drawer, last sync | Stat Card / custom; SVG trend chart; Badge |
| `/app/connect` | Device / AI / Data tabs: sync status, MCP URL + token, client setup, audit | Code Block, Integration Settings (Pro), Usage Meter (Pro), Dialog |
| `/app/feed` | Curated prompts and use cases | Card, Smart Recommendation (free), Code Block, Badge |
| `/app/plan` | Subscription-style plan page, usage, founding member | Usage Meter (Pro), Stat Card, Badge |
| `/app/settings` | Profile, timezone, units, theme, export, delete | Text Field, Select, Switch, Dialog |
| `/docs` | Install, connect AI, privacy, FAQ | Code Block, Card |

Mobile: bottom tabs (Today, Feed, Connect, Settings). Desktop: left sidebar + content.
Every page has loading skeletons, empty states, and a stale-data pill.

Trends, Sleep, and Workouts pages are post-v1. Today shows the 14-day chart and the Advanced
drawer; that is enough for the private-beta data tool. The mockups are the source of truth for v1
layout: `mockups/index.html`.

## 10. Design direction

- **Feel:** warm healthcare, not clinical tech. Calm, premium, human. Cream surfaces, dusty rose
  accents, serif display, generous whitespace. A boutique clinic, not a wearable dashboard.
- **Palette:** soft shell cream `#FAF6EC`, surface `#FFFDF9`, deep plum ink `#2E2430`, dusty rose
  `#9A5B6B` (primary), lavender `#8E6FB3` (secondary), sage `#7FA08A` (success). Avoid Whoop's
  black/neon-green ring and their exact dashboard layout.
- **Type:** **Fraunces** for display, **Instrument Sans** for UI, **IBM Plex Mono** for labels and
  code. Tabular numerals.
- **Shape:** 20–28px radii on cards, 12px on inputs, pill buttons. Subtle borders, almost no shadow.
- **Motion:** count-up numbers, chart draw-in, progress ticks; respect `prefers-reduced-motion`.
- **Signature element:** a soft gradient "orb" on Today that encodes recovery (not a copy of
  Aura's orb; our own geometry/colors).
- **Accessibility:** keyboard-first, visible focus, AA contrast, real labels, no color-only meaning.

## 11. Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript | Same stack the user knows; fast |
| Styling | Tailwind 4 for layout + AffectUI components (self-contained) | Speed + polish |
| Components | AffectUI free 75 (MIT) + Pro if licensed; shadcn for gaps | Avoid inventing UI |
| Charts | Recharts (or AffectUI Trend/KPI if Pro) | Fast, responsive |
| Backend | **Convex** (new project, separate from TalentOS) | Realtime, typed schema, HTTP actions, auth |
| Auth | **Clerk** (recommended) or Convex Auth | Prebuilt UI; the user already knows Clerk |
| MCP | `@modelcontextprotocol/sdk` in a Next.js route, reading Convex | Official Streamable HTTP; Vercel-friendly |
| Sync helper | Node 22 + TypeScript, `commander`, `zod` | Easy `npx`, same language |
| Hosting | Vercel + Convex Cloud | Zero-ops |
| Email | Clerk's emails, or Resend for digests | Simple |
| Analytics/errors | PostHog + Sentry (optional) | Only if time |

## 12. Security, privacy, legal

- TLS everywhere; Convex encryption at rest; every query checks the caller's identity.
- Tokens hashed with SHA-256; only a prefix shown; revocable; last-used timestamp.
- MCP is read-only. No write tools. No medical advice. Disclaimers in server instructions and UI.
- Data minimization: daily summaries by default; raw samples optional and auto-deleted.
- Delete account = delete all rows + tokens; export = JSON/CSV.
- Audit: tool, client, args digest, row count, duration; never raw values.
- Brand: no "Whoop" in the product name/domain/logo; nominative mention only in docs ("works with
  Whoop straps via Noop"). No Whoop trade dress. No Noop/Aura code shipped. The helper calls Noop's
  public CLI; it does not bundle it.
- Scope: personal/beta first. If public: privacy policy, terms, health-data consent, GDPR/CCPA
  readiness. This is a weekend project, not a medical product.

## 13. Build phases

### Phase 0 — decisions (2–3 h)
Name/brand, AffectUI license, Convex + Clerk vs Convex Auth, public vs personal, billing, MCP auth.
Deliverable: one-page decision log.

### Phase 1 — foundation (day 1, 6–8 h)
- New repo, Next.js 16, Tailwind, AffectUI setup, theme tokens, layout (mobile tabs + desktop
  sidebar), Clerk, new Convex project + schema + indexes, seed script.
- Landing + onboarding shell.
- **Done when:** sign up, sign in, empty dashboard on mobile and desktop.

### Phase 2 — pipeline (day 1–2, 6–8 h)
- `/api/ingest` (bearer, zod, idempotent upserts, rate limit).
- `whoop-sync` CLI: doctor, login, once, watch, install.
- Test against the real Noop DB on this Mac.
- Sync status UI + `sync_runs` history.
- **Done when:** real data appears on Today; a second sync is idempotent; stale state shows.

### Phase 3 — dashboard (day 2, 6–8 h)
- Today, Trends, Sleep, Workouts, Data pages with real data, charts, empty/loading states.
- **Done when:** every metric renders on mobile and desktop, no layout shift, dark mode works.

### Phase 4 — MCP (day 2–3, 6–8 h)
- `/api/mcp` with 5 tools, resources, prompts, bearer auth, rate limit, audit.
- Connect AI page: endpoint, token create/rotate/revoke, client tabs (ChatGPT, Claude, Cursor,
  Claude Code), copy buttons, test call.
- **Done when:** ChatGPT and Claude both list the tools and answer "how did I sleep?" from real data.

### Phase 5 — feed + polish (day 3, 6–8 h)
- Feed page with 12–20 example prompts across Sleep/Recovery/Training/Trends/Weekly review.
- Plan page (subscription-style, no billing), usage meter, founding-member badge.
- Settings, export, delete, toasts, motion, OG images, favicon.
- **Done when:** the app feels finished on a phone; no dead ends.

### Phase 6 — deploy + QA (day 4, 4–6 h)
- Vercel + domain, env vars, Convex prod, seed demo account.
- Playwright screenshots at 390px and 1440px, a11y pass, Lighthouse, MCP client test.
- Docs + privacy/terms draft.
- **Done when:** a stranger can go from landing → connected → asking an AI in under 10 minutes.

Realistic: **core in one weekend (Phases 0–4), polish the following weekend (5–6).**

## 14. Subagent workstreams (only after approval)

| Agent | Owns | Depends on |
| --- | --- | --- |
| **A. Foundation** | repo, theme, layout, auth, DB schema, AffectUI setup | Phase 0 decisions |
| **B. Pipeline** | ingest API, sync CLI, Noop integration, tests | A (schema) |
| **C. Dashboard** | Today, Trends, Sleep, Workouts, Data | A (design system) + B (data) |
| **D. MCP** | MCP server, tokens, Connect AI page, audit | A + B |
| **E. Feed/Growth** | landing, feed, plan, docs, OG | A + C |
| **F. QA** | Playwright, a11y, mobile/desktop, MCP client test | C + D + E |

Rules: one worktree per agent; no two agents edit the same file; A merges first, then B/C/D in
parallel, then E, then F. Use the AffectUI MCP/llms.txt for component installs.

## 15. Risks and mitigations

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Web can't BLE | Users expect "connect" in the browser | Honest onboarding: one-time helper; detect OS; show live status |
| Helper install friction | Xcode/Swift build is a barrier | Prebuilt CLI for the user's Mac; fallback to SQLite/CSV upload; later a signed companion |
| Noop license | Noncommercial; can't ship its code | We call its public CLI; no fork; personal/beta first; legal review before public |
| MCP auth | ChatGPT/Claude differ | Bearer token works in both today; OAuth phase 2; test early |
| AffectUI Pro | 228 items need a license | Buy $249 one-time or use 75 free + shadcn/Recharts |
| Health data compliance | Sensitive data | Personal/beta, per-user auth checks, encryption, deletion, consent; counsel before public |
| Whoop legal | Trade dress / ToS | No marks, no clone UI, no Whoop API, no code; neutral "wearable" language |
| Scope creep | Weekend project | Five tools, ten pages, no billing, no native app in v1 |

## 16. Decisions needed before code

1. **Name/brand** — shortlist: OpenBody, Vitalink, Pulseport, Healthport, Signal. Pick one + domain.
2. **AffectUI** — buy Pro ($249 one-time) or use the 75 free items + shadcn/Recharts?
3. **Backend/auth** — Convex + Clerk (recommended) or Convex Auth?
4. **Audience** — personal/beta (recommended) or public launch?
5. **Billing** — polished plan page only (recommended) or real Stripe?
6. **MCP auth** — bearer token first (recommended) or OAuth from day one?
7. **Data source** — macOS Noop only (recommended for v1) or also CSV/SQLite upload + iPhone
   Shortcut bridge?
8. **Design** — confirm the calm/premium direction and accent color (blue vs coral).

## 16a. Future distribution: a "Wearable" card in TalentOS (not v1)

A generic **Wearable** connection card in TalentOS is a good eventual distribution surface, but it
is not the first build. TalentOS constraints:

- Connections are Composio-based; a wearable card is a **new native connector type**, not a catalog
  entry.
- Custom MCP connectors are remote-only, and every `mcp_tool_call` is **always-ask** by design
  (ADR 0050). A health read through that path would prompt on every question — bad UX.
- The TalentOS desktop app is a thin Electron shell, not a local BLE/connector host. It is the
  natural place to add a local bridge later, but that capability does not exist today.
- Health data would need either a native personal data source (helper ingest + native read actions)
  or a desktop local bridge. Both are bigger than a card.

Rule: build OpenBody first, use it daily, then add the TalentOS card only if it earns its place.
Personal scope, read-only, no workspace sharing, no Whoop naming, no bundled Noop code.

## 17. Out of scope for v1

- Native iOS/Android companion.
- Direct BLE in our code.
- Whoop cloud API.
- OAuth 2.1 for MCP.
- Real billing/subscriptions.
- Teams, sharing, multi-user workspaces.
- Write actions, coaching, medical interpretation.
- Raw second-by-second streams.

## 18. Definition of done (weekend)

A new user can:
1. Sign up.
2. Run one command on their Mac and see real Whoop data in the dashboard.
3. Copy the MCP URL + token into ChatGPT and Claude.
4. Ask "how did I sleep?" and get an answer grounded in their data.
5. Revoke the token and delete all their data.

Plus: mobile + desktop screenshots, a11y pass, no console errors, deployed URL, and a short demo
video/GIF for the Feed page.
