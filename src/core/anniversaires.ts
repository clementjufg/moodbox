/** Anniversaires d'artistes vivants : le même jour regroupé, styles du Profil d'abord (tous les styles si aucun n'est choisi). */
import { ANNIVERSAIRES, type Anniversaire } from '../data/anniversaires';
import { tx } from './i18n';
import { profile } from './profile';

/** Pas plus loin : la liste programmée doit rester à jour, l'app la refait à chaque ouverture. */
const JOURS = 60;
/** Marque les notifications d'anniversaire parmi celles des histoires. */
export const ANNIV = 'anniv:';

const choisi = (a: Anniversaire): boolean => !profile.tastes.length || a.styles.some((s) => profile.tastes.includes(s));
const bissextile = (y: number): boolean => new Date(y, 1, 29).getMonth() === 1;

/** Artistes nés ce jour, tous styles ; un 29 février se fête le 28 les autres années. */
function tousLe(d: Date): Anniversaire[] {
  const jour = (x: Date) => String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'), j = jour(d);
  return ANNIVERSAIRES.filter((a) => a.ne.slice(5) === j || (a.ne.endsWith('02-29') && j === '02-28' && !bissextile(d.getFullYear())));
}

/** Ceux des styles choisis dans le Profil. */
export const nesLe = (d: Date): Anniversaire[] => tousLe(d).filter(choisi);

/** Tous ceux du jour, les styles choisis en premier. */
export function nesAujourdhui(d = new Date()): Anniversaire[] {
  const l = tousLe(d);
  return [...l.filter(choisi), ...l.filter((a) => !choisi(a))];
}

export const age = (a: Anniversaire, d = new Date()): number => d.getFullYear() - +a.ne.slice(0, 4);
/** Groupe de l'artiste, sauf s'il porte déjà son nom. */
export const groupe = (a: Anniversaire): string => (a.groupe && !a.groupe.startsWith(a.nom) ? a.groupe : '');

const nom = (a: Anniversaire): string => a.nom + (groupe(a) ? ' (' + groupe(a) + ')' : '');

/** Notifications à venir, une par jour au plus ; le morceau cité est celui qu'ouvre la notification, à `at` minutes après minuit. */
export function annivAVenir(at: number, max: number, now = Date.now()): { t: number; id: string; title: string; body: string }[] {
  const out: { t: number; id: string; title: string; body: string }[] = [], d = new Date(now);
  for (let j = 0; j < JOURS && out.length < max; j++) {
    const jour = new Date(d.getFullYear(), d.getMonth(), d.getDate() + j, 0, at), l = nesLe(jour);
    if (jour.getTime() <= now || !l.length) continue;
    const [a, b, c] = l;
    out.push({
      t: jour.getTime(), id: ANNIV + a.mood + '/' + a.track,
      title: l.length > 1 ? tx('Anniversaires du jour') : tx('Anniversaire du jour'),
      body: c ? tx('{0}, {1} et {2} fêtent leur anniversaire. Réécoute « {3} ».', nom(a), nom(b), nom(c), a.track) : b ? tx('{0} et {1} fêtent leur anniversaire. Réécoute « {2} ».', nom(a), nom(b), a.track) : tx('{0} fête ses {1} ans. Réécoute « {2} ».', nom(a), age(a, jour), a.track),
    });
  }
  return out;
}
