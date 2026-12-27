#!/bin/sh
# Reels Instagram et Facebook en MP4, muets (la musique se pose dans Instagram ou Buffer), dans prive/reels/.
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/reels.sh [cestquoi univers situation vendredi devine histoire]
set -e
B=${BASE:-http://localhost:5173/}; X=${REEL:-${TMPDIR:-/tmp}/moodbox-reel}; O=${OUT:-prive/reels}
[ "$X" -nt tools/social/reel.swift ] || swiftc -O tools/social/reel.swift -o "$X"
mkdir -p "$O"
for v in ${@:-cestquoi univers situation vendredi devine histoire}; do "$X" "${B}store/social/reels.html?fixe&v=$v" "$O/$v.mp4" & done
wait
# Avec musique (premier reel) : node tools/social/musique.mjs "Disco Dreams" m.wav ; afconvert -f m4af -d aac -b 256000 m.wav m.m4a ;
# swift tools/social/son.swift prive/reels/cestquoi.mp4 m.m4a sortie.mp4   (k affiché par musique.mjs : ajouter &k=… à l'adresse du rendu)
