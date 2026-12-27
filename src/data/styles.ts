/** Styles des histoires du jour et des anniversaires. */
export const STYLES = ['Acid house', 'House', 'Techno', 'Trance', 'Disco', 'Funk', 'Soul', 'R&B', 'Hip-hop', 'Rap français', 'Reggae', 'Jazz', 'Blues', 'Rock', 'Punk', 'Metal', 'Grunge', 'Pop',
  'Chanson française', 'Classique', 'Bossa nova', 'Salsa', 'Musiques de film', 'Jeux vidéo'] as const;
export type Style = (typeof STYLES)[number];

/**
 * Goûts proposés dans le Profil, par famille : [nom, styles d'histoires et d'anniversaires les plus proches].
 * Sans styles proches, le nom en est un lui-même. Les noms sont gardés sur l'appareil : ne pas les renommer.
 */
export const GOUTS: [famille: string, l: [nom: string, ...proches: Style[]][]][] = [
  ['Électro', [['House'], ['French Touch', 'House'], ['Techno'], ['Acid house'], ['Trance'], ['Rave', 'Techno', 'Trance'], ['Drum and bass', 'Techno'], ['UK garage et bass', 'House'], ['Synthwave', 'Pop'], ['Trip-hop et downtempo', 'Hip-hop'], ['Ambient', 'Techno', 'Classique']]],
  ['Rap et R&B', [['Hip-hop'], ['Rap français'], ['Trap', 'Hip-hop'], ['Drill', 'Hip-hop'], ['Grime', 'Hip-hop'], ['Lo-fi', 'Hip-hop'], ['Electro old school', 'Hip-hop'], ['R&B']]],
  ['Soul, funk et reggae', [['Soul'], ['Motown', 'Soul'], ['Neo-soul', 'Soul', 'R&B'], ['Funk'], ['Disco'], ['Blues'], ['Reggae'], ['Dancehall', 'Reggae']]],
  ['Rock', [['Rock'], ['Rock’n’roll', 'Rock'], ['Rock psychédélique', 'Rock'], ['Hard rock', 'Rock', 'Metal'], ['Metal'], ['Stoner', 'Metal', 'Rock'], ['Punk'], ['New wave', 'Rock', 'Pop'], ['Grunge'], ['Indie et britpop', 'Rock']]],
  ['Pop, folk et chanson', [['Pop'], ['Synth-pop 80s', 'Pop'], ['City pop', 'Pop'], ['Folk', 'Rock'], ['Country', 'Rock'], ['Variété française', 'Chanson française'], ['Chanson française']]],
  ['Latino et monde', [['Salsa'], ['Reggaeton', 'Salsa', 'Reggae'], ['Bossa nova'], ['Samba', 'Bossa nova'], ['Afrobeat', 'Funk'], ['Musiques du monde', 'Bossa nova', 'Salsa', 'Reggae']]],
  ['Jazz et classique', [['Jazz'], ['Swing', 'Jazz'], ['Bebop', 'Jazz'], ['Jazz fusion', 'Jazz', 'Funk'], ['Classique'], ['Baroque', 'Classique'], ['Piano', 'Classique'], ['Opéra', 'Classique']]],
  ['Écrans', [['Musiques de film'], ['Séries et dessins animés', 'Musiques de film'], ['Comédies musicales', 'Musiques de film'], ['Jeux vidéo']]],
];
const PROCHES = new Map(GOUTS.flatMap(([, l]) => l).map(([nom, ...p]) => [nom, p.length ? p : [nom as Style]]));
export const estGout = (nom: unknown): nom is string => PROCHES.has(nom as string);
/** Styles d'histoires et d'anniversaires qui répondent à ces goûts. */
export const stylesDe = (gouts: string[]): Set<Style> => new Set(gouts.flatMap((g) => PROCHES.get(g) ?? []));
