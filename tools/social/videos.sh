#!/bin/sh
# Vidéos story (MP4 1080 × 1920) de l'appli en usage, dans store/social/videos/.
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/videos.sh [vidéo]
set -e
B=${BASE:-http://localhost:5173/}
X=${BATCH:-/tmp/moodbox-batch}; R=${RECORD:-/tmp/moodbox-record}; T=${TMPDIR:-/tmp}/moodbox-vid-tpl
[ -x "$X" ] || swiftc -O tools/social/batch.swift -o "$X"
[ -x "$R" ] || swiftc -O tools/social/record.swift -o "$R"
mkdir -p "$T" store/social/videos
node --input-type=module -e "
import { VIDEOS } from './store/social/bank-data.mjs';
for (const id of [...Object.values(VIDEOS).flat().map((v) => v[0]), 'end']) console.log('${B}store/social/bank.html?v=vid-' + id, '$T/vid-' + id + '.png', 360, 640, 3);
" | "$X" >/dev/null
for f in tools/social/scenes/*.js; do
  n=$(basename "$f" .js); [ -n "$1" ] && [ "$1" != "$n" ] && continue
  "$R" "$B" "store/social/videos/$n.mp4" "$T" "$f"
done
