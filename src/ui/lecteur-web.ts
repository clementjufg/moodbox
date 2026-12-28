/**
 * Lecteur Spotify dans la page, sur navigateur seulement. Il vient de Spotify et peut poser ses cookies :
 * rien n'est chargé avant un clic sur « Écouter ici ». Il vit hors de #screen, donc la musique continue
 * quand on change d'écran. Compte Spotify connecté dans le navigateur : titres entiers, sinon extraits.
 */
import type { Mood, Track } from '../core/types';
import { isNative } from '../core/native';
import { telecommande } from '../core/player';
import { tx } from '../core/i18n';
import { prefs } from '../core/state';

interface Etat { isPaused: boolean; duration: number; position: number }
interface Pilote {
  loadEntity(uri: string): void;
  play(): void;
  destroy(): void;
  addListener(e: 'ready' | 'playback_update', f: (x: { data: Etat }) => void): void;
}
interface Api { createController(el: HTMLElement, o: { uri: string; width: string; height: number }, f: (c: Pilote) => void): void }

const SRC = 'https://open.spotify.com/embed/iframe-api/v1';
let api: Promise<Api> | null = null, pilote: Pilote | null = null, file: Track[] = [], pres = false, tour = 0;

const permis = (): boolean => isNative() ? telecommande() : !prefs.platform || prefs.platform === 'spotify';

/** Proposé si la playlist Spotify existe, sauf à qui écoute sur une autre plateforme. */
export const ecouteIci = (m: Mood): boolean => !isNative() && permis() && !!m.sp;
/** Pour un MoodMix : dès qu'un titre est relié à Spotify. */
export const mixIci = (l: Track[]): boolean => permis() && l.some((t) => t.sp);
/** Phrase à côté du bouton « Écouter ici ». */
export const noteIci = (): string => isNative() ? 'Essai : joue dans l’app Spotify, avec Premium.' : tx('Lecteur Spotify, avec ses cookies. Il se charge seulement si tu cliques.');
export const lecteurOuvert = (): boolean => !!pilote;

function charge(): Promise<Api> {
  return api ??= new Promise<Api>((ok, ko) => {
    (window as Window & { onSpotifyIframeApiReady?: (a: Api) => void }).onSpotifyIframeApiReady = ok;
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onerror = () => { api = null; s.remove(); ko(new Error('Spotify')); };
    document.head.appendChild(s);
  });
}

const dock = (): HTMLElement => document.getElementById('spdock') as HTMLElement;

async function ouvre(uri: string): Promise<void> {
  if (pilote) { pilote.loadEntity(uri); pilote.play(); return; }
  const n = ++tour, d = dock();
  d.hidden = false;
  d.innerHTML = '<div class="spdock-in"><p role="status">' + tx('Ouverture du lecteur Spotify…') + '</p></div><button type="button" class="btn icon" data-sp-x aria-label="' + tx('Fermer le lecteur Spotify') + '">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  try {
    const a = await charge();
    if (n !== tour) return; // refermé entre-temps
    const el = d.querySelector('p') as HTMLElement;
    a.createController(el, { uri, width: '100%', height: 80 }, (c) => {
      if (n !== tour) { c.destroy(); return; }
      pilote = c;
      c.addListener('ready', () => { d.querySelector('iframe')?.setAttribute('title', tx('Lecteur Spotify')); c.play(); });
      c.addListener('playback_update', ({ data }) => {
        // Titre lancé seul : au bout, on enchaîne sur le suivant. Spotify signale la fin par une position égale à la
        // durée, plusieurs fois et sans pause ; un titre entier peut aussi revenir en pause. « pres » : une seule fois par titre.
        const { isPaused, duration: d, position: x } = data, bout = d > 0 && x >= d;
        if (!bout && !isPaused) { pres = d > 0 && x > d - 2500; return; }
        if (!pres || (!bout && x > 0)) return;
        pres = false;
        const t = file.shift();
        if (t) { c.loadEntity('spotify:track:' + t.sp); c.play(); }
      });
    });
  } catch {
    if (n === tour) (d.querySelector('p') as HTMLElement).textContent = tx('Le lecteur Spotify ne répond pas. Un bloqueur de publicité l’arrête peut-être.');
  }
}

export function joueMood(m: Mood): void { file = []; void ouvre('spotify:playlist:' + m.sp); }

/** Titre choisi dans la liste, puis les suivants. */
export function joueTitre(t: Track, suite: Track[]): void { file = suite.filter((x) => x.sp); void ouvre('spotify:track:' + t.sp); }

/** Le mix exact, dans l'ordre, sans les titres pas encore reliés à Spotify. */
export function joueMix(l: Track[]): void { const [t, ...suite] = l.filter((x) => x.sp); if (t) joueTitre(t, suite); }

export function fermeLecteur(): void {
  tour++;
  pilote?.destroy();
  pilote = null;
  file = [];
  const d = dock();
  d.hidden = true;
  d.innerHTML = '';
}
