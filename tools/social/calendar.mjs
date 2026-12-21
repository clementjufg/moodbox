// Calendrier de publication : 30 jours × 5 publications, avec fichier et légende prête à coller.
// usage : node tools/social/calendar.mjs  →  store/social/calendrier.md et calendrier.csv
import { readFileSync, writeFileSync } from 'node:fs';
import { DAYS, DUELS, QUIZ, SITUATIONS, QUOTES, QUESTIONS, VIDEOS } from '../../store/social/bank-data.mjs';

const moods = JSON.parse(readFileSync('src/data/moods.json', 'utf8'));
const ROWS = ['Calme & acoustique', 'Soul, hip-hop & racines', 'Love making', 'Électronique', 'Rock', 'Cinéma, séries & jeux vidéo', 'Concert classique & grand jazz', 'Fêtes & saisons', 'Machine à remonter le temps', 'Urbain'];
const EN = ['', 'Très calme', 'Calme', 'Modéré', 'Énergique', 'Intense'];
const WD = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const by = (id) => moods.find((m) => m.id === id);
const art = (m, n = 3) => [...new Set(m.tracks.map((t) => t.artist))].slice(0, n);
const plain = (h) => h.replace(/<br>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (m) => '#' + (m.tags.find((t) => !['sexy', 'sex', 'sensuel'].includes(t)) || 'musique').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '');
const HT = '#playlist #musique #moodbox';
const LINK = 'Lien en bio.';
const VID_TXT = {
  'comment-ca-marche': 'Un univers, un mood, une playlist. 3 gestes et la musique se lance dans Apple Music, Spotify ou Deezer.',
  '10-univers': '10 univers, 10 looks : l\u2019interface change avec ta musique. Lequel tu gardes ?',
  'moodmix': 'L\u2019occasion, l\u2019énergie, tes univers : MoodMix compose 100 titres pour ta soirée.',
  'surprise': 'Pas d\u2019idée ? Touche Surprise, un titre tombe au hasard. Encore. Et encore.',
  'recherche': 'Tape une envie, on te trouve le mood qui va avec.',
  'un-mood': 'Warehouse 4 h du mat\u2019 : sombre, hypnotique, 100 titres choisis à la main.',
};
const vids = Object.keys(VIDEOS);

// Textes par type de visuel
const cap = {
  mood: (m) => `${m.name}. ${m.desc}\n${EN[m.energy]} · ${m.bpm} bpm · avec ${art(m).join(', ')}…\n100 titres dans Mood Box. ${LINK}\n${HT} ${tag(m)}`,
  smood: (m) => `Sticker lien vers Mood Box + sticker musique d\u2019un titre de ${art(m, 1)[0]}.`,
  pq: ([s, id]) => { const m = by(id); return `Pour quand ${s} : ${m.name}.\n${m.desc}\nEnregistre-le pour la prochaine fois. ${LINK}\n${HT}`; },
  duel: ([a, b]) => `${by(a).name} ou ${by(b).name} ? Une seule réponse en commentaire.\n${HT}`,
  quiz: (id) => { const m = by(id); return `${art(m).join(', ')} : ils sont tous dans le même mood. Lequel ? Réponds en commentaire avant de glisser.\n${HT}`; },
  quote: (q) => `${plain(q)}\nMood Box, le jukebox à humeurs. ${LINK}\n${HT}`,
  univ: (r) => `Univers ${'ABCDEFGHIJ'[r]} : ${ROWS[r]}. 10 moods de 100 titres et une interface à part. Glisse pour en découvrir 5.\n${HT}`,
  jour: ([d, , sub, slots]) => `Ton ${d} en 5 moods. ${sub}\n${slots.map(([h, id]) => h + ' ' + by(id).name).join(' · ')}\nEnregistre pour ${d} prochain. ${LINK}\n${HT}`,
};

// Files de contenus (consommées dans l'ordre)
const order = (stride, start) => Array.from({ length: 100 }, (_, i) => moods[(start + i * stride) % 100]);
const storyMoods = order(37, 3), feedMoods = order(53, 11).filter((m) => !storyMoods.slice(0, 30).includes(m));
let iS = 0, iF = 0, iPq = 0, iDu = 0, iQz = 0, iQo = 0, iU = 0, iSd = 0, iSq = 0, iXd = 0, iXq = 0, iV = 0;

const rows = [];
for (let j = 1; j <= 30; j++) {
  const wd = WD[(j - 1) % 7], day = [];
  // 08:30 · story mood du jour
  const sm = storyMoods[iS++];
  day.push(['08:30', 'Instagram story', 'Mood du jour', `bank/stories-mood/smood-${sm.id}.png`, cap.smood(sm)]);
  // 12:30 · post du midi : semaine 1 = carrousel du jour, ensuite rotation
  if (j <= 7) {
    const d = DAYS.find((x) => x[0] === wd);
    day.push(['12:30', 'Instagram carrousel', 'Ta semaine en moods', `bank/semaine/jour-${wd}-1…7.png`, cap.jour(d)]);
  } else {
    const k = ['pq', 'mood', 'duel', 'quiz', 'pq', 'mood', 'quote'][(j - 8) % 7];
    if (k === 'pq') { const s = SITUATIONS[iPq++]; day.push(['12:30', 'Instagram post', 'Pour quand…', `bank/pour-quand/pq-${iPq}.png`, cap.pq(s)]); }
    if (k === 'mood') { const m = feedMoods[iF++]; day.push(['12:30', 'Instagram post', 'Mood du jour', `bank/mood-du-jour/mood-${m.id}.png`, cap.mood(m)]); }
    if (k === 'duel') { const d = DUELS[iDu++]; day.push(['12:30', 'Instagram post', 'Duel', `bank/duels/duel-${iDu}.png`, cap.duel(d)]); }
    if (k === 'quiz') { const q = QUIZ[iQz++]; day.push(['12:30', 'Instagram carrousel', 'Quiz', `bank/quiz/quiz-${iQz}-q.png + quiz-${iQz}-r.png`, cap.quiz(q)]); }
    if (k === 'quote') { const q = QUOTES[iQo++]; day.push(['12:30', 'Instagram post', 'Accroche', `bank/accroches/quote-${iQo}.png`, cap.quote(q)]); }
  }
  // 13:00 · X, en alternance duel / accroche
  if (j % 2) { const d = DUELS[iXd++]; day.push(['13:00', 'X', 'Duel (sondage X)', `bank/x/xduel-${iXd}.png`, `${by(d[0]).name} ou ${by(d[1]).name} ?\nSondage : ${by(d[0]).name} / ${by(d[1]).name}`]); }
  else { const q = QUOTES[(iXq++ + 8) % QUOTES.length]; day.push(['13:00', 'X', 'Accroche', `bank/x/xquote-${((iXq - 1 + 8) % QUOTES.length) + 1}.png`, `${plain(q)} 100 moods, 100 titres chacun : https://moodboxing.cjunes.workers.dev/`]); }
  // 18:30 · story interactive : sondage, question, vidéo
  const k2 = ['sduel', 'sq', 'vid'][(j - 1) % 3];
  if (k2 === 'sduel') { const n = (iSd++ % DUELS.length) + 1, d = DUELS[n - 1]; day.push(['18:30', 'Instagram story', 'Sondage', `bank/stories-duel/sduel-${n}.png`, `Sticker sondage : « ${by(d[0]).name} » / « ${by(d[1]).name} ». Le lendemain, story du gagnant.`]); }
  if (k2 === 'sq') { const n = (iSq++ % QUESTIONS.length) + 1; day.push(['18:30', 'Instagram story', 'Question', `bank/stories-question/sq-${n}.png`, `Sticker question « ${QUESTIONS[n - 1]} ». Republier les meilleures réponses en story.`]); }
  if (k2 === 'vid') { const v = vids[(iSq + iSd + iV++) % vids.length]; day.push(['18:30', 'Instagram story', 'Vidéo', `videos/${v}.mp4`, `Sticker lien « Essayer Mood Box ».`]); }
  // 21:00 · reel ou carrousel du soir
  const k3 = ['reel', 'univ', 'quote', 'univ'][(j - 1) % 4];
  if (k3 === 'reel') { const v = vids[Math.floor((j - 1) / 4) % vids.length]; day.push(['21:00', 'Instagram reel + TikTok', 'Vidéo', `videos/${v}.mp4`, `${VID_TXT[v]}\n${LINK}\n${HT}`]); }
  if (k3 === 'univ') {
    if (iU < 10) { const r = iU++; day.push(['21:00', 'Instagram carrousel', 'Univers', `bank/univers/u${r}-1…7.png`, cap.univ(r)]); }
    else { const m = feedMoods[iF++]; day.push(['21:00', 'Instagram post', 'Mood du jour', `bank/mood-du-jour/mood-${m.id}.png`, cap.mood(m)]); }
  }
  if (k3 === 'quote') { const q = QUOTES[iQo++]; day.push(['21:00', 'Instagram post', 'Accroche', `bank/accroches/quote-${iQo}.png`, cap.quote(q)]); }
  day.forEach((d) => rows.push([j, wd, ...d]));
}

const md = ['# Mood Box · calendrier 30 jours (5 publications par jour)', '',
  'Généré par `node tools/social/calendar.mjs`. J1 tombe un lundi. Chemins relatifs à `store/social/`. Légendes prêtes à coller.', ''];
for (let j = 1; j <= 30; j++) {
  const r = rows.filter((x) => x[0] === j);
  md.push(`## J${j} · ${r[0][1]}`, '', '| Heure | Où | Type | Fichier | Texte |', '| --- | --- | --- | --- | --- |');
  r.forEach(([, , h, w, t, f, c]) => md.push(`| ${h} | ${w} | ${t} | \`${f}\` | ${c.replace(/\|/g, '/').replace(/\n/g, '<br>')} |`));
  md.push('');
}
writeFileSync('store/social/calendrier.md', md.join('\n'));
const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
writeFileSync('store/social/calendrier.csv', '\ufeff' + [['jour', 'jour de semaine', 'heure', 'où', 'type', 'fichier', 'texte'], ...rows].map((r) => r.map(q).join(';')).join('\n'));
console.log(rows.length, 'publications');
