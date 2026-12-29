import type { Platform } from '../core/types';
import { PLATFORMS } from '../core/platform';
import { APPLE_WEB, appleWeb, compteApple, prepareApple } from '../core/apple-web';
import { tx } from '../core/i18n';
import { isNative } from '../core/native';
import { dragSheet, leaveSheet } from './sheet';

/** Feuille « Tu écoutes sur… » : appelle onPick avec la plateforme, ou rien si on ferme. */
export function openPlatformSheet(host: HTMLElement, onPick: (p: Platform) => void): void {
  const prev = document.activeElement as HTMLElement | null;
  const ov = document.createElement('div');
  ov.className = 'pf-ov';
  ov.innerHTML =
    '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="pf-t">' +
    '<h2 class="pf-t" id="pf-t">' + tx('Tu écoutes sur…') + '</h2>' +
    '<p class="pf-sub">' + tx('Chaque titre s’ouvrira directement dans ton appli.') + '</p>' +
    '<div class="pf-list">' +
    (Object.keys(PLATFORMS) as Platform[]).map((p) => '<button type="button" class="btn pf-btn" data-pf="' + p + '">' + PLATFORMS[p] + '</button>').join('') +
    '</div><button type="button" class="btn ghost pf-cancel" data-pf-x>' + tx('Annuler') + '</button>' +
    '<p class="pf-note">' + tx('Modifiable à tout moment dans Profil.') + '</p></div>';
  host.appendChild(ov);

  const close = (p?: Platform) => {
    document.removeEventListener('keydown', kd);
    leaveSheet(ov);
    prev?.focus();
    if (p) onPick(p);
  };
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', kd);
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = e.target as Element, b = t.closest('[data-pf]');
    if (b) close(b.getAttribute('data-pf') as Platform);
    else if (t.closest('[data-pf-x]') || t === ov) close();
  });
  dragSheet(ov, () => close());
  (ov.querySelector('[data-pf]') as HTMLElement).focus({ preventScroll: true });
}

interface Feuille { ov: HTMLElement; note: HTMLElement; close: () => void }

/** Feuille de connexion à une plateforme (navigateur). « then » suit dans tous les cas, connecté ou non. */
function feuille(host: HTMLElement, titre: string, sub: string, action: string, note: string, then: () => void): Feuille {
  const prev = document.activeElement as HTMLElement | null, ov = document.createElement('div');
  ov.className = 'pf-ov';
  ov.innerHTML = '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="pa-t">' +
    '<h2 class="pf-t" id="pa-t">' + titre + '</h2><p class="pf-sub">' + sub + '</p><div class="pf-list">' + action + '</div>' +
    '<button type="button" class="btn ghost pf-cancel" data-pf-x>' + tx('Plus tard') + '</button>' +
    '<p class="pf-note" role="status">' + note + '</p></div>';
  host.appendChild(ov);
  let fini = false;
  const close = () => {
    if (fini) return;
    fini = true;
    document.removeEventListener('keydown', kd);
    leaveSheet(ov);
    prev?.focus();
    then();
  };
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', kd);
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    if ((e.target as Element).closest('[data-pf-x]') || e.target === ov) close();
  });
  dragSheet(ov, close);
  (ov.querySelector('.pf-btn') as HTMLElement).focus({ preventScroll: true });
  return { ov, note: ov.querySelector('.pf-note') as HTMLElement, close };
}

/** Apple Music : le compte se connecte dans une fenêtre d'Apple, et la page sait quand c'est fait. */
function connexionApple(host: HTMLElement, then: () => void): void {
  if (!APPLE_WEB || compteApple()) { then(); return; }
  const { ov, note, close } = feuille(host, tx('Connecte Apple Music'), tx('Avec ton abonnement, les titres jouent en entier, ici. Sans connexion, ce sont des extraits.'),
    '<button type="button" class="btn play pf-btn" aria-disabled="true">' + tx('Chargement…') + '</button>',
    tx('La connexion se fait dans une fenêtre d’Apple. Mood Box ne voit pas ton mot de passe.'), then);
  const ok = ov.querySelector('.pf-btn') as HTMLElement;
  let pret = false;
  prepareApple().then((deja) => {
    if (deja) { close(); return; }
    pret = true;
    ok.removeAttribute('aria-disabled');
    ok.textContent = tx('Se connecter');
  }, () => { note.textContent = tx('Apple Music ne répond pas. Réessaie plus tard.'); ok.textContent = tx('Se connecter'); });
  ok.addEventListener('click', () => {
    if (!pret) return;
    const rate = () => { note.textContent = tx('Connexion non terminée. Réessaie, ou continue avec les extraits.'); };
    appleWeb.connecte!().then((oui) => { if (oui) close(); else rate(); }, rate);
  });
}

/** Spotify : son lecteur prend le compte ouvert dans le navigateur, sans dire à la page s'il y en a un. On ouvre donc sa page de connexion, puis on laisse confirmer. */
function connexionSpotify(host: HTMLElement, then: () => void): void {
  if (isNative()) { then(); return; }
  const { ov, note } = feuille(host, tx('Connecte Spotify'), tx('Connecté à Spotify dans ce navigateur, les titres jouent en entier, ici. Sinon, ce sont des extraits.'),
    '<a class="btn play pf-btn" href="https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F" target="_blank" rel="noopener">' + tx('Se connecter') + '</a>',
    tx('La connexion se fait sur le site de Spotify. Mood Box ne voit pas ton mot de passe.'), then);
  ov.querySelector('.pf-btn')!.addEventListener('click', () => {
    note.textContent = tx('Une fois connecté, reviens dans cet onglet.');
    const x = ov.querySelector('[data-pf-x]') as HTMLElement;
    x.textContent = tx('C’est fait');
  });
}

/** Appli de musique choisie sur navigateur : on propose tout de suite d'y connecter son compte. */
export function openConnexion(p: Platform, host: HTMLElement, then: () => void = () => {}): void {
  if (p === 'apple') connexionApple(host, then);
  else if (p === 'spotify') connexionSpotify(host, then);
  else then();
}
