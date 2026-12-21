#!/bin/sh
# Rend les visuels réseaux sociaux (store/social/visuals.html) en PNG dans store/social/png/.
set -e
C=${CAPTURE:-/tmp/moodbox-capture}
[ -x "$C" ] || swiftc -O tools/shots/capture.swift -o "$C"
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & P=$!
trap 'kill $P' EXIT
sleep 1
O=store/social/png; mkdir -p $O
U='http://127.0.0.1:8765/store/social/visuals.html?v='
r() { SHOT_W=$2 SHOT_H=$3 SHOT_SCALE=$4 "$C" "$U$1" "$O/$1.png" ''; }
r avatar 360 360 3                     # 1080 × 1080, photo de profil
r banner-x 750 250 2                   # 1500 × 500, bannière X
for v in post-lancement post-humeur post-univers ca-1 ca-2 ca-3 ca-4 ca-5 cb-1 cb-2 cb-3 cb-4 cb-5 cb-6 cb-7; do r $v 360 450 3; done   # 1080 × 1350 (4:5)
r post-main 360 360 3                  # 1080 × 1080
for v in story-lancement story-sondage story-moodmix; do r $v 360 640 3; done   # 1080 × 1920
