# OpenBody

**Own your body's data.**

Open-source health and performance intelligence. Your body. Your data. No subscriptions.

OpenBody turns your local wearable data into a private, read-only MCP link any AI can use. No Whoop
subscription. No app to live in.

## Status

Open beta. The public landing page is at `/`; the dashboard lives at `/app` and supports
public self-serve accounts. The beta is free for the first 1,000 accounts. Product spec: `docs/SPEC.md`.
Engineering plan: `docs/PLAN.md`. Mockups: `mockups/index.html`.

## Run it

```bash
cp .env.example .env.local   # fill in Clerk, Convex and token values
npx convex dev --once        # push schema/functions
pnpm dev                     # http://localhost:3000
pnpm helper install          # requires OPENBODY_SYNC_TOKEN
pnpm helper pair
pnpm helper sync
./macapp/build.sh            # build the menu-bar app + download zip
```

The deployed beta lives at <https://openbody.vercel.app>. Sign-up is public and self-serve; each account gets its own Convex namespace and signed sync/MCP tokens.
The Convex deployment has usage limits so the free tier cannot silently turn into a bill.
The legacy waitlist is capped at 1,000 in `convex/waitlist.ts`.

## Source

<https://github.com/Asura2222/openbody> · AGPL-3.0 · [security policy](SECURITY.md) · [contributing](CONTRIBUTING.md)

## Shape

- `apps/web` — Next.js app + MCP endpoint (to be scaffolded)
- `apps/sync` — macOS sync helper (CLI first, menu bar later)
- `convex/` — new Convex project, separate from TalentOS
- `mockups/` — interactive HTML prototypes

## Principle

The Mac collects. The cloud relays. ChatGPT/Claude asks. Nothing writes back.

## Who

Built by [James Win](https://jameswin.capital). OpenBody is a project from
[TalentOS](https://talentos.so).

## License

AGPL-3.0. See `LICENSE`. Personal and noncommercial use is welcome; a modified version offered as a
service must publish its source.
