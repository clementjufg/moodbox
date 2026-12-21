#!/bin/sh
# Captures App Store brutes (1320 × 2868) depuis le serveur de dev (npm run dev).
# usage : sh tools/shots/shots.sh [url de base]
set -e
B=${1:-http://localhost:5173/}
C=${CAPTURE:-/tmp/moodbox-capture}
[ -x "$C" ] || swiftc -O tools/shots/capture.swift -o "$C"
O=store/screenshots/raw; mkdir -p $O
enter='document.querySelector("[data-i-enter]")?.click();await s(500);'
row() { echo "$enter document.querySelector('[data-i-row=\"$1\"]')?.click();await s(600);"; }
"$C" "$B" $O/01-accueil.png ''
"$C" "$B" $O/02-electronique.png "$(row 3)"
"$C" "$B#m/session-tb03" $O/03-mood-club.png 'document.querySelector("[data-i-close]")?.click();await s(400);'
"$C" "$B#m/sous-les-draps" $O/04-mood-velours.png 'document.querySelector("[data-i-close]")?.click();await s(400);'
"$C" "$B" $O/05-calme.png "$(row 0)"
"$C" "$B" $O/06-moodmix.png "$enter document.querySelector('[data-i-row=\"5\"]')?.click();await s(500);document.querySelector('[data-tab=\"mix\"]')?.click();await s(600);"
