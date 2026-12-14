#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

APP="dist/OpenBody Helper.app"
BUILD="macapp/build"
ICONSET="$BUILD/AppIcon.iconset"

rm -rf "$APP" "$BUILD/AppIcon.icns" "$ICONSET"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$ICONSET" public/downloads

swiftc -O -swift-version 5 \
  -framework AppKit -framework Foundation -lsqlite3 \
  -o "$BUILD/OpenBodyHelper" macapp/OpenBodyHelper.swift

for size in 16 32 128 256 512; do
  sips -z "$size" "$size" public/icon.png --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z "$double" "$double" public/icon.png --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$BUILD/AppIcon.icns"

cp "$BUILD/OpenBodyHelper" "$APP/Contents/MacOS/OpenBodyHelper"
cp "$BUILD/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
cp macapp/Info.plist "$APP/Contents/Info.plist"

codesign --force --deep --sign - "$APP"
codesign --verify --deep --strict "$APP"

ditto -c -k --keepParent "$APP" public/downloads/OpenBody-Helper-macOS.zip

echo "Built $APP"
echo "Zip: public/downloads/OpenBody-Helper-macOS.zip"
echo "Install: ditto \"$APP\" \"/Applications/OpenBody Helper.app\" && open \"/Applications/OpenBody Helper.app\""
