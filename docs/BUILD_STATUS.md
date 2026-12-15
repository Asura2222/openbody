# OpenBody build status

Date: 2026-12-14 · Open beta: **working end to end and deployed**

## Deployed

- **App:** https://openbody.vercel.app
- **MCP:** https://openbody.vercel.app/api/mcp
- **Vercel project:** `asuras-projects-a56a3b40/openbody` (personal scope, separate from TalentOS)
- **Convex project:** `openbody` · dev deployment `canny-hound-849`
- **Clerk app:** `OpenBody` (development instance in use; production instance
  `ins_3NUu4p5qzxoA1tfCyRj4zW1CFGF` created for `openbody.jameswin.capital`,
  waiting on DNS)
- **Data path:** Mac helper → `POST /api/ingest` on Vercel → Convex → dashboard, digest, and MCP.
- **Privacy:** the dashboard is behind Clerk and each account has its own Convex namespace;
  `/api/mcp` and `/api/ingest` use per-account signed tokens so ChatGPT/Claude and the Helper
  only reach that account's data.

## Security and limits

- **Clerk sign-up is public and self-serve.** Disposable email domains are blocked and
  allowed origins are restricted. The Clerk development instance caps accounts at 100;
  a production instance is created and will take over once its custom-domain DNS is live.
- **Convex usage limits** pause the deployment before the free tier can be exceeded:
  400k function calls/month, 25k/day, 1 GB database I/O, 1 GB data egress, and
  1 GB-hour query/mutation compute.
- **Ingest:** bearer token is compared in constant time, payloads are capped at 1 MB and
  400 rows per array, and the mutation rejects syncs less than 30 seconds apart.
- **MCP:** bearer auth, 120 requests/minute per IP + token suffix, `POST` only,
  `no-store` responses.
- **Legacy waitlist API:** hard cap of 1,000 rows, duplicate-safe, honeypot field, and a
  5 requests/hour/IP limit in `/api/waitlist`; the landing page no longer uses it.
- **Dashboard APIs:** `/api/status`, `/api/export`, and `/api/delete` require a signed-in
  Clerk user and act only on that user's namespace. Delete also requires a same-origin request.
- **Per-user tokens:** sync and MCP tokens are HMAC-signed per Clerk user id; the legacy
  env tokens map to the owner namespace (`james`) for the existing Helper and scripts.
- **Fail closed:** if a token env var is missing, the API rejects every request rather than
  falling back to a shared default.
- **Headers:** `nosniff`, `DENY` framing, strict referrer policy, and a restrictive
  permissions policy.
- **Mac helper:** config directory is `0700`, config file `0600`, token is redacted in
  status output, and the helper refuses to send its token over plain HTTP to a remote host.
- **No paid AI calls:** the digest is rule-based; it does not call an LLM or a paid API.

## Run it

```bash
pnpm dev                 # http://localhost:3000
pnpm helper install      # writes ~/.config/openbody/config.json (0600)
pnpm helper pair         # pairs the collector
pnpm helper sync         # pushes summaries to /api/ingest
pnpm helper status
pnpm tsx scripts/test-mcp.ts
set -a; source .env.local; set +a; pnpm tsx scripts/test-mcp-remote.ts
node scripts/mobile-shot.mjs http://localhost:3000/ 390 844 dark
```

The Helper reads the last 14 days from the Mac's local health SQLite store (`LocalDbCollector`),
computes daily summaries locally, and syncs only those summaries. If the store is missing, sync
fails instead of inventing data. Direct BLE pairing is the next collector slice; it implements the
same `Collector` interface and does not touch the UI, ingest, digest, or MCP.

The owner namespace contains a historical import ending 28 April 2026 plus live local rows from
10–14 December 2026 synced by the Helper (`strain`, `activeKcal`, HR-derived `rhr` and RMSSD
`hrv`). Sleep/recovery stay null when the local store has no recent sleep or recovery data; the
UI does not invent them.

## Architecture

**Mac app = collector. Web app = always-on MCP relay + control panel.**

- The Mac helper pairs with the strap, keeps raw data local, and syncs daily summaries every
  15 minutes.
- The web app stores summaries in Convex, issues the read-only MCP token, serves `/api/mcp`,
  and holds Today, the Daily Digest, Connect AI (including the prompt library), Plan, and
  Settings.
- A Mac-only build would not work for ChatGPT: ChatGPT cannot reach `localhost`, and a
  sleeping Mac breaks scheduled tasks. A web-only build cannot pair with the strap because
  browsers cannot do the required BLE bond. Both surfaces are needed.

## What is built

| Surface | State |
| --- | --- |
| Landing | `/` public: friendly hero, private-path explainer, creator links, open sign-up CTA |
| Waitlist (legacy) | Convex-capped at 1,000, duplicate-safe, honeypot + 5/hour/IP rate limit; not shown on landing |
| Onboarding | Helper flow, copy command, live sync status; no fake download |
| Today | `/app`: data-backed readiness, adaptive vitals, 14-day chart with real gaps, all-metrics drawer |
| Daily Digest | `/digest`: newsletter-style summary, recommendations, food ideas, precautions, evidence |
| About | `/about`: creator page for James Win, jameswin.capital, TalentOS, and the open-source principles |
| Metric pages | 12 routes: readiness, sleep, heart-rate, stress, resilience, hrv, respiratory, spo2, skin-temp, strain, steps, calories |
| Connect AI | Endpoint/token, real test connection, ChatGPT / Claude / Cursor / Claude Code setup, **prompt library folded in from Feed** |
| Feed | Redirects to `/connect#prompts`; no longer a separate tab |
| Plan | Honest beta/open-source cards; no Pro subscription or fake waitlist |
| Settings | Real Clerk identity, theme picker, last sync, JSON export, delete, legal acknowledgement |
| MCP | 5 read-only tools, bearer auth, 14/14 local checks, remote client test |
| Mac helper | Menu-bar app (`.app`), download zip, 15-minute sync, configure token, dashboard link; CLI install/sync/status also available |
| Auth | New Clerk app, public self-serve sign-up, ClerkProvider + middleware, legal checkbox gate, per-user data + tokens |
| Theme | System / Light / Dark, system default, pre-paint theme script |
| SEO / sharing | OG image `public/og.png`, 512 icon, Apple icon, favicon, manifest, robots, sitemap, JSON-LD, canonical and Twitter metadata |
| Quotes | Daily rotation on Today from a curated, sourced list |
| affectUI free set | SegmentedControl, ProgressTracker, CodeBlock, EmptyState; themed through `--aui-*` |

## Truthfulness

- Charts break lines and bars where days are missing instead of connecting across gaps.
- Vitals only render cards with a real reading; no placeholder scores.
- Advanced numbers only show metrics present in the current sync.
- "Last night" is now "latest sleep · night of …" so stale data is not mislabeled.
- The digest is explicitly marked **rule-based preview**; it does not claim an LLM wrote it.
- Old data is labeled with its date and age. Current sample: 28 April 2026, 229 days old.
- Nutritional suggestions are general and explicitly not personalized medical/nutrition advice.

## Checks

```bash
pnpm exec tsc --noEmit        # passes
pnpm build                    # passes
pnpm tsx scripts/test-mcp.ts  # 14/14 local checks
set -a; source .env.local; set +a; pnpm tsx scripts/test-mcp-remote.ts
```

Mobile checked at **390 px** with CDP device emulation and desktop at **1280 px**:

- No horizontal overflow (`scrollWidth === innerWidth`).
- Bottom nav is hidden on `/digest` for a focused reading view.
- Three tabs remain: Today, Connect AI, Settings.
- Digest stacks into a single scrolled newsletter.

## Open items

1. **BLE collector** — the Helper reads the local health store today; direct BLE pairing is next
   so new users without an existing store can collect live.
2. **Clerk production instance** — the deployed app still uses development keys. The production
   instance exists for `openbody.jameswin.capital`; add the Clerk/Vercel DNS records, move the
   app to that domain, and switch the Vercel env keys to finish the cutover.
3. **Legal review** — the terms/privacy pages are plain-English beta documents, not lawyer-reviewed.
4. **Legacy cleanup** — old `boop`/`oop` Vercel aliases, Convex projects and Clerk apps can be
   removed once the new OpenBody links are confirmed.
5. **Signed Mac build** — the menu-bar app is installed locally and downloadable as an unsigned ad-hoc beta; Developer ID signing/notarization is next.
6. **Repo hosting** — public at <https://github.com/Asura2222/openbody> on `main`;
   AGPL-3.0, CI passing. No secrets or `.env.local` are tracked.
