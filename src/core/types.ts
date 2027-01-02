export interface Track {
  title: string;
  artist: string;
  /** Identifiants du morceau sur Apple Music, Deezer et Spotify (absent = recherche sur la plateforme). */
  am?: string;
  dz?: string;
  sp?: string;
}

export type Platform = 'apple' | 'spotify' | 'deezer';

export type Wave = 'sine' | 'tri' | 'square' | 'saw' | 'acid' | 'clip' | 'jazz' | 'lissajous';

export interface Mood {
  id: string;
  name: string;
  desc: string;
  /** Énergie de 1 (très calme) à 5 (intense). */
  energy: number;
  bpm: string;
  tags: string[];
  /** Index de palette pour la pochette générée. */
  pal: number;
  /** Lien vers la playlist Apple Music, si elle existe. */
  url: string;
  /** Id de la playlist Spotify publique du mood (tools/spotify-playlists.mjs). */
  sp?: string;
  tracks: Track[];
  wave: Wave | '';
  skin: string;
}

export type Tab = 'moods' | 'playlist' | 'mix' | 'search' | 'surprise' | 'profile' | 'style' | 'library' | 'collection' | 'rewards' | 'univers';
