// Contenus de la banque réseaux sociaux (visuels de bank.html, calendrier de tools/social/calendar.mjs).
// Les moods sont désignés par leur id (src/data/moods.json).

/** Ta semaine en moods : 5 heures par jour. [heure, id du mood] */
export const DAYS = [
  ['lundi', 'Ton lundi<br>en 5 moods.', 'Du réveil difficile au calme retrouvé.', [['7 h', 'lofi-beats'], ['9 h', 'cafe-focus'], ['11 h', 'deep-work'], ['15 h', 'coup-de-boost'], ['21 h', 'piano-solo']]],
  ['mardi', 'Ton mardi<br>en 5 moods.', 'Le jour où personne n\u2019attend rien de toi.', [['8 h', 'soul-motown'], ['12 h', 'bossa-nova'], ['16 h', 'hip-hop-golden'], ['19 h', 'cardio'], ['23 h', 'insomnie']]],
  ['mercredi', 'Ton mercredi<br>en 5 moods.', 'Milieu de semaine, le moral remonte.', [['8 h', 'pop-sucree'], ['11 h', 'ghibli'], ['14 h', 'jeux-video'], ['18 h', 'neo-soul'], ['21 h', 'space-opera']]],
  ['jeudi', 'Ton jeudi<br>en 5 moods.', 'Le vendredi des impatients.', [['9 h', 'city-pop'], ['13 h', 'funk'], ['18 h', 'afterwork'], ['21 h', 'uk-garage'], ['1 h', 'route-de-nuit']]],
  ['vendredi', 'Ton vendredi<br>en 5 moods.', 'De la dernière réunion à la dernière note.', [['9 h', 'nostalgie-80s'], ['15 h', 'french-touch'], ['19 h', 'apero-soleil'], ['23 h', 'rave-90s'], ['4 h', 'warehouse']]],
  ['samedi', 'Ton samedi<br>en 5 moods.', 'Grasse mat\u2019, marché, soirée.', [['10 h', 'summer-of-love'], ['13 h', 'reggae-roots'], ['17 h', 'indie-britpop'], ['21 h', 'variete'], ['1 h', 'acid-a-fond']]],
  ['dimanche', 'Ton dimanche<br>en 5 moods.', 'Du premier café au dernier verre.', [['9 h', 'reveil'], ['11 h', 'dimanche-lent'], ['15 h', 'pluie'], ['19 h', 'coucher-soleil'], ['22 h', 'fete-maison']]],
];

/** Duels « ce mood ou celui-là ». */
export const DUELS = [
  ['grunge-90s', 'indie-britpop'], ['boom-bap', 'g-funk'], ['punk-77', 'headbang'], ['baroque', 'romantiques'], ['bebop', 'jazz-modal'],
  ['annees-80', 'annees-90'], ['french-touch', 'uk-garage'], ['reggaeton', 'dancehall'], ['trap', 'drill'], ['soul-motown', 'funk'],
  ['western', 'espionnage'], ['ghibli', 'jeux-video'], ['noel', 'halloween'], ['cafe-focus', 'deep-work'], ['reveil', 'insomnie'],
  ['apero-soleil', 'afterwork'], ['nostalgie-80s', 'city-pop'], ['rnb-2000', 'neo-soul'], ['oldies', 'british-invasion'], ['cosmique', 'route-de-nuit'],
  ['chanson-francaise', 'variete'], ['acid-a-fond', 'warehouse'], ['tubes-ete', 'fete-maison'], ['piano-solo', 'jazz-club'], ['space-opera', 'cine-grand-ecran'],
];

/** Quiz « devine le mood » : 3 artistes, la réponse au slide suivant. */
export const QUIZ = ['french-touch', 'grunge-90s', 'punk-77', 'g-funk', 'bossa-nova', 'soul-motown', 'rave-90s', 'city-pop', 'western', 'espionnage', 'big-band', 'reggae-roots', 'indie-britpop', 'annees-80', 'apero-soleil'];

/** « Pour quand… » : une situation, un mood. */
export const SITUATIONS = [
  ['tu ranges l\u2019appart', 'funk'], ['tu cours ton premier 10 km', 'cardio'], ['il pleut un dimanche', 'pluie'], ['le dossier ne peut pas attendre', 'deep-work'],
  ['tu fais la vaisselle à deux', 'chanson-francaise'], ['tu rentres de soirée à 5 h', 'route-de-nuit'], ['les invités arrivent dans 10 minutes', 'fete-maison'],
  ['tu as besoin de crier un bon coup', 'defouloir'], ['tu révises tes partiels', 'lofi-beats'], ['tu cuisines un dimanche soir', 'bossa-nova'],
  ['le sommeil ne vient pas', 'insomnie'], ['tu prends la route des vacances', 'tubes-ete'], ['tu traverses le désert en voiture', 'stoner'],
  ['tu lis au coin du feu', 'automne'], ['tu bois un verre en terrasse', 'apero-soleil'], ['tu ressors ta vieille console', 'jeux-video'],
  ['il est 15 h et tu piques du nez', 'coup-de-boost'], ['tu prépares un dîner aux chandelles', 'neo-soul'], ['tu regardes la mer', 'coucher-soleil'],
  ['tu as 16 ans dans ta tête', 'grunge-90s'], ['tu soulèves de la fonte', 'hard-rock-70s'], ['tu travailles dans un café', 'cafe-focus'],
  ['tu décores le sapin', 'noel'], ['tu rêves d\u2019ailleurs', 'ailleurs'], ['tu lances un marathon de films', 'cine-grand-ecran'],
  ['tu dessines sans regarder l\u2019heure', 'cosmique'], ['tu danses seul·e dans la cuisine', 'pop-sucree'], ['tu attends le dernier métro', 'uk-garage'],
  ['tout le monde chante faux', 'one-hit-wonders'], ['tu repeins ton salon', 'city-pop'], ['tu ouvres les fenêtres en grand', 'printemps'],
];

/** Accroches en grand. */
export const QUOTES = [
  'Une humeur,<br>une playlist.', 'Pas d\u2019algorithme qui tourne en rond.', 'Le jukebox qui te demande comment ça va.', 'Ton humeur a enfin sa bande-son.',
  '100 titres par mood.<br>Choisis à la main.', 'Du premier café au dernier verre.', 'Le bon tempo, tout de suite.', 'Chaque humeur a son décor.',
  'On ne te demande pas ce que tu aimes. On te demande comment tu vas.', 'Moins de scroll, plus de son.', 'Arrête de chercher quoi écouter.',
  'La musique, rangée par humeur.', 'Même la pluie a sa playlist.', 'Ton lundi mérite mieux que le silence.', 'Il y a un mood pour ça.',
  'Sans compte.<br>Sans pub.<br>Avec du son.', 'Très calme, posé… ou intense ?', 'Tu choisis l\u2019humeur. On choisit les morceaux.',
  'Jamais deux fois le même artiste à la suite.', 'Tu gardes ton appli de musique. On t\u2019apporte la playlist.', '100 moods.<br>Lequel es-tu ?',
  'Ce soir, c\u2019est quel mood ?', '100 titres par mood. Pas un de moins.', 'Le silence, c\u2019est surfait.',
];

/** Stories question (sticker « Pose-moi une question » ou réponse libre). */
export const QUESTIONS = [
  'Ta chanson du moment ?', 'Le morceau qui te remet de bonne humeur ?', 'Ton son pour courir ?', 'Le titre que tu écoutes en boucle ?',
  'Une chanson pour un lundi matin ?', 'Ton plaisir coupable musical ?', 'Le morceau de ton été ?', 'Il manque quel mood ?',
  'Ton album pour les jours de pluie ?', 'La chanson de ta vie ?',
];

/** Formats en points CSS et échelle de rendu. */
export const FMT = { post: [360, 450, 3], story: [360, 640, 3], square: [360, 360, 3], x: [640, 360, 1.875] };

/** Liste de tous les visuels de la banque : [id, format]. */
export function catalog(moods) {
  const out = [];
  DAYS.forEach(([d]) => { for (let i = 1; i <= 7; i++) out.push(['jour-' + d + '-' + i, 'post']); });
  moods.forEach((m) => { out.push(['mood-' + m.id, 'post'], ['smood-' + m.id, 'story']); });
  for (let r = 0; r < 10; r++) for (let i = 1; i <= 7; i++) out.push(['u' + r + '-' + i, 'post']);
  DUELS.forEach((_, i) => out.push(['duel-' + (i + 1), 'post'], ['sduel-' + (i + 1), 'story'], ['xduel-' + (i + 1), 'x']));
  QUIZ.forEach((_, i) => out.push(['quiz-' + (i + 1) + '-q', 'post'], ['quiz-' + (i + 1) + '-r', 'post']));
  SITUATIONS.forEach((_, i) => out.push(['pq-' + (i + 1), 'post']));
  QUOTES.forEach((_, i) => out.push(['quote-' + (i + 1), 'post'], ['xquote-' + (i + 1), 'x']));
  QUESTIONS.forEach((_, i) => out.push(['sq-' + (i + 1), 'story']));
  return out;
}

/** Vidéos story : gabarits [id, surtitre, légende]. Le scénario de chaque vidéo est dans tools/social/scenes/<vidéo>.js. */
export const VIDEOS = {
  'comment-ca-marche': [['cm-1', 'Étape 1 / 3', 'Choisis un univers.'], ['cm-2', 'Étape 2 / 3', 'Choisis ton mood.'], ['cm-3', 'Étape 3 / 3', 'Lance la playlist.']],
  '10-univers': [['un-1', '10 univers', 'Chaque univers a son look.']],
  'moodmix': [['mx-1', 'MoodMix · 1 / 3', 'Choisis l\u2019occasion.'], ['mx-2', 'MoodMix · 2 / 3', 'Règle l\u2019énergie.'], ['mx-3', 'MoodMix · 3 / 3', '100 titres, mixés pour toi.']],
  'surprise': [['sp-1', 'Surprise', 'Pas d\u2019idée ? Surprise.']],
  'recherche': [['re-1', 'Recherche', 'Tape une envie…'], ['re-2', 'Recherche', '… on te trouve le mood.']],
  'un-mood': [['mo-1', 'Warehouse 4 h du mat\u2019', '100 titres choisis à la main.']],
};
