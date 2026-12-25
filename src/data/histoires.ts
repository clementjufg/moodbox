import type { Dessin } from '../ui/dessins';
import type { Style } from './styles';
import { onLang, tx } from '../core/i18n';
import { TRADUITES } from './histoires.lang';

// Histoires du jour : une minute à lire, un morceau à écouter.
// Règles : chaque fait recoupé dans les sources citées, un visuel animé par page, le texte d'un bloc et jamais deux pages de suite à la même place.

export type Art = 'cover' | Dessin;
/** Place du texte ; elle change d'une page à l'autre pour garder l'œil en éveil. */
export type Place = 'bas' | 'haut' | 'partage';
export interface Page { art: Art; place: Place; bg: string; ink: string; head: string; text: string }
export interface Histoire {
  id: string; style: Style; title: string;
  /** Mood où se trouve le morceau, et titre exact du morceau dans ce mood. */
  mood: string; track: string;
  /** Palette de la vignette sur l'accueil : elle doit ressortir sur la couleur de la première page. */
  vignette: number;
  /** La première page porte le titre, la dernière le morceau. Leur fond est celui de la pochette du mood. */
  pages: Page[];
  sources: string;
}

const ROUGE = '#ff3d1a', NOIR = '#1b1d1f', PAPIER = '#f3eee6', NUIT = '#1f2b48', FLUO = '#e8ff3b', JAUNE = '#ffd23f', GRIS = '#d6d9db', CREME = '#efe4cf', ENCRE = '#0b0b12';
const SUITE = '1 min de lecture. Touche pour continuer.';

export const HISTOIRES: Histoire[] = [{
  id: 'acid-house', style: 'Acid house', title: 'La machine ratée qui a inventé l’acid house', mood: 'acid-a-fond', track: 'Acid Tracks', vignette: 0,
  pages: [
    { art: 'cover', place: 'bas', bg: ROUGE, ink: NOIR, head: 'La machine ratée qui a inventé l’acid house', text: SUITE },
    { art: 'tb303', place: 'haut', bg: '#f28c28', ink: NOIR, head: '1981', text: 'Roland lance la TB-303, une petite boîte censée remplacer un bassiste. Son défaut : elle ne sonne pas comme une basse. Roland l’arrête en 1984 et elle finit chez les revendeurs d’occasion.' },
    { art: 'knob', place: 'bas', bg: '#d3d6d8', ink: NOIR, head: 'Chicago, 1985', text: 'Spanky en achète une d’occasion. Avec DJ Pierre et Herb J, il essaie d’en tirer une ligne de basse. Personne ne sait la programmer. Alors ils la laissent tourner et jouent avec les boutons. La machine se met à hurler.' },
    { art: 'floor', place: 'partage', bg: NOIR, ink: PAPIER, head: 'Quatre fois', text: 'Ron Hardy passe leur morceau au Music Box. La piste se vide. Il le rejoue dans la nuit. Puis encore. Au quatrième passage, la salle devient folle.' },
    { art: 'cover', place: 'haut', bg: ROUGE, ink: NOIR, head: 'Acid Tracks', text: 'Le public l’enregistre en douce et le surnomme « Ron Hardy’s Acid Track ». Le groupe garde Acid Tracks. Le disque sort en 1987. L’acid house est lancée.' },
  ],
  sources: 'Red Bull Music Academy, Roland',
}, {
  id: 'rappers-delight', style: 'Hip-hop', title: 'Le premier tube de rap commence dans une pizzeria', mood: 'electro-rap', track: 'Rapper\'s Delight', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ENCRE, ink: PAPIER, head: 'Le premier tube de rap commence dans une pizzeria', text: SUITE },
    { art: 'pizza', place: 'haut', bg: FLUO, ink: NOIR, head: '1979', text: 'Englewood, New Jersey. La productrice Sylvia Robinson veut sortir un disque de rap. Dans une pizzeria, elle entend rapper un employé. Il s’appelle Big Bank Hank.' },
    { art: 'voiture', place: 'bas', bg: NUIT, ink: PAPIER, head: 'Audition en voiture', text: 'Master Gee, lui, passe son audition dans la voiture de Sylvia Robinson. Avec Wonder Mike, ils sont trois. Elle en fait un groupe : Sugarhill Gang.' },
    { art: 'carnet', place: 'partage', bg: '#ff8a3d', ink: NOIR, head: 'Les rimes d’un autre', text: 'Hank emprunte une bonne partie de son texte à Grandmaster Caz. Il garde même son nom de scène, Casanova Fly. Caz n’est pas crédité sur le disque.' },
    { art: 'cover', place: 'haut', bg: ENCRE, ink: PAPIER, head: 'Rapper’s Delight', text: 'Le morceau est enregistré en une seule prise, sur la basse de « Good Times », de Chic. En janvier 1980, c’est le premier rap à entrer dans le top 40 américain.' },
  ],
  sources: 'CBS News, History, Wikipédia',
}, {
  id: 'sex-machine', style: 'Funk', title: 'James Brown perd son groupe et envoie son jet en chercher un autre', mood: 'funk', track: 'Get Up (I Feel Like Being a) Sex Machine', vignette: 1,
  pages: [
    { art: 'cover', place: 'bas', bg: JAUNE, ink: NOIR, head: 'James Brown perd son groupe et envoie son jet en chercher un autre', text: SUITE },
    { art: 'scene', place: 'partage', bg: NOIR, ink: PAPIER, head: '1970', text: 'Les musiciens de James Brown se disputent avec lui pour leur paie. Ils s’en vont. Il reste un concert à donner, et plus personne pour jouer.' },
    { art: 'jet', place: 'haut', bg: '#9cc2ff', ink: NOIR, head: '45 minutes', text: 'Un jeune groupe de Cincinnati joue dans un club. Le téléphone sonne : le jet de James Brown passe les prendre dans 45 minutes. Le bassiste, Bootsy Collins, croit à une blague.' },
    { art: 'micro', place: 'bas', bg: ROUGE, ink: NOIR, head: 'Sans répéter', text: 'Dans la salle, le public s’énerve : le concert a du retard. James Brown annonce les titres, et le groupe les joue sans avoir répété. Ils les connaissaient déjà.' },
    { art: 'cover', place: 'haut', bg: JAUNE, ink: NOIR, head: 'Sex Machine', text: 'Le 25 avril 1970, à Nashville, le nouveau groupe enregistre l’un de ses premiers morceaux avec James Brown. Deux prises suffisent.' },
  ],
  sources: 'Red Bull Music Academy, Wikipédia',
}, {
  id: 'you-really-got-me', style: 'Rock', title: 'Un ampli, une lame de rasoir, un numéro un', mood: 'british-invasion', track: 'You Really Got Me', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ROUGE, ink: NOIR, head: 'Un ampli, une lame de rasoir, un numéro un', text: SUITE },
    { art: 'ampli', place: 'haut', bg: CREME, ink: NOIR, head: 'Trop propre', text: 'Dave Davies, le guitariste des Kinks, est encore adolescent. Il joue sur un petit ampli vert de la marque Elpico, et il en a assez : tous les amplis ont le même son trop propre.' },
    { art: 'lame', place: 'bas', bg: '#d3d6d8', ink: NOIR, head: 'La lame', text: 'Il ouvre l’ampli, prend une lame de rasoir et entaille le haut-parleur. Il ne pense même pas que ça va marcher. Puis il joue un accord. Le son est sale, rugueux, énorme.' },
    { art: 'hitparade', place: 'partage', bg: NUIT, ink: PAPIER, head: 'Deuxième essai', text: 'Sur le premier enregistrement, l’écho noie la guitare. La maison de disques refuse d’en payer un autre : les deux premiers singles n’ont pas marché. Les managers du groupe règlent la note.' },
    { art: 'cover', place: 'haut', bg: ROUGE, ink: NOIR, head: 'You Really Got Me', text: 'Le disque sort en août 1964. Il passe deux semaines en tête des ventes au Royaume-Uni. Le petit ampli vert a lancé les Kinks.' },
  ],
  sources: 'Guitar Player, MusicRadar, Wikipédia',
}, {
  id: 'koln-concert', style: 'Jazz', title: 'Un chef-d’œuvre joué sur le mauvais piano', mood: 'piano-solo', track: 'The Köln Concert, Part I', vignette: 6,
  pages: [
    { art: 'cover', place: 'bas', bg: GRIS, ink: NOIR, head: 'Un chef-d’œuvre joué sur le mauvais piano', text: SUITE },
    { art: 'salle', place: 'haut', bg: '#6b3f22', ink: PAPIER, head: '18 ans', text: 'Vera Brandes organise déjà des concerts de jazz à Cologne. Le 24 janvier 1975, elle fait jouer le pianiste Keith Jarrett à l’Opéra. Plus de 1 400 places, toutes vendues.' },
    { art: 'pluie', place: 'bas', bg: '#8fb0bf', ink: NOIR, head: 'Le mauvais piano', text: 'Jarrett a demandé un grand Bösendorfer. Sur scène, il trouve un petit piano de répétition : aigus maigres, basses faibles, pédales en panne. En transporter un autre sous la pluie l’abîmerait.' },
    { art: 'clavier', place: 'partage', bg: NOIR, ink: PAPIER, head: '23 h 30', text: 'Épuisé, le dos douloureux, Jarrett veut annuler. Vera Brandes le convainc. Il reste au milieu du clavier et fait tourner des motifs à la main gauche pour remplacer les basses.' },
    { art: 'cover', place: 'haut', bg: GRIS, ink: NOIR, head: 'The Köln Concert', text: 'Le concert est enregistré. C’est devenu le disque de piano solo le plus vendu de l’histoire du jazz, avec environ 4 millions d’exemplaires.' },
  ],
  sources: 'SRF, uDiscover Music, Wikipédia',
}, {
  id: 'comme-d-habitude', style: 'Chanson française', title: '« My Way » est née au bord d’une piscine française', mood: 'chanson-francaise', track: 'Comme d\'habitude', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: CREME, ink: NOIR, head: '« My Way » est née au bord d’une piscine française', text: SUITE },
    { art: 'piscine', place: 'haut', bg: '#4fb8b0', ink: NOIR, head: '1967', text: 'Jacques Revaux a composé une ballade, « For Me ». Plusieurs chanteurs la refusent, Claude François aussi. Puis il la retravaille chez lui, près de sa piscine. Elle raconte un couple qui s’éloigne.' },
    { art: 'nuit', place: 'bas', bg: NUIT, ink: PAPIER, head: '5 h du matin', text: 'Paul Anka entend la chanson en France et en obtient les droits. Il raconte s’être mis au travail à New York vers 1 h du matin. Vers 5 h, les paroles anglaises sont prêtes : « My Way ».' },
    { art: 'mars', place: 'partage', bg: ENCRE, ink: PAPIER, head: 'Et Bowie ?', text: 'Avant lui, un chanteur encore inconnu avait écrit ses propres paroles anglaises. Refusées. C’était David Bowie. Il s’en souviendra pour « Life on Mars? ».' },
    { art: 'cover', place: 'haut', bg: CREME, ink: NOIR, head: 'Comme d’habitude', text: 'Frank Sinatra enregistre « My Way » le 30 décembre 1968, en une prise. Au Royaume-Uni, elle reste 75 semaines dans le top 40. Voici l’originale.' },
  ],
  sources: 'La Libre Belgique, Wikipédia',
}];

/* La traduction remplace le texte sur place : dessins, couleurs et morceau restent ceux de l'histoire. */
const FR = HISTOIRES.map((h) => ({ title: h.title, pages: h.pages.map((p): [string, string] => [p.head, p.text]) }));
onLang((l) => HISTOIRES.forEach((h, i) => {
  const x = l === 'fr' ? null : TRADUITES[h.id]?.[l];
  h.title = x?.title ?? FR[i].title;
  h.pages.forEach((p, k) => { [p.head, p.text] = !x ? FR[i].pages[k] : k ? x.pages[k - 1] : [x.title, tx(SUITE)]; });
}));
