#!/bin/sh
# Versions marketing (légende + capture) des captures brutes store/screenshots/raw/<langue>-<n>.png, en 1206 × 2622 (taille acceptée par App Store Connect).
# usage : sh tools/shots/frames.sh   (sert le dépôt sur le port 8765 le temps des captures)
set -e
C=${CAPTURE:-/tmp/moodbox-capture}
[ -x "$C" ] || swiftc -O tools/shots/capture.swift -o "$C"
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & P=$!
trap 'kill $P' EXIT
sleep 1
U='http://127.0.0.1:8765/store/screenshots/frame.html'
q() { python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$1"; }
f() {
  O=store/screenshots/$1; mkdir -p "$O"
  SHOT_W=440 SHOT_H=956 SHOT_SCALE=3 "$C" "$U?img=raw/${1%-*}-$2.png&t=$(q "$3")&s=$(q "$4")" "$O/$2.png" ''
  sips -z 2622 1206 "$O/$2.png" >/dev/null
}
f fr-FR 01-accueil "Choisis ton humeur." "100 moods, 10 000 titres choisis à la main."
f fr-FR 02-univers "10 univers, 10 looks." "Chaque univers a sa propre interface."
f fr-FR 03-histoire "L’histoire du jour." "Une anecdote de musique à lire en une minute."
f fr-FR 04-playlist "100 titres par mood." "Lance-les dans ton appli de musique."
f fr-FR 05-moodmix "Un mix à ton goût." "51 styles, trois questions, 100 titres."
f fr-FR 06-calme "Du plus calme…" "…au plus intense, en un geste."
f en-GB 01-accueil "Pick your mood." "100 moods, 10,000 hand-picked tracks."
f en-GB 02-univers "10 worlds, 10 looks." "Every world has its own interface."
f en-GB 03-histoire "Story of the day." "A music anecdote to read in one minute."
f en-GB 04-playlist "100 tracks per mood." "Play them in your music app."
f en-GB 05-moodmix "A mix to your taste." "51 styles, three questions, 100 tracks."
f en-GB 06-calme "From calm…" "…to intense, in one tap."
f es-ES 01-accueil "Elige tu mood." "100 moods, 10 000 canciones elegidas a mano."
f es-ES 02-univers "10 universos, 10 looks." "Cada universo tiene su propia interfaz."
f es-ES 03-histoire "La historia del día." "Una anécdota musical para leer en un minuto."
f es-ES 04-playlist "100 canciones por mood." "Escúchalas en tu app de música."
f es-ES 05-moodmix "Un mix a tu gusto." "51 estilos, tres preguntas, 100 canciones."
f es-ES 06-calme "De lo más tranquilo…" "…a lo más intenso, en un toque."
