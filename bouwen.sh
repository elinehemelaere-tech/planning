#!/bin/bash
# Bouwt de Mac-app en de twee zip-bestanden opnieuw vanuit docs/index.html.
# Gebruik: ./bouwen.sh   (resultaat komt in de map dist/)
set -e
cd "$(dirname "$0")"
DIST=dist
APP="$DIST/Mijn Planning.app"
rm -rf "$DIST"; mkdir -p "$DIST"

# --- Mac-app ---
osacompile -l JavaScript -s -o "$APP" mac/app.js
cp docs/index.html "$APP/Contents/Resources/planning.html"
cp mac/check.js "$APP/Contents/Resources/controle.txt"
osascript -l JavaScript mac/icon.js "$PWD/$DIST/icon.png"
mkdir "$DIST/icon.iconset"
for sz in 16 32 128 256 512; do
  sips -z $sz $sz "$DIST/icon.png" --out "$DIST/icon.iconset/icon_${sz}x${sz}.png" >/dev/null
  sips -z $((sz*2)) $((sz*2)) "$DIST/icon.png" --out "$DIST/icon.iconset/icon_${sz}x${sz}@2x.png" >/dev/null
done
iconutil -c icns "$DIST/icon.iconset" -o "$APP/Contents/Resources/applet.icns"
rm -f "$APP/Contents/Resources/Assets.car"
plutil -remove CFBundleIconName "$APP/Contents/Info.plist" 2>/dev/null || true
plutil -replace CFBundleName -string "Mijn Planning" "$APP/Contents/Info.plist"
plutil -replace CFBundleIdentifier -string be.mijnplanning.app "$APP/Contents/Info.plist"
codesign --force --deep -s - "$APP"
ditto -c -k --keepParent "$APP" "$DIST/Mijn Planning Mac.zip"

# --- Windows-pakket ---
W="$DIST/windows/Mijn Planning"
mkdir -p "$W/bestanden"
cp windows/Installeren.bat windows/LEESMIJ.txt "$W/"
cp windows/installeren.ps1 windows/verwijderen.ps1 windows/Verwijderen.bat windows/planning.ico "$W/bestanden/"
cp docs/index.html "$W/bestanden/planning.html"
(cd "$DIST/windows" && zip -r -X -q "../Mijn Planning Windows.zip" "Mijn Planning")

rm -rf "$DIST/windows" "$DIST/icon.iconset" "$DIST/icon.png"
echo "Klaar! Zie de map dist/:"
ls -1 "$DIST"
