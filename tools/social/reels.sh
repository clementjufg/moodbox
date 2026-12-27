#!/bin/sh
# Reels Instagram et Facebook en MP4 (sans son), dans store/social/videos/reels/.
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/reels.sh [univers situation vendredi devine histoire]
set -e
B=${BASE:-http://localhost:5173/}; X=${REEL:-${TMPDIR:-/tmp}/moodbox-reel}; O=${OUT:-store/social/videos/reels}
[ "$X" -nt tools/social/reel.swift ] || swiftc -O tools/social/reel.swift -o "$X"
mkdir -p "$O"
for v in ${@:-univers situation vendredi devine histoire}; do "$X" "${B}store/social/reels.html?fixe&v=$v" "$O/$v.mp4"; done
