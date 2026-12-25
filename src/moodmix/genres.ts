// Styles proposés à la question 2 du MoodMix : chacun pointe vers les moods qui le jouent.
// 3 = le cœur du style, 1 = les voisins qui évitent de rejouer une seule playlist.

export interface Genre { id: string; nom: string; w: Record<string, number> }

/** Familles affichées à l'écran, avec leur couleur. Les id sont dans les liens partagés : ne pas les renommer (ni tiret, ni nombre seul). */
export const GENRES: { nom: string; col: string; l: Genre[] }[] = [
  { nom: 'Électro', col: '#e8571e', l: [
    { id: 'house', nom: 'House', w: { afterwork: 3, 'coup-de-boost': 2, 'french-touch': 1 } },
    { id: 'frtouch', nom: 'French Touch', w: { 'french-touch': 3, 'coup-de-boost': 1, afterwork: 1 } },
    { id: 'techno', nom: 'Techno', w: { warehouse: 3, 'deep-work': 1, 'rave-90s': 1, 'session-tb03': 1 } },
    { id: 'acid', nom: 'Acid house', w: { 'acid-a-fond': 3, 'session-tb03': 3, 'rave-90s': 1 } },
    { id: 'rave', nom: 'Trance et rave', w: { 'rave-90s': 3, 'acid-a-fond': 1, warehouse: 1 } },
    { id: 'garage', nom: 'UK garage et bass', w: { 'uk-garage': 3, grime: 1, 'rave-90s': 1 } },
    { id: 'synthwave', nom: 'Synthwave', w: { 'route-de-nuit': 3, 'nostalgie-80s': 1, 'french-touch': 1 } },
    { id: 'downtempo', nom: 'Trip-hop et downtempo', w: { pluie: 3, 'coucher-soleil': 2, 'lofi-beats': 1 } },
    { id: 'ambient', nom: 'Ambient', w: { cosmique: 3, insomnie: 2, 'dimanche-lent': 2 } },
  ] },
  { nom: 'Rap et R&B', col: '#e39b2e', l: [
    { id: 'hiphop', nom: 'Hip-hop', w: { 'hip-hop-golden': 3, 'boom-bap': 3, 'g-funk': 2 } },
    { id: 'trap', nom: 'Trap', w: { trap: 3, drill: 1, 'g-funk': 1 } },
    { id: 'drill', nom: 'Drill', w: { drill: 3, trap: 1, grime: 1 } },
    { id: 'grime', nom: 'Grime', w: { grime: 3, 'uk-garage': 1, drill: 1 } },
    { id: 'lofi', nom: 'Lo-fi', w: { 'lofi-beats': 3, 'cafe-focus': 1, 'boom-bap': 1 } },
    { id: 'electrorap', nom: 'Electro old school', w: { 'electro-rap': 3, 'hip-hop-golden': 1, funk: 1 } },
    { id: 'rnb', nom: 'R&B', w: { 'rnb-2000': 3, 'neo-soul': 2, 'sous-les-draps': 2 } },
  ] },
  { nom: 'Soul, funk et reggae', col: '#ffcf33', l: [
    { id: 'soul', nom: 'Soul', w: { 'soul-motown': 3, 'neo-soul': 2, funk: 1 } },
    { id: 'funk', nom: 'Funk', w: { funk: 3, 'apero-soleil': 1, 'soul-motown': 1 } },
    { id: 'disco', nom: 'Disco', w: { 'apero-soleil': 3, funk: 1, 'french-touch': 1 } },
    { id: 'blues', nom: 'Blues', w: { 'blues-delta': 3, oldies: 1, 'soul-motown': 1 } },
    { id: 'reggae', nom: 'Reggae', w: { 'reggae-roots': 3, dancehall: 1 } },
    { id: 'dancehall', nom: 'Dancehall', w: { dancehall: 3, 'reggae-roots': 1, reggaeton: 1 } },
  ] },
  { nom: 'Rock', col: '#c1121f', l: [
    { id: 'rock60', nom: 'Rock 60s', w: { 'british-invasion': 3, 'summer-of-love': 2, 'trip-psyche': 1 } },
    { id: 'rocknroll', nom: 'Rock’n’roll', w: { oldies: 3, 'annees-50': 2 } },
    { id: 'psyche', nom: 'Rock psychédélique', w: { 'trip-psyche': 3, 'summer-of-love': 1, stoner: 1 } },
    { id: 'hardrock', nom: 'Hard rock', w: { 'hard-rock-70s': 3, 'power-ballads': 1, stoner: 1 } },
    { id: 'metal', nom: 'Metal', w: { headbang: 3, defouloir: 1, 'hard-rock-70s': 1 } },
    { id: 'punk', nom: 'Punk', w: { 'punk-77': 3, 'grunge-90s': 1, 'indie-britpop': 1 } },
    { id: 'grunge', nom: 'Grunge', w: { 'grunge-90s': 3, stoner: 1, 'indie-britpop': 1 } },
    { id: 'indie', nom: 'Indie et britpop', w: { 'indie-britpop': 3, 'grunge-90s': 1, 'british-invasion': 1 } },
    { id: 'stoner', nom: 'Stoner', w: { stoner: 3, 'hard-rock-70s': 1, 'trip-psyche': 1 } },
  ] },
  { nom: 'Pop, folk et chanson', col: '#ff4f9a', l: [
    { id: 'pop', nom: 'Pop', w: { 'pop-sucree': 3, 'annees-2010': 1, 'annees-2020': 1 } },
    { id: 'synthpop', nom: 'Synth-pop 80s', w: { 'nostalgie-80s': 3, 'annees-80': 1, 'route-de-nuit': 1 } },
    { id: 'variete', nom: 'Variété française', w: { variete: 3, 'chanson-francaise': 1 } },
    { id: 'chanson', nom: 'Chanson française', w: { 'chanson-francaise': 3, variete: 1 } },
    { id: 'citypop', nom: 'City pop', w: { 'city-pop': 3, 'apero-soleil': 1, 'nostalgie-80s': 1 } },
    { id: 'folk', nom: 'Folk', w: { 'folk-feu': 3, automne: 1, 'summer-of-love': 1 } },
  ] },
  { nom: 'Latino et monde', col: '#2a9d8f', l: [
    { id: 'salsa', nom: 'Salsa', w: { salsa: 3, reggaeton: 1, ailleurs: 1 } },
    { id: 'reggaeton', nom: 'Reggaeton', w: { reggaeton: 3, dancehall: 1, salsa: 1 } },
    { id: 'bossa', nom: 'Bossa nova', w: { 'bossa-nova': 3, 'jazz-club': 1, ailleurs: 1 } },
    { id: 'monde', nom: 'Musiques du monde', w: { ailleurs: 3, 'bossa-nova': 1, salsa: 1 } },
  ] },
  { nom: 'Jazz et classique', col: '#8fa0ff', l: [
    { id: 'jazz', nom: 'Jazz', w: { 'jazz-club': 3, 'jazz-modal': 2, bebop: 2 } },
    { id: 'swing', nom: 'Swing', w: { 'big-band': 3, 'jazz-club': 1, bebop: 1 } },
    { id: 'fusion', nom: 'Jazz fusion', w: { 'jazz-fusion': 3, funk: 1, 'jazz-modal': 1 } },
    { id: 'classique', nom: 'Classique', w: { 'classique-majestueux': 3, romantiques: 2, baroque: 2, 'musique-chambre': 1 } },
    { id: 'piano', nom: 'Piano', w: { 'piano-solo': 3, romantiques: 1, 'musique-chambre': 1 } },
    { id: 'opera', nom: 'Opéra', w: { opera: 3, 'classique-majestueux': 1, romantiques: 1 } },
  ] },
  { nom: 'Écrans', col: '#9acd32', l: [
    { id: 'film', nom: 'Musiques de film', w: { 'cine-grand-ecran': 3, 'grand-ecran': 2, 'space-opera': 2, western: 1, espionnage: 1, thriller: 1 } },
    { id: 'series', nom: 'Séries et dessins animés', w: { 'series-cultes': 3, ghibli: 1 } },
    { id: 'jeux', nom: 'Jeux vidéo', w: { 'jeux-video': 3, 'space-opera': 1 } },
    { id: 'comedies', nom: 'Comédies musicales', w: { 'comedies-musicales': 3, 'cine-grand-ecran': 1 } },
  ] },
];

const PAR_ID = new Map(GENRES.flatMap((f) => f.l).map((g) => [g.id, g]));
export const genre = (id: string): Genre | undefined => PAR_ID.get(id);
/** Nombre de styles qu'on peut choisir. */
export const GENRES_MAX = 7;
