import { nesAujourdhui } from '../core/anniversaires';
import { signedIn } from '../core/account';
import { tx } from '../core/i18n';
import { hasLogos, INSTAGRAM_URL, logoActuel, STORE_URL } from '../core/native';
import { quizFait } from '../core/quiz';
import { estDore, aVinyle, estOuvert, gesteFait, LOGOS, NB_VINYLES, nbVinyles, nomVinyle, ORDRE, prochain, suivant, vinyleChoisi, type Lot } from '../core/vinyles';
import { disque, vinyle } from './disque';
import { logo } from './logos';
import { compte, resteAvant } from './quiz';
import { homeLink, navbar } from './screens';

const vignette = (id: string): string => '<span class="vy-i">' + logo(id) + '</span>';
/** Le vinyle choisi, ou le premier à gagner. */
export const vinyleIcone = (): string => { const v = vinyleChoisi(); return v === null ? disque(suivant(), false, 'vy-r') : vinyle(v, 'vy-r'); };

/** Une façon de gagner un vinyle ; faite, elle reste utilisable mais ne rapporte plus rien aujourd'hui. */
function moyen(attrs: string, titre: string, fait: boolean, insta = false): string {
  const t = insta ? 'a' : 'button';
  return '<' + t + (insta ? '' : ' type="button"') + ' class="vy-m" ' + attrs + '><span><b>' + titre + '</b><small>' + (fait ? (insta ? tx('Vinyle déjà gagné') : tx('Gagné aujourd’hui')) : insta ? tx('1 vinyle, une seule fois') : tx('1 vinyle par jour')) + '</small></span>' +
    (fait ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>' : '<i aria-hidden="true">›</i>') + '</' + t + '>';
}

export function screenCollection(): string {
  const n = nbVinyles(), p = prochain(), choisi = vinyleChoisi();
  let h = navbar(tx('Ma collection')) + '<h2 class="pname vy-t">' + tx('Ma collection') + '</h2><p class="vy-n"><b>' + compte() + '</b>' +
    (p ? '<span>' + tx('{0} à {1}', tx('Logo {0}', tx(p.lot.nom)), p.lot.n) + '</span>' : '') + '</p><div class="vy-bar" aria-hidden="true"><i style="width:' + (100 * n) / NB_VINYLES + '%"></i></div>' +
    homeLink('rewards', vignette(p ? p.lot.id : 'or'), tx('Récompenses'), tx('Les logos de l’app à débloquer'), 'vy-link');
  if (n < NB_VINYLES) h += '<div class="st-h">' + tx('Gagner un vinyle') + '</div><div class="vy-ms">' +
    moyen(quizFait() ? 'disabled' : 'data-quiz aria-haspopup="dialog"', tx('Finir le quiz du jour'), quizFait()) +
    moyen('data-hj aria-haspopup="dialog"', tx('Partager une histoire'), gesteFait('histoire')) +
    (nesAujourdhui().length ? moyen('data-anniv aria-haspopup="dialog"', tx('Partager un anniversaire'), gesteFait('anniv')) : '') +
    moyen('data-tab="moods"', tx('Partager un mood ou un MoodMix'), gesteFait('mood')) +
    moyen('data-insta href="' + INSTAGRAM_URL + '" target="_blank" rel="noopener"', tx('Voir Mood Box sur Instagram'), gesteFait('insta'), true) + '</div>';
  h += '<div class="st-h">' + tx('Mes vinyles') + '</div><p class="st-note vy-aide">' + (choisi === null ? tx('Tes vinyles apparaîtront ici.') : tx('Touche ton préféré : il s’affichera sur l’accueil, et son motif sur les pochettes.')) + '</p>';
  h += '<div class="vy-g">' + ORDRE.map((v) => {
    const a = aVinyle(v);
    return '<button type="button" class="vy" data-vinyle="' + v + '"' + (a ? ' aria-pressed="' + (v === choisi) + '"' : ' disabled') + ' aria-label="' + nomVinyle(v) + ', ' + (estDore(v) ? tx('vinyle doré') : a ? tx('dans ta collection') : tx('vinyle à trouver')) + '">' + vinyle(v) + '</button>';
  }).join('') + '</div>';
  return h + '<p class="st-note">' + tx('Un quiz sans erreur donne un vinyle doré.') + ' ' + (signedIn() ? tx('Ta collection suit ton compte.') : tx('Ta collection est gardée sur cet appareil.')) + '</p>';
}

/** Sur le site, les logos se débloquent aussi, mais seul l'iPhone peut les poser. */
function lot(l: Lot): string {
  const o = estOuvert(l);
  return '<button type="button" data-logo="' + l.id + '"' + (hasLogos() ? ' aria-pressed="' + (l.id === logoActuel()) + '"' : '') + (o ? '' : ' class="ferme"') + (o && hasLogos() ? '' : ' disabled') + '>' + vignette(l.id) + '<b>' + tx(l.nom) + '</b><small>' + (l.n ? tx('{0} vinyles', l.n) : l.id === 'origine' ? tx('Toujours là') : 'Essai') + '</small></button>';
}

export function screenRewards(): string {
  const p = prochain();
  return navbar(tx('Récompenses')) + '<h2 class="pname vy-t">' + tx('Récompenses') + '</h2>' +
    (p ? '<div class="vy-next">' + vignette(p.lot.id) + '<b>' + resteAvant() + '</b></div>' : '') +
    '<div class="st-h">' + tx('Logo de l’app') + '</div><div class="vy-l">' + LOGOS.map(lot).join('') + '</div><p class="st-note st-lead" id="logo-note" role="status"></p>' +
    (hasLogos() ? '' : '<p class="st-note">' + tx('Le logo se change dans l’app iPhone, avec le même compte.') + ' <a href="' + STORE_URL + '" target="_blank" rel="noopener">' + tx('L’app iPhone') + '</a></p>');
}
