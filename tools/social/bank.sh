#!/bin/sh
# Rend la banque de visuels (store/social/bank.html) en PNG dans store/social/bank/<série>/.
# Prérequis : serveur de dev lancé (npm run dev). usage : sh tools/social/bank.sh [filtre]
set -e
B=${BASE:-http://localhost:5173/}
X=${BATCH:-/tmp/moodbox-batch}
[ -x "$X" ] || swiftc -O tools/social/batch.swift -o "$X"
node --input-type=module -e "
import { readFileSync, mkdirSync } from 'node:fs';
import { catalog, FMT } from './store/social/bank-data.mjs';
const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8'));
const dir = (id) => ({ jour: 'semaine', mood: 'mood-du-jour', smood: 'stories-mood', duel: 'duels', sduel: 'stories-duel', xduel: 'x', quiz: 'quiz', pq: 'pour-quand', quote: 'accroches', xquote: 'x', sq: 'stories-question' })[id.split('-')[0]] ?? 'univers';
const f = process.argv[1] || '';
for (const [id, fmt] of catalog(moods)) {
  if (f && !id.startsWith(f)) continue;
  const d = 'store/social/bank/' + dir(id); mkdirSync(d, { recursive: true });
  const [w, h, s] = FMT[fmt];
  console.log('${B}store/social/bank.html?v=' + id, d + '/' + id + '.png', w, h, s);
}" "$1" | "$X"
