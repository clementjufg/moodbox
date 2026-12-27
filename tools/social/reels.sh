#!/bin/sh
# Reels Instagram et Facebook en MP4, avec leur son original, dans prive/reels/.
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/reels.sh [univers situation vendredi devine histoire]
set -e
B=${BASE:-http://localhost:5173/}; X=${OUTILS:-${TMPDIR:-/tmp}/moodbox-reels}; O=${OUT:-prive/reels}
mkdir -p "$O" "$X"
for t in reel son; do [ "$X/$t" -nt tools/social/$t.swift ] || swiftc -O tools/social/$t.swift -o "$X/$t" 2>/dev/null; done
V=${@:-univers situation vendredi devine histoire}
node tools/social/sons.mjs "$X" $V
for v in $V; do
  ( "$X/reel" "${B}store/social/reels.html?fixe&v=$v" "$X/$v.mp4" && afconvert -f m4af -d aac -b 192000 "$X/$v.wav" "$X/$v.m4a" && "$X/son" "$X/$v.mp4" "$X/$v.m4a" "$O/$v.mp4" ) &
done
wait
