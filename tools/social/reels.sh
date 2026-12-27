#!/bin/sh
# Reels Instagram et Facebook en MP4, musique comprise, dans prive/reels/ (hors dépôt : les boucles ne se redistribuent pas seules).
# Prérequis : serveur de dev lancé (npm run dev), boucles GarageBand installées.
# usage : sh tools/social/reels.sh [cestquoi univers situation vendredi devine histoire]
set -e
B=${BASE:-http://localhost:5173/}; T=${TMPDIR:-/tmp}; X=${REEL:-$T/moodbox-reel}; S=${SON:-$T/moodbox-son}; O=${OUT:-prive/reels}
[ "$X" -nt tools/social/reel.swift ] || swiftc -O tools/social/reel.swift -o "$X"
[ "$S" -nt tools/social/son.swift ] || swiftc -O tools/social/son.swift -o "$S"
mkdir -p "$O"; W=$(mktemp -d)
un() {
  m=$1; [ "$1" = cestquoi ] && m=doux
  k=$(node tools/social/musique.mjs $m "$W/$1.wav" | awk '{print $NF}')   # la vidéo suit le tempo du morceau
  afconvert -f m4af -d aac -b 256000 "$W/$1.wav" "$W/$1.m4a"
  "$X" "${B}store/social/reels.html?fixe&v=$1&k=$k" "$W/$1.mp4"
  "$S" "$W/$1.mp4" "$W/$1.m4a" "$O/$1.mp4"
  echo "$1 ok (k $k)"
}
for v in ${@:-cestquoi univers situation vendredi devine histoire}; do un "$v" & done
wait; rm -r "$W"
