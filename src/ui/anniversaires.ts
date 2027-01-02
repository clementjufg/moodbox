import { items } from '../core/constants';
import type { Track } from '../core/types';
import { age, groupe, nesAujourdhui } from '../core/anniversaires';
import { lang, tx } from '../core/i18n';
import { listenAttrs, onName } from '../core/platform';
import { profile } from '../core/profile';
import { esc } from '../core/utils';
import { markPlaying } from './player';
import { dragSheet, leaveSheet, SHARE_ICON } from './sheet';
import type { Anniversaire } from '../data/anniversaires';

const COULEURS = ['#ff5a3d', '#ffd23f', '#9cc2ff', '#8ef0d0', '#f0a6ff'];

/** Vinyle à bougie ; `n` : l'âge, écrit sur l'étiquette. */
function vinyle(couleur: string, n?: number): string {
  return '<svg class="vinyle" viewBox="0 0 52 52" ' + (n === undefined ? 'aria-hidden="true"' : 'role="img" aria-label="' + tx('{0} ans', n) + '"') + '><circle cx="26" cy="30.500" r="21" fill="#1b1d1f"/><g fill="none" stroke="#5c6063"><circle cx="26" cy="30.500" r="17.800"/><circle cx="26" cy="30.500" r="14.800"/></g>' +
    '<circle cx="26" cy="30.500" r="11.500" fill="' + couleur + '"/>' +
    (n === undefined ? '<circle cx="26" cy="30.500" r="2.200" fill="#1b1d1f"/>' : '<text x="26" y="34.600" text-anchor="middle" font-size="11.500" font-weight="700" fill="#1b1d1f">' + n + '</text>') +
    '<rect x="24" y="7" width="4" height="9" rx="1" fill="#fff" stroke="#1b1d1f"/><path d="M26 0c2.700 3 2.700 5.900 0 6.500c-2.700-.6-2.700-3.500 0-6.500z" fill="#ff5a3d"/></svg>';
}

/** Carte de l'accueil, ou rien les jours sans anniversaire. */
export function annivCard(): string {
  const l = nesAujourdhui(), a = l[0], n = l.length - 1;
  if (!a) return '';
  const nom = esc(a.nom), ans = age(a);
  return '<button type="button" class="hj-card anniv" data-anniv aria-haspopup="dialog">' + vinyle(COULEURS[0]) + '<span><small>' + (n ? tx('Anniversaires du jour') : tx('Anniversaire du jour')) + '</small><b>' +
    (n > 1 ? tx('{0} fête ses {1} ans, et {2} autres', nom, ans, n) : n ? tx('{0} fête ses {1} ans, et 1 autre', nom, ans) : tx('{0} fête ses {1} ans', nom, ans)) + '</b></span></button>';
}

/** Tuile de l'accueil du téléphone : le premier artiste du jour. */
export function annivCourt(): string {
  const l = nesAujourdhui(), a = l[0];
  return a ? '<button type="button" class="jr anni" data-anniv aria-haspopup="dialog" aria-label="' + esc((l.length > 1 ? tx('Anniversaires du jour') : tx('Anniversaire du jour')) + ' : ' + l.map((x) => x.nom).join(', ')) + '"><span>' + tx('Anniversaire') + '</span><b>' + esc(a.nom) + '</b></button>' : '';
}

/** Feuille du jour : chaque artiste avec un morceau à lancer. Les clics de lecture sont ceux de l'app (src/app.ts). */
export function openAnniversaires(host: HTMLElement, onShare: (a: Anniversaire) => void): void {
  const l = nesAujourdhui();
  if (!l.length || host.querySelector('.an-ov')) return;
  const prev = document.activeElement as HTMLElement | null, ov = document.createElement('div');
  ov.className = 'pf-ov an-ov';
  ov.innerHTML = '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="an-t"><h2 class="pf-t" id="an-t">' +
    tx('Anniversaires du {0}', new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long' }).format(new Date()).replace(/ /g, '\u00a0')) + '</h2>' +
    (profile.tastes.length && l.length > 1 ? '<p class="pf-sub">' + tx('Tes styles préférés en premier.') + '</p>' : '') +
    '<ol class="tl an-l">' + l.map((a, i) => {
      const t = items.find((m) => m.id === a.mood)?.tracks.find((x) => x.title === a.track), g = groupe(a);
      return '<li><button type="button" class="an-qui" data-an-fiche="' + i + '" aria-haspopup="dialog" aria-label="' + tx('Voir la fiche de {0}', esc(a.nom)) + '">' + vinyle(COULEURS[i % COULEURS.length], age(a)) + '<span class="x"><b>' + esc(a.nom) + '</b><span>' + (g ? esc(g) + ' · ' : '') + esc(a.track) + '</span></span></button>' +
        (t ? '<button type="button" class="fav" data-an-share="' + i + '" aria-label="' + tx('Partager l’anniversaire de {0}', esc(a.nom)) + '">' + SHARE_ICON + '</button><a ' + listenAttrs(t) + ' aria-label="' + tx('Écouter {0}', esc(t.title)) + onName() + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></a>' : '') + '</li>';
    }).join('') + '</ol><button type="button" class="btn ghost pf-cancel" data-pf-x>' + tx('Fermer') + '</button></div>';
  host.appendChild(ov);
  markPlaying();

  const close = () => {
    document.removeEventListener('keydown', kd);
    leaveSheet(ov);
    prev?.focus();
  };
  // Une autre feuille (choix de la plateforme) peut s'ouvrir par-dessus : elle se ferme d'abord.
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape' && host.querySelector('.pf-ov:last-of-type') === ov) close(); };
  document.addEventListener('keydown', kd);
  ov.addEventListener('click', (e) => { const t = e.target as Element, sh = t.closest('[data-an-share]'), qui = t.closest('[data-an-fiche]'); if (sh) onShare(l[+sh.getAttribute('data-an-share')!]); else if (qui) openFiche(host, l[+qui.getAttribute('data-an-fiche')!], +qui.getAttribute('data-an-fiche')!); else if (t === ov || t.closest('[data-pf-x]')) close(); });
  dragSheet(ov, close);
  (ov.querySelector('.an-qui') as HTMLElement | null)?.focus({ preventScroll: true });
}

const LECTURE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
const EXTRAITS = 4;

/** Titres de l'artiste ou de ses groupes dans Mood Box : celui de l'anniversaire d'abord, puis un par titre. */
function titresDe(a: Anniversaire): Track[] {
  const norme = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), noms = new Set([a.nom, a.groupe ?? a.nom, ...(a.fiche?.groupes ?? []).map((g) => g.nom)].map(norme)), vus = new Set<string>(), l: Track[] = [];
  const premier = items.find((m) => m.id === a.mood)?.tracks.find((t) => t.title === a.track);
  for (const t of [...(premier ? [premier] : []), ...items.flatMap((m) => m.tracks)]) {
    const k = norme(t.title).replace(/ [(-].*/, '');
    if (vus.has(k) || (t !== premier && !norme(t.artist).split(/ (?:feat\.?|ft\.?|&|x|with|vs\.?) |, /).concat(norme(t.artist)).some((n) => noms.has(n)))) continue;
    vus.add(k); l.push(t);
  }
  return l;
}

/** Fiche d'un artiste, par-dessus la feuille du jour. */
function openFiche(host: HTMLElement, a: Anniversaire, i: number): void {
  if (host.querySelector('.fi-ov')) return;
  const prev = document.activeElement as HTMLElement | null, ov = document.createElement('div'), f = a.fiche, k = lang === 'en' ? 1 : lang === 'es' ? 2 : 0, l = titresDe(a);
  const jour = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(a.ne));
  const ligne = (nom: string, v: string) => (v ? '<div><dt>' + nom + '</dt><dd>' + v + '</dd></div>' : '');
  const annees = (de?: number, fin?: number) => (de && fin ? de === fin ? ' (' + de + ')' : ' (' + de + '–' + fin + ')' : de ? ' (' + tx('à partir de {0}', de) + ')' : '');
  const groupes = f?.groupes.length ? f.groupes : groupe(a) ? [{ nom: groupe(a) }] : [];
  ov.className = 'pf-ov fi-ov';
  ov.innerHTML = '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="fi-t"><div class="fi-top">' + vinyle(COULEURS[i % COULEURS.length], age(a)) + '<div><h2 class="pf-t" id="fi-t" tabindex="-1">' + esc(a.nom) + '</h2>' +
    (f?.roles.length ? '<p class="pf-sub">' + f.roles.map((r) => esc(tx(r))).join(' · ') + '</p>' : '') + '</div></div>' +
    (f?.parcours ? '<p class="fi-p">' + esc(f.parcours[k]) + '</p>' : '') +
    '<dl class="fi-l">' + ligne(tx('Naissance'), jour + (f?.lieu ? '<br>' + esc(f.lieu[k]) : '')) + ligne(tx(groupes.length > 1 ? 'Groupes' : 'Groupe'), groupes.map((g: { nom: string; de?: number; a?: number }) => esc(g.nom) + annees(g.de, g.a)).join('<br>')) +
    ligne(tx('Débuts'), f?.depuis ? String(f.depuis) : '') + ligne(tx('Styles'), a.styles.map((s) => esc(tx(s))).join(', ')) + '</dl>' +
    (l.length ? '<div class="mx-cat">' + tx('Dans Mood Box') + ' · ' + (l.length > 1 ? tx('{0} titres', l.length) : tx('1 titre')) + '</div><ol class="tl an-l">' + l.slice(0, EXTRAITS).map((t) =>
      '<li><span class="x"><b>' + esc(t.title) + '</b><span>' + esc(t.artist) + '</span></span><a ' + listenAttrs(t) + ' aria-label="' + tx('Écouter {0}', esc(t.title)) + onName() + '">' + LECTURE + '</a></li>').join('') + '</ol>' : '') +
    (f ? '<p class="fi-s">' + tx(f.parcours ? 'Sources : Wikipédia et Wikidata' : 'Source : Wikidata') + '</p>' : '') +
    '<button type="button" class="btn ghost pf-cancel" data-pf-x>' + tx('Retour') + '</button></div>';
  host.appendChild(ov);
  markPlaying();
  const close = () => { document.removeEventListener('keydown', kd, true); leaveSheet(ov); prev?.focus(); };
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape' && host.querySelector('.pf-ov:last-of-type') === ov) { e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', kd, true);
  ov.addEventListener('click', (e) => { const t = e.target as Element; if (t === ov || t.closest('[data-pf-x]')) close(); });
  dragSheet(ov, close);
  ov.querySelector<HTMLElement>('#fi-t')?.focus({ preventScroll: true });
}
