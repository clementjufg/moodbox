import { items } from '../core/constants';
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
      return '<li>' + vinyle(COULEURS[i % COULEURS.length], age(a)) + '<span class="x"><b>' + esc(a.nom) + '</b><span>' + (g ? esc(g) + ' · ' : '') + esc(a.track) + '</span></span>' +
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
  ov.addEventListener('click', (e) => { const t = e.target as Element, sh = t.closest('[data-an-share]'); if (sh) onShare(l[+sh.getAttribute('data-an-share')!]); else if (t === ov || t.closest('[data-pf-x]')) close(); });
  dragSheet(ov, close);
  (ov.querySelector('.an-l a') as HTMLElement | null)?.focus({ preventScroll: true });
}
