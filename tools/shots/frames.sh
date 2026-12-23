#!/bin/sh
# Versions marketing (légende + capture) des captures brutes, en 1320 × 2868.
# usage : sh tools/shots/frames.sh   (sert le dépôt sur le port 8765 le temps des captures)
set -e
C=${CAPTURE:-/tmp/moodbox-capture}
[ -x "$C" ] || swiftc -O tools/shots/capture.swift -o "$C"
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & P=$!
trap 'kill $P' EXIT
sleep 1
O=store/screenshots/fr-FR; mkdir -p $O
U='http://127.0.0.1:8765/store/screenshots/frame.html'
f() { "$C" "$U?img=raw/$1.png&t=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$2")&s=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$3")" "$O/$1.png" ''; }
f 01-accueil "Choisis ton humeur." "100 moods, 10 000 titres choisis à la main."
f 02-electronique "10 univers, 10 looks." "Chaque univers a sa propre interface."
f 03-mood-club "Le bon tempo, direct." "Énergie et BPM pour chaque mood."
f 04-mood-velours "100 titres par mood." "Lance-les dans ton service de musique."
f 05-calme "Du plus calme…" "…au plus intense, en un geste."
f 06-moodmix "MoodMix." "Quelques questions, un mix sur mesure à partager."
