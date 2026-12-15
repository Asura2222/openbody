# OpenBody Helper for Mac

Menu-bar app that reads the last 14 days from the Mac's local health SQLite
store and syncs daily summaries to OpenBody every 15 minutes.

- Default store: `~/Library/Containers/com.noopapp.noop/Data/Library/Application Support/OpenWhoop/whoop.sqlite`
- Override: `OPENBODY_LOCAL_DB_PATH`
- Config: `~/.config/openbody/config.json` (mode `0600`)
- Token: paste the Helper sync token from <https://openbody.vercel.app/connect>
  using the menu item **Configure Sync Token…**

The app is an unsigned beta build (ad-hoc signed). macOS Gatekeeper blocks it on
first launch. Right-click **OpenBody Helper** → **Open**, or go to **System
Settings → Privacy & Security → Open Anyway**. If you are comfortable in
Terminal, remove the download quarantine:

```bash
xattr -dr com.apple.quarantine "/Applications/OpenBody Helper.app"
```

It is arm64-only and requires macOS 13+.

## Build

```bash
chmod +x macapp/build.sh
./macapp/build.sh
```

The script compiles `OpenBodyHelper.swift`, builds the icon, creates
`dist/OpenBody Helper.app`, and writes `public/downloads/OpenBody-Helper-macOS.zip`.

## Install locally

```bash
ditto "dist/OpenBody Helper.app" "/Applications/OpenBody Helper.app"
open "/Applications/OpenBody Helper.app"
```

## Test sync without the UI

```bash
"/Applications/OpenBody Helper.app/Contents/MacOS/OpenBodyHelper" --sync-once
```

The app never sends raw samples. It only posts daily summaries, sleep sessions,
and workouts. It reads the local store read-only.
