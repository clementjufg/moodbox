import { items, ROW_NAMES, RS } from '../core/constants';
import { tx } from '../core/i18n';
import { hasLogos, logoActuel } from '../core/native';
import { esc } from '../core/utils';
import { signedIn } from '../core/account';
import { st } from '../core/state';
import { aVinyle, dansSerie, disqueChoisi, DISQUES, estDore, estOuvert, LOGOS, nbVinyles, prochain, type Lot } from '../core/vinyles';
import { disque, pochette } from './disque';
import { logo } from './logos';
import { compte, nomLot, resteAvant } from './quiz';
import { homeLink, navbar } from './screens';

const vignette = (type: 'logo' | 'disque', id: string): string => (type === 'logo' ? '<span class="vy-i">' + logo(id) + '</span>' : disque('#ff6a2b', id, 'vy-r'));

export function screenCollection(): string {
  const n = nbVinyles(), p = prochain(hasLogos());
  let h = navbar(tx('Ma collection')) + '<h2 class="pname vy-t">' + tx('Ma collection') + '</h2><p class="vy-n"><b>' + compte() + '</b>' +
    (p ? '<span>' + tx('{0} à {1}', nomLot(p), p.lot.n!) + '</span>' : '') + '</p><div class="vy-bar" aria-hidden="true"><i style="width:' + (100 * n) / items.length + '%"></i></div>' +
    homeLink('rewards', p ? vignette(p.type, p.lot.id) : vignette('disque', 'dore'), tx('Récompenses'), hasLogos() ? tx('Logos de l’app et designs de vinyles') : tx('Designs de vinyles'), 'vy-link') +
    '<p class="st-note vy-aide">' + tx('Un vinyle par mood : gagne-le au quiz du jour, ou lance la playlist du mood.') + '</p>';
  h += '<div class="rows" role="group" aria-label="' + tx('Séries') + '">' + ROW_NAMES.map((x, r) => '<button type="button" class="rowtab" data-row="' + r + '" aria-pressed="' + (st.row === r) + '">' + x + ' ' + dansSerie(r) + '/' + RS + '</button>').join('') + '</div><div class="vy-g">';
  for (let i = st.row * RS; i < st.row * RS + RS; i++) {
    const m = items[i], a = aVinyle(m.id);
    h += '<button type="button" class="vy' + (a ? '' : ' no') + '" data-open="' + i + '" aria-label="' + esc(m.name) + ', ' + (estDore(m.id) ? tx('vinyle doré') : a ? tx('dans ta collection') : tx('vinyle à trouver')) + '">' + pochette(i) + '<b>' + esc(m.name) + '</b></button>';
  }
  return h + '</div>';
}

const condition = (l: Lot): string => (l.n === 0 ? tx('Toujours là') : l.serie === undefined ? tx('{0} vinyles', l.n!) : tx('Série {0}', ROW_NAMES[l.serie]));

function lots(type: 'logo' | 'disque', l: Lot[], choisi: string): string {
  return '<div class="vy-l">' + l.map((x) => {
    const o = estOuvert(x);
    return '<button type="button" data-' + type + '="' + x.id + '" aria-pressed="' + (x.id === choisi) + '"' + (o ? '' : ' disabled') + '>' + vignette(type, x.id) + '<b>' + tx(x.nom) + '</b><small>' + condition(x) + (x.serie !== undefined && !o ? ' · ' + dansSerie(x.serie) + '/' + RS : '') + '</small></button>';
  }).join('') + '</div>';
}

export function screenRewards(): string {
  const p = prochain(hasLogos());
  return navbar(tx('Récompenses')) + '<h2 class="pname vy-t">' + tx('Récompenses') + '</h2>' +
    (p ? '<div class="vy-next">' + vignette(p.type, p.lot.id) + '<b>' + resteAvant() + '</b></div>' : '') +
    (hasLogos() ? '<div class="st-h">' + tx('Logo de l’app') + '</div>' + lots('logo', LOGOS, logoActuel()) + '<p class="st-note st-lead" id="logo-note" role="status"></p>' : '') +
    '<div class="st-h">' + tx('Design des vinyles') + '</div>' + lots('disque', DISQUES, disqueChoisi()) +
    '<p class="st-note">' + tx('Un quiz sans erreur donne un vinyle doré, quel que soit le design choisi.') + ' ' + (signedIn() ? tx('Ta collection suit ton compte.') : tx('Ta collection est gardée sur cet appareil.')) + '</p>';
}
