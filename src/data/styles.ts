/** Styles de musique proposés dans le Profil. */
export const STYLES = ['Acid house', 'House', 'Techno', 'Trance', 'Disco', 'Funk', 'Soul', 'R&B', 'Hip-hop', 'Rap français', 'Reggae', 'Jazz', 'Blues', 'Rock', 'Punk', 'Metal', 'Grunge', 'Pop',
  'Chanson française', 'Classique', 'Bossa nova', 'Salsa', 'Musiques de film', 'Jeux vidéo'] as const;
export type Style = (typeof STYLES)[number];
