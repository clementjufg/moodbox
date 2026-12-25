#!/bin/sh
# Capture l'écran de chaque mood dans l'appli pour les stories : store/social/ecrans/<id>.jpg
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/ecrans.sh <id> [<id>…]
set -e
B=${BASE:-http://localhost:5173/}
C=${CAPTURE:-/tmp/moodbox-capture}
[ -x "$C" ] || swiftc -O tools/shots/capture.swift -o "$C"
T=$(mktemp -d); mkdir -p store/social/ecrans
export SHOT_W=390 SHOT_H=780 SHOT_SCALE=2
for id in "$@"; do
  "$C" "$B#m/$id" "$T/$id.png" 'localStorage.setItem("moodbox-mobile-prefs",JSON.stringify({skin:"auto",anim:false,recent:[],last:null,platform:"apple"}));document.querySelector("[data-i-close]")?.click();await s(900);'
done
# Bande du haut prolongée pour l'encoche du téléphone
node --input-type=module -e "
import sharp from 'sharp'; import { readdirSync } from 'node:fs';
for (const f of readdirSync('$T')) await sharp('$T/' + f).flatten().extend({ top: 64, extendWith: 'copy' }).jpeg({ quality: 88 }).toFile('store/social/ecrans/' + f.replace('.png', '.jpg'));"
