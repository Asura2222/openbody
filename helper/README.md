# OpenBody Helper

The Mac collector for OpenBody. The helper pairs with your strap, collects on your Mac, and sends daily
summaries to the OpenBody app so your AI can read them through the private MCP link. Only summaries are
uploaded.

The Helper reads the last 14 days from the Mac’s local health SQLite store (`OpenWhoop/whoop.sqlite` by default, or `OPENBODY_LOCAL_DB_PATH`). It computes daily summaries locally and syncs only those summaries. If the store is missing, sync fails with a clear message instead of inventing demo rows.

## Requirements

- macOS
- Node.js 22 or newer
- pnpm
- A checkout of the OpenBody repo
- The OpenBody web app running, unless `OPENBODY_API_URL` points somewhere else

Run every command from the repo root.

## Quick start

```bash
pnpm helper install   # create ~/.config/openbody/config.json (mode 0600)
pnpm helper pair      # pair your strap
pnpm helper sync      # send the first 14-day snapshot
pnpm helper status    # show config, pairing, and last sync
pnpm helper start     # sync every 15 minutes; Ctrl+C to stop
```

`pnpm helper` with no command prints the same list.

## Commands

| Command | What it does |
| --- | --- |
| `install` | Creates `~/.config/openbody/config.json` with safe defaults and mode `0600`. If the file already exists, its values are kept and the file is rewritten with secure permissions. |
| `pair` | Reads the paired device name from the local store, stores `pairedAt` and the device name, and prints the device. |
| `sync` | Reads the config, collects a snapshot, POSTs it to the OpenBody app, and prints `{"inserted":{"daily":…,"sleep":…,"workouts":…}}`. Exits non-zero on network or HTTP errors. |
| `status` | Prints the config path, device, API URL, redacted token, pairing state, and last sync. It never calls the API and never prints the full token. |
| `start` | Syncs once immediately, then every 15 minutes. Prints one line per run and keeps going after a failed run. Press Ctrl+C to stop. |

## Configuration

Config lives at `~/.config/openbody/config.json`, is written atomically, and is always mode `0600`.

```json
{
  "apiUrl": "http://localhost:3000",
  "token": "<your sync token>",
  "deviceName": "OpenBody Strap",
  "pairedAt": null
}
```

After a successful sync, the helper also stores `lastSync` with the timestamp and inserted counts.
`status` shows it when present.

### Environment variables

| Variable | Default | Used for |
| --- | --- | --- |
| `OPENBODY_API_URL` | `http://localhost:3000` | Base URL of the OpenBody web app. |
| `OPENBODY_SYNC_TOKEN` | none — required | Bearer token for `POST /api/ingest`. |

Environment variables are read when the config is first created. To change them later, edit the
config file, or delete it and run `install` again. `status` only ever shows a redacted token.

`pair`, `sync`, and `start` exit with a readable error if the config is missing:

```text
No config found at /Users/you/.config/openbody/config.json.
Run "pnpm helper install" first.
```

## What syncs

Each snapshot contains up to 14 days of daily metrics, recent sleep sessions, and recent
workouts from the local store.

Only summaries leave the Mac. The collector reads deterministic data from the store, so rerunning
`sync` produces the same payload. The server upserts daily rows by `day`, sleep sessions by
`night`, and workouts by `start`, which makes repeat syncs idempotent.

### Ingest contract

```text
POST {apiUrl}/api/ingest
Authorization: Bearer {token}
Content-Type: application/json

{ "daily": [...], "sleep": [...], "workouts": [...] }
```

Requests time out after 15 seconds. A non-2xx response is a failed sync and exits non-zero. A `401`
means the token in the config does not match the app's `OPENBODY_SYNC_TOKEN`.

## Collector interface

`helper/collector.ts` defines the seam between the CLI and the data source:

```ts
export interface Collector {
  pair(): Promise<string>;
  snapshot(): Promise<{
    daily: DailyMetric[];
    sleep: SleepSession[];
    workouts: Workout[];
  }>;
}
```

`LocalDbCollector` implements this interface today. A direct BLE collector can implement the same
interface; `helper/index.ts` creates the collector once, and the commands stay unchanged. No other
collector app is needed — the helper is OpenBody.

## Development

```bash
pnpm exec tsc --noEmit                  # typecheck the repo
pnpm tsx helper/index.ts status         # run without the package script
```

The helper is a separate Node process. It does not import Next.js server code; it imports only
types from `lib/types.ts`, and only with `import type`.

## Troubleshooting

- **`Could not reach http://localhost:3000/api/ingest`** — start the app with `pnpm dev`, or set
  `OPENBODY_API_URL` to the right base URL.
- **`HTTP 401`** — the token in `~/.config/openbody/config.json` does not match the app. Update the
  config or reinstall with `OPENBODY_SYNC_TOKEN` set.
- **`Config at … is not valid JSON`** — fix the file, or delete it and run `pnpm helper install`.
- **Check permissions** — `ls -l ~/.config/openbody/config.json` should show `-rw-------`.
- **Start over** — `rm ~/.config/openbody/config.json && pnpm helper install`.

`sync` and `start` never print the token or the payload values.
