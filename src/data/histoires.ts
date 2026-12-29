import type { Dessin } from '../ui/dessins';
import type { Style } from './styles';
import { lang, onLang, tx, type Lang } from '../core/i18n';
import { TRADUITES, type Texte } from './histoires.lang';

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
  id: 'stayin-alive', style: 'Disco', title: 'Le batteur de « Stayin’ Alive » n’a jamais existé', mood: 'fete-maison', track: 'Stayin\' Alive', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: '#efe2d6', ink: NOIR, head: 'Le batteur de « Stayin’ Alive » n’a jamais existé', text: SUITE },
    { art: 'casque', place: 'haut', bg: '#9cc2ff', ink: NOIR, head: 'Plus de batteur', text: '1977. Les Bee Gees enregistrent près de Paris, au château d’Hérouville. Leur batteur, Dennis Bryon, a dû rejoindre sa famille. Ils essaient une boîte à rythmes. Personne n’est convaincu.' },
    { art: 'studio', place: 'bas', bg: JAUNE, ink: NOIR, head: 'La boucle', text: 'L’équipe a une idée : reprendre un petit bout de batterie de « Night Fever », déjà enregistré, et coller la bande en boucle. Elle tourne pendant tout le morceau. Au retour de Bryon, on la garde.' },
    { art: 'journal', place: 'partage', bg: NUIT, ink: PAPIER, head: 'Bernard Lupe', text: 'Pour rire, le groupe crédite un certain Bernard Lupe, clin d’œil au batteur Bernard Purdie. On raconte que des producteurs ont cherché à l’engager. Il était très demandé, et très absent.' },
    { art: 'coeur', place: 'bas', bg: '#f7b6c8', ink: NOIR, head: '103 battements', text: 'Le morceau bat à environ 103 par minute. Un massage cardiaque en demande entre 100 et 120. L’American Heart Association en a donc fait la bande-son d’une campagne. Le titre était déjà trouvé.' },
    { art: 'cover', place: 'haut', bg: '#efe2d6', ink: NOIR, head: 'Stayin’ Alive', text: 'En février 1978, il est numéro un aux États-Unis, pour quatre semaines. Écoute la batterie : c’est le même petit bout, du début à la fin.' },
  ],
  sources: 'Wikipédia, Mix, MusicRadar',
}, {
  id: 'bohemian-rhapsody', style: 'Rock', title: 'Trop longue pour la radio, elle y passe 14 fois en deux jours', mood: 'annees-70', track: 'Bohemian Rhapsody', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#f28c28', ink: NOIR, head: 'Trop longue pour la radio, elle y passe 14 fois en deux jours', text: SUITE },
    { art: 'studio', place: 'haut', bg: JAUNE, ink: NOIR, head: 'Trois semaines', text: '1975. Queen passe trois semaines sur une seule chanson. Pour la partie opéra, Freddie Mercury, Brian May et Roger Taylor chantent et rechantent, jusqu’à 180 prises superposées. À trois, ils font un chœur.' },
    { art: 'telephone', place: 'bas', bg: '#9cc2ff', ink: NOIR, head: '5 minutes 55', text: 'Autour d’eux, on s’inquiète : bien trop long, aucune radio n’en voudra. On leur demande de couper. Freddie Mercury refuse. Ce sera la chanson entière, ou rien.' },
    { art: 'radio', place: 'partage', bg: NUIT, ink: PAPIER, head: 'Promis, juré', text: 'Le groupe confie une bande à l’animateur Kenny Everett, à condition qu’il ne la passe pas. Il en diffuse des bouts, puis toute la chanson. Quatorze fois en deux jours, dit-on. Le public la réclame partout.' },
    { art: 'tele', place: 'bas', bg: CREME, ink: NOIR, head: 'Quatre heures', text: 'Queen ne veut pas faire semblant de chanter un morceau pareil à la télévision. Le groupe tourne donc un clip, en quatre heures, pour 4 500 livres. Il a marqué l’histoire du genre.' },
    { art: 'cover', place: 'haut', bg: '#f28c28', ink: NOIR, head: 'Bohemian Rhapsody', text: 'Neuf semaines numéro un au Royaume-Uni. Puis cinq de plus après la mort de Freddie Mercury, en 1991. Pas mal, pour une chanson trop longue.' },
  ],
  sources: 'Wikipédia, Official Charts, brianmay.com',
}, {
  id: 'blue-monday', style: 'Pop', title: 'Le maxi le plus vendu de l’histoire cache son nom', mood: 'nostalgie-80s', track: 'Blue Monday', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#120a0e', ink: PAPIER, head: 'Le maxi le plus vendu de l’histoire cache son nom', text: SUITE },
    { art: 'synthe', place: 'haut', bg: '#ff8a3d', ink: NOIR, head: 'L’erreur', text: 'Gillian Gilbert, de New Order, prépare la mélodie du synthé. Elle l’écrit à la main sur des feuilles collées bout à bout, sur la longueur du studio. Une petite erreur s’y glisse, et la mélodie se décale. Le groupe la garde.' },
    { art: 'platine', place: 'bas', bg: '#9cc2ff', ink: NOIR, head: 'Mars 1983', text: 'Le disque sort dans une pochette en forme de disquette géante, avec de vraies découpes. Pas de titre, pas de nom de groupe. Le graphiste Peter Saville les a cachés dans un code de couleurs.' },
    { art: 'disqueOr', place: 'partage', bg: NUIT, ink: PAPIER, head: 'Trop chère ?', text: 'On raconte que cette pochette coûtait plus qu’elle ne rapportait. Le batteur du groupe en doute. Une chose est sûre : pas de disque d’or officiel. Le label n’était pas membre de l’organisme qui les remet.' },
    { art: 'cover', place: 'haut', bg: '#120a0e', ink: PAPIER, head: 'Blue Monday', text: 'C’est devenu le maxi 45 tours le plus vendu de l’histoire. Écoute bien le synthé contre la batterie : l’erreur est toujours là.' },
  ],
  sources: 'Wikipédia, Music Week, Radio X, MusicRadar',
}, {
  id: 'acid-house', style: 'Acid house', title: 'La machine ratée qui a inventé l’acid house', mood: 'session-tb03', track: 'Acid Tracks', vignette: 0,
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
}, {
  id: 'move-your-body', style: 'House', title: 'Il joue trop lentement, et ça devient l’hymne de la house', mood: 'afterwork', track: 'Move Your Body', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#f28c28', ink: NOIR, head: 'Il joue trop lentement, et ça devient l’hymne de la house', text: SUITE },
    { art: 'tampon', place: 'haut', bg: '#7c8cff', ink: NOIR, head: 'Chicago, 1985', text: 'Marshall Jefferson travaille de nuit à la poste. Le reste du temps, il bricole de la musique chez lui. Petit souci : de son propre aveu, il n’est pas vraiment musicien. Il va falloir ruser.' },
    { art: 'metronome', place: 'partage', bg: JAUNE, ink: NOIR, head: '40 à l’heure', text: 'Il enregistre son piano au ralenti, autour de 40 battements par minute. Une tortue suivrait sans peine. Puis il accélère la machine jusqu’à 122. D’un coup, on dirait un pianiste en feu.' },
    { art: 'couronne', place: 'bas', bg: '#ff8a3d', ink: NOIR, head: 'Pas de la house ?', text: 'Il raconte que le DJ Ron Hardy passe le morceau six fois de suite. Le patron du label, lui, fait la moue : ce n’est pas de la house. Vexé, Jefferson ajoute un sous-titre : « l’hymne de la house ».' },
    { art: 'cover', place: 'haut', bg: '#f28c28', ink: NOIR, head: 'Move Your Body', text: 'Des DJ se mettent à chercher des pianistes capables de jouer comme lui. Lui-même n’y arrivait qu’au ralenti. Monte le son et guette l’arrivée du piano.' },
  ],
  sources: 'Wikipédia, Red Bull Music Academy, The Quietus, Gearspace',
}, {
  id: 'chime-orbital', style: 'Techno', title: 'Un tube fabriqué dans un placard, juste avant d’aller au pub', mood: 'rave-90s', track: 'Chime', vignette: 0,
  pages: [
    { art: 'cover', place: 'bas', bg: JAUNE, ink: NOIR, head: 'Un tube fabriqué dans un placard, juste avant d’aller au pub', text: SUITE },
    { art: 'placard', place: 'haut', bg: '#9cc2ff', ink: NOIR, head: 'Sous l’escalier', text: 'Fin des années 80, dans le Kent anglais. Chez les parents Hartnoll, le placard sous l’escalier a été agrandi pour faire un bureau. Paul y case ses synthés et sa boîte à rythmes. Studio prêt.' },
    { art: 'cassette', place: 'partage', bg: GRIS, ink: NOIR, head: 'Vite, le pub', text: 'Un jour, avant de filer au pub, Paul boucle un morceau et l’enregistre sur le magnétophone à cassettes de son père. Pas de grand studio. Une cassette, et hop, dehors.' },
    { art: 'prise', place: 'bas', bg: '#8fd0b0', ink: NOIR, head: 'Mars 1990', text: 'Le morceau grimpe dans les classements et les deux frères passent à la télé. On leur impose le playback. Alors ils posent les prises de courant bien en vue sur leurs claviers. Rien n’est branché.' },
    { art: 'cover', place: 'haut', bg: JAUNE, ink: NOIR, head: 'Chime', text: 'La cassette du placard lance la carrière d’Orbital, l’un des grands noms de l’électronique anglaise. Écoute ces petites notes qui sonnent : le pub pouvait attendre.' },
  ],
  sources: 'Wikipédia, Sound On Sound, DJ Mag, SoundGym',
}, {
  id: 'sandstorm-darude', style: 'Trance', title: 'Le tube qui doit son nom à l’écran d’un synthétiseur', mood: 'cardio', track: 'Sandstorm', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ROUGE, ink: NOIR, head: 'Le tube qui doit son nom à l’écran d’un synthétiseur', text: SUITE },
    { art: 'etiquette', place: 'partage', bg: CREME, ink: NOIR, head: 'Rude Boy', text: 'En Finlande, à une fête, Ville Virtanen passe le même morceau en boucle : « Rude Boy », de Leila K. Ses copains le surnomment pareil. À force d’être répété, le nom s’use et devient Darude.' },
    { art: 'brouillon', place: 'haut', bg: NUIT, ink: PAPIER, head: 'Un nom, vite', text: '1999. Il a un morceau, mais pas de titre. Avec son équipe, il noircit une page d’idées. Rien ne colle. Et puis leurs yeux tombent sur le synthé Roland, là, juste devant eux.' },
    { art: 'sable', place: 'bas', bg: '#ffe2a8', ink: NOIR, head: 'Sand storm', text: 'Quand on allume cette machine, le premier son proposé s’appelle « Sandstorm », tempête de sable. C’est justement lui qui joue les accords du morceau. Titre trouvé. Merci, le bouton marche.' },
    { art: 'cover', place: 'haut', bg: ROUGE, ink: NOIR, head: 'Sandstorm', text: 'Des années plus tard, Internet en fait une blague : quel que soit le morceau, si tu demandes son titre, on te répond « Darude, Sandstorm ». Pour une fois, c’est vrai.' },
  ],
  sources: 'MusicRadar, Sound On Sound, Future Music, Wikipédia',
}, {
  id: 'le-freak-chic', style: 'Disco', title: 'Refoulés en boîte, ils rentrent chez eux écrire un numéro un', mood: 'apero-soleil', track: 'Le Freak', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#120a0e', ink: PAPIER, head: 'Refoulés en boîte, ils rentrent chez eux écrire un numéro un', text: SUITE },
    { art: 'porteClub', place: 'haut', bg: '#35264a', ink: PAPIER, head: '31 décembre 1977', text: 'New York. Grace Jones invite Nile Rodgers et Bernard Edwards, du groupe Chic, au Studio 54, la boîte la plus courue de la ville. Ils se présentent à la porte. On ne les laisse pas entrer.' },
    { art: 'eclairs', place: 'bas', bg: NUIT, ink: PAPIER, head: 'La colère', text: 'Ils rentrent et prennent leurs instruments. De rage, ils chantent en boucle une insulte destinée au portier. Le problème, c’est que le groove est excellent. Le vrai problème, c’est l’insulte.' },
    { art: 'bulle', place: 'partage', bg: '#ff8fd0', ink: NOIR, head: 'Deux mots', text: 'Impossible de passer ça à la radio. Ils remplacent le gros mot par « freak out ». L’injure devient une invitation à danser. Le portier vient d’inspirer un tube, et il n’en sait rien.' },
    { art: 'cover', place: 'haut', bg: '#120a0e', ink: PAPIER, head: 'Le Freak', text: 'Sorti en 1978, il devient numéro un aux États-Unis et reste le single le plus vendu de Warner jusqu’à « Vogue » de Madonna. Écoute, et pense au portier.' },
  ],
  sources: 'Wikipédia, Sound On Sound, Radio X, AARP',
}, {
  id: 'aint-no-sunshine', style: 'Soul', title: 'Il fabrique des toilettes d’avion et répète 26 fois « I know »', mood: 'soul-motown', track: 'Ain\'t No Sunshine', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: CREME, ink: NOIR, head: 'Il fabrique des toilettes d’avion et répète 26 fois « I know »', text: SUITE },
    { art: 'hublot', place: 'haut', bg: '#4f9fe0', ink: NOIR, head: 'À l’usine', text: 'Début des années 70. Bill Withers a la trentaine et un vrai métier : il fabrique des toilettes pour les Boeing 747. La musique, c’est à côté. Il écrit quand même une chanson.' },
    { art: 'iknow', place: 'partage', bg: CREME, ink: NOIR, head: 'Le trou', text: 'En studio, il manque un couplet. En attendant de l’écrire, il chante « I know », encore et encore. Vingt-six fois. C’est du remplissage. Il compte bien trouver mieux plus tard.' },
    { art: 'gomme', place: 'bas', bg: JAUNE, ink: NOIR, head: 'Touche à rien', text: 'Booker T. Jones, le producteur, l’arrête : laisse ça comme ça. Withers n’est pas convaincu, mais il cède. Le brouillon reste sur le disque. C’est le passage que tout le monde attend.' },
    { art: 'cover', place: 'haut', bg: CREME, ink: NOIR, head: 'Ain’t No Sunshine', text: 'Le single devient disque d’or. Pour fêter ça, sa maison de disques lui offre un siège de toilettes doré. Écoute, et compte les « I know » : il y en a bien 26.' },
  ],
  sources: 'Wikipédia, Gold Radio, The Independent, Rolling Stone',
}, {
  id: 'umbrella-rihanna', style: 'R&B', title: 'Elle chante un parapluie, et la pluie ne s’arrête plus', mood: 'rnb-2000', track: 'Umbrella', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#35264a', ink: PAPIER, head: 'Elle chante un parapluie, et la pluie ne s’arrête plus', text: SUITE },
    { art: 'charleston', place: 'haut', bg: '#9cc2ff', ink: NOIR, head: 'Atlanta, 2007', text: 'En janvier, le producteur Tricky Stewart fait tourner une petite boucle de batterie en studio. The-Dream l’entend, passe au micro, et un mot sort presque aussitôt : « umbrella ». La maquette suit.' },
    { art: 'portes', place: 'partage', bg: CREME, ink: NOIR, head: 'Non merci', text: 'Ils pensent à Britney Spears. Refusé : son album a déjà ce qu’il lui faut. Mary J. Blige passe son tour aussi. Le parapluie cherche toujours quelqu’un pour le tenir. Ce sera Rihanna.' },
    { art: 'deluge', place: 'bas', bg: '#8f9fc0', ink: NOIR, head: 'Dix semaines', text: 'Au Royaume-Uni, le titre reste numéro un dix semaines de suite. Au même moment, le pays prend des trombes d’eau, avec un mois de juin record. La presse parle de malédiction du parapluie.' },
    { art: 'cover', place: 'haut', bg: '#35264a', ink: PAPIER, head: 'Umbrella', text: 'La chanson remporte un Grammy et installe Rihanna pour de bon. La météo n’y est pour rien, évidemment. Écoute-la quand même avec un imperméable, au cas où.' },
  ],
  sources: 'Wikipédia, uDiscover Music, Music Week, NME',
}, {
  id: 'take-five', style: 'Jazz', title: 'Il aurait échangé ce tube contre un rasoir électrique', mood: 'jazz-club', track: 'Take Five', vignette: 0,
  pages: [
    { art: 'cover', place: 'bas', bg: '#6b3f22', ink: PAPIER, head: 'Il aurait échangé ce tube contre un rasoir électrique', text: SUITE },
    { art: 'pentagone', place: 'partage', bg: JAUNE, ink: NOIR, head: 'Cinq temps', text: '1959. Joe Morello, le batteur de Dave Brubeck, s’ennuie à compter jusqu’à quatre. Il veut jouer à cinq temps, avec un solo de batterie. Le saxophoniste Paul Desmond s’y colle et écrit la mélodie.' },
    { art: 'balance', place: 'haut', bg: '#9cc2ff', ink: NOIR, head: 'Le rasoir', text: 'Desmond n’y croit pas trop. Il blague : il aurait cédé tous ses droits contre un rasoir électrique d’occasion. Au label, on doute aussi : personne ne peut danser là-dessus.' },
    { art: 'pieces', place: 'bas', bg: '#2f6b5a', ink: PAPIER, head: 'La surprise', text: 'En 1961, le morceau décolle pour de bon. Il devient le single de jazz le plus vendu de l’histoire. À sa mort, en 1977, Desmond lègue ses droits à la Croix-Rouge américaine. Des millions de dollars.' },
    { art: 'cover', place: 'haut', bg: '#6b3f22', ink: PAPIER, head: 'Take Five', text: 'Heureusement, personne n’avait de rasoir à échanger. Écoute, et essaie de taper du pied : un, deux, trois, quatre, cinq. Si tu te perds, c’est normal.' },
  ],
  sources: 'Wikipédia, NPR, Bibliothèque du Congrès, Rifftides',
}, {
  id: 'superstition', style: 'Funk', title: 'Le riff offert à un ami, puis repris par la maison de disques', mood: 'funk', track: 'Superstition', vignette: 6,
  pages: [
    { art: 'cover', place: 'bas', bg: JAUNE, ink: NOIR, head: 'Le riff offert à un ami, puis repris par la maison de disques', text: SUITE },
    { art: 'batterie', place: 'partage', bg: '#f0a6ff', ink: NOIR, head: 'La pause', text: 'New York, 1972. Jeff Beck, guitariste, participe au nouvel album de Stevie Wonder. En échange, Stevie lui doit une chanson. Pendant une pause, Beck s’assoit à la batterie et s’amuse.' },
    { art: 'popcorn', place: 'haut', bg: ROUGE, ink: NOIR, head: 'Continue !', text: 'Beck raconte que Stevie entre, entend le rythme et lui dit de ne surtout pas s’arrêter. Il file au clavinet, un clavier qui claque comme une guitare, et trouve le riff. Le cadeau est là.' },
    { art: 'cadeau', place: 'partage', bg: '#8fd0b0', ink: NOIR, head: 'Trop bon', text: 'Chez Motown, on écoute, et on refuse de lâcher un tube pareil. Le single sort à l’automne, chanté par Stevie, avant que Beck ait pu publier le sien. Le cadeau est reparti avec le papier.' },
    { art: 'cover', place: 'haut', bg: JAUNE, ink: NOIR, head: 'Superstition', text: '« Superstition » monte à la première place aux États-Unis. Beck enregistre quand même sa version, mais trop tard. Écoute le riff, et imagine l’avoir offert.' },
  ],
  sources: 'MusicRadar, Okayplayer, Wikipédia, Ultimate Classic Rock',
}, {
  id: 'la-mer-trenet', style: 'Chanson française', title: '« La Mer », née dans un train et refusée par une chanteuse', mood: 'chanson-francaise', track: 'La Mer', vignette: 6,
  pages: [
    { art: 'cover', place: 'bas', bg: CREME, ink: NOIR, head: '« La Mer », née dans un train et refusée par une chanteuse', text: SUITE },
    { art: 'train', place: 'haut', bg: '#7a2a14', ink: PAPIER, head: '1943, en train', text: 'Charles Trenet longe la Méditerranée en train. Par la fenêtre, l’étang de Thau brille. Une mélodie arrive, il la griffonne sur un papier. Son pianiste, Léo Chauliac, l’aide à la mettre au propre.' },
    { art: 'bouteille', place: 'bas', bg: '#ffd9a0', ink: NOIR, head: 'Non, merci', text: 'La chanson est proposée à la chanteuse Suzy Solidor. Elle refuse tout net. Des chansons sur la mer, aurait-elle dit, on lui en apporte tous les jours. Trenet range la sienne.' },
    { art: 'bateau', place: 'partage', bg: '#9fd8ea', ink: NOIR, head: 'Le retour', text: 'Fin 1945, un autre chanteur, Roland Gerbeau, l’enregistre le premier. Trenet se décide enfin en mars 1946. Trois ans après le train, sa petite mélodie prend le large. Cette fois, elle flotte.' },
    { art: 'cover', place: 'haut', bg: CREME, ink: NOIR, head: 'La Mer', text: 'En anglais, c’est une chanson d’amour, « Beyond the Sea », tube de Bobby Darin. Robbie Williams la chante à la fin du « Monde de Nemo ». Écoute l’original côté fenêtre.' },
  ],
  sources: 'Wikipédia, Roé, The New World, Ma chanson française',
}, {
  id: 'demain-cest-loin', style: 'Rap français', title: 'Neuf minutes, zéro refrain : le pari un peu fou d’IAM', mood: 'boom-bap', track: 'Demain c\'est loin', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: GRIS, ink: NOIR, head: 'Neuf minutes, zéro refrain : le pari un peu fou d’IAM', text: SUITE },
    { art: 'puzzle', place: 'haut', bg: '#24643a', ink: PAPIER, head: 'Une chanson solo', text: 'Au départ, le morceau n’est pas pour IAM. Shurik’n le garde pour son album à lui. Mais Akhenaton a écrit un texte qui colle parfaitement au sien. Les deux feuilles se retrouvent sur la même table.' },
    { art: 'ruban', place: 'bas', bg: '#ff8a3d', ink: NOIR, head: 'Trop long', text: 'Pas de refrain. Pas de pause. Deux voix, neuf minutes. Les maisons de disques veulent des morceaux calibrés ? Kheops, le DJ du groupe, raconte qu’ils ont fait long exprès pour les embêter.' },
    { art: 'dominos', place: 'partage', bg: NUIT, ink: PAPIER, head: 'À la fin', text: 'Où ranger un morceau pareil ? Tout au bout. Il ferme « L’École du micro d’argent », sorti en 1997. Après lui, plus rien. De toute façon, qui voudrait passer juste derrière ?' },
    { art: 'cover', place: 'haut', bg: GRIS, ink: NOIR, head: 'Demain c’est loin', text: 'Le site l’Abcdr du son l’a classé numéro un de ses cent classiques du rap français. Trouve neuf minutes devant toi, mets un casque, et laisse-le aller au bout.' },
  ],
  sources: 'Wikipédia, Abcdr du son, Slate, Blog IAM',
}, {
  id: 'sleng-teng', style: 'Reggae', title: 'Un petit clavier Casio fait basculer le reggae dans le numérique', mood: 'dancehall', track: 'Under Mi Sleng Teng', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#0f3b3a', ink: PAPIER, head: 'Un petit clavier Casio fait basculer le reggae dans le numérique', text: SUITE },
    { art: 'casio', place: 'haut', bg: '#4faa6a', ink: NOIR, head: 'Tokyo, 1980', text: 'Hiroko Okuda sort de ses études de musique et entre chez Casio. Première mission : créer les rythmes automatiques d’un petit clavier grand public. Elle adore le reggae. Elle programme un rythme « rock ».' },
    { art: 'basse', place: 'partage', bg: NOIR, ink: PAPIER, head: 'Kingston', text: 'Quelques années plus tard, en Jamaïque, Noel Davey et le chanteur Wayne Smith explorent ce clavier. Ils tombent sur le fameux rythme. Une basse ronde, têtue, déjà prête. Il n’y a plus qu’à chanter.' },
    { art: 'jouet', place: 'bas', bg: '#9cc2ff', ink: NOIR, head: 'Au ralenti', text: 'Ils l’apportent au producteur King Jammy. Il ralentit la machine, ajoute du piano et des claps. Pas de bassiste, pas de batteur : le groupe entier tient dans un jouet en plastique.' },
    { art: 'cover', place: 'haut', bg: '#0f3b3a', ink: PAPIER, head: 'Under Mi Sleng Teng', text: 'Le rythme est repris des centaines de fois. Okuda, elle, ne découvre l’affaire qu’en 1986, en lisant un magazine. Écoute la basse : c’est son bouton « rock ».' },
  ],
  sources: 'Wikipédia, Nippon.com, Engadget, DancehallMag',
}, {
  id: 'boom-boom-hooker', style: 'Blues', title: 'Toujours en retard, il en tire l’un de ses plus grands blues', mood: 'blues-delta', track: 'Boom Boom', vignette: 6,
  pages: [
    { art: 'cover', place: 'bas', bg: '#e8d6b4', ink: NOIR, head: 'Toujours en retard, il en tire l’un de ses plus grands blues', text: SUITE },
    { art: 'tabouret', place: 'haut', bg: NUIT, ink: PAPIER, head: 'Apex Bar, Detroit', text: 'John Lee Hooker joue régulièrement dans ce bar. L’orchestre est prêt, les verres sont servis, il manque juste quelqu’un. Lui. Il raconte qu’il n’arrivait jamais à l’heure. Jamais.' },
    { art: 'comptoir', place: 'bas', bg: '#2f6b5a', ink: PAPIER, head: 'La serveuse', text: 'Derrière le bar, une certaine Willa le voit débarquer soir après soir. Elle le taquine toujours pareil : « boom boom », encore en retard. Un jour, il l’entend autrement. Ça sonne comme une chanson.' },
    { art: 'toctoc', place: 'partage', bg: JAUNE, ink: NOIR, head: 'Chicago, 1961', text: 'Il en fait un blues et l’enregistre pour de bon. La phrase d’accueil devient le refrain, sec comme deux coups sur une porte. Le retardataire tient son tube, et la serveuse tient le titre.' },
    { art: 'cover', place: 'haut', bg: '#e8d6b4', ink: NOIR, head: 'Boom Boom', text: 'Le morceau sort en 1962, et les Animals le reprennent deux ans plus tard. Comme excuse de retard, difficile de faire mieux. Écoute, tu as le temps.' },
  ],
  sources: 'Wikipédia, Bibliolore, Music Origins, Blues Foundation',
}, {
  id: 'blitzkrieg-bop', style: 'Punk', title: 'Le cri de guerre du punk est né avec un sac de courses', mood: 'punk-77', track: 'Blitzkrieg Bop', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ENCRE, ink: PAPIER, head: 'Le cri de guerre du punk est né avec un sac de courses', text: SUITE },
    { art: 'megaphone', place: 'partage', bg: '#ff8fd0', ink: NOIR, head: 'Jaloux', text: 'Milieu des années 70. Un tube passe partout : « Saturday Night », des Bay City Rollers, un groupe pour ados. On y scande le titre en chœur. Les Ramones, blousons noirs, veulent exactement la même chose.' },
    { art: 'courses', place: 'haut', bg: '#8fd0b0', ink: NOIR, head: 'Les courses', text: 'Tommy, le batteur, raconte qu’il rentre à pied de l’épicerie, un sac dans les bras. Un slogan lui vient en chemin : « Hey ! Ho ! Let’s go ! » Le lait est encore frais.' },
    { art: 'titre', place: 'bas', bg: GRIS, ink: NOIR, head: 'Mauvais titre', text: 'La chanson s’appelle d’abord « Animal Hop ». Le bassiste, Dee Dee, préfère « Blitzkrieg Bop ». C’est plus brutal, et on y danse encore. Elle sort en 1976. Les radios, elles, regardent ailleurs.' },
    { art: 'cover', place: 'haut', bg: ENCRE, ink: PAPIER, head: 'Blitzkrieg Bop', text: 'Pas un gros tube à sa sortie, et pourtant des stades entiers reprennent son cri, jusque dans les matchs de baseball. Vas-y, crie-le avec eux. Pose le sac d’abord.' },
  ],
  sources: 'Louder, Far Out, Wikipédia, Rolling Stone',
}, {
  id: 'iommi-metal', style: 'Metal', title: 'Deux bouts de doigts en plastique et un son plus lourd', mood: 'headbang', track: 'Children of the Grave', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: ENCRE, ink: PAPIER, head: 'Deux bouts de doigts en plastique et un son plus lourd', text: SUITE },
    { art: 'presse', place: 'haut', bg: '#a9b4bf', ink: NOIR, head: 'Dernier jour', text: 'Tony Iommi, 17 ans, quitte l’usine pour partir en tournée avec sa guitare. À midi, il hésite à y retourner. Sa mère insiste : on finit sa journée. L’après-midi, une machine lui coupe deux bouts de doigts.' },
    { art: 'django', place: 'bas', bg: '#24643a', ink: PAPIER, head: 'Le disque', text: 'Il croit que la guitare, c’est fini. Son chef d’atelier lui apporte un disque de Django Reinhardt, et lui explique : ce guitariste joue avec deux doigts valides. Iommi écoute. Bon. Pas d’excuse.' },
    { art: 'capuchons', place: 'partage', bg: JAUNE, ink: NOIR, head: 'Bricolage', text: 'Il fait fondre une bouteille de liquide vaisselle, se moule des bouts de doigts, puis les couvre de cuir. Plus tard, il détend ses cordes. C’est plus doux pour la main. Et le son devient énorme.' },
    { art: 'cover', place: 'haut', bg: ENCRE, ink: PAPIER, head: 'Children of the Grave', text: 'En 1971, Black Sabbath grave ce morceau avec une guitare accordée bien plus bas que d’habitude. Des générations de groupes feront pareil. Monte les basses.' },
  ],
  sources: 'Wikipédia, Far Out, iHeart, Rolling Stone',
}, {
  id: 'teen-spirit', style: 'Grunge', title: 'L’hymne d’une génération porte le nom d’un déodorant', mood: 'grunge-90s', track: 'Smells Like Teen Spirit', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#2a2c2e', ink: PAPIER, head: 'L’hymne d’une génération porte le nom d’un déodorant', text: SUITE },
    { art: 'feutre', place: 'partage', bg: '#e07a50', ink: NOIR, head: 'Sur le mur', text: 'Kathleen Hanna, chanteuse du groupe punk Bikini Kill, écrit une phrase sur le mur de son ami Kurt Cobain : il sent le « Teen Spirit ». Il ne sait pas encore ce que ça veut dire.' },
    { art: 'ampoule', place: 'haut', bg: '#ff8a6a', ink: NOIR, head: 'Quelle poésie', text: 'Cobain adore. L’esprit adolescent, la révolte, tout y est. Il y voit un compliment et veut glisser la phrase dans une chanson. Il demande la permission à Hanna, qui se demande bien ce qu’il va en tirer.' },
    { art: 'stick', place: 'bas', bg: JAUNE, ink: NOIR, head: 'Au rayon hygiène', text: 'Ce qu’il ignore, c’est que Teen Spirit est une marque. De déodorant. Pour adolescentes. Hanna et une amie avaient repéré ce nom en magasin et l’avaient trouvé hilarant. La blague était là.' },
    { art: 'cover', place: 'haut', bg: '#2a2c2e', ink: PAPIER, head: 'Smells Like Teen Spirit', text: 'Le titre sort en 1991 et propulse Nirvana dans le monde entier. Le déodorant n’en demandait pas tant. Écoute ce riff : ça ne sent plus vraiment la rose.' },
  ],
  sources: 'Wikipédia, Loudwire, SBS, Radio X',
}, {
  id: 'take-on-me', style: 'Pop', title: 'Un tube raté, sauvé par 3 000 dessins au crayon', mood: 'nostalgie-80s', track: 'Take On Me', vignette: 14,
  pages: [
    { art: 'cover', place: 'bas', bg: '#120a0e', ink: PAPIER, head: 'Un tube raté, sauvé par 3 000 dessins au crayon', text: SUITE },
    { art: 'naufrage', place: 'haut', bg: '#bfe3ee', ink: NOIR, head: '1984, le bide', text: 'Trois Norvégiens, a-ha, sortent une chanson dont ils sont sûrs. Chez eux, ça marche. Ailleurs, le single coule à pic. Beaucoup rangeraient leur synthé. Eux recommencent et réenregistrent le morceau.' },
    { art: 'crayon', place: 'partage', bg: '#ff8a6a', ink: NOIR, head: 'Une idée', text: 'Chez Warner, on y croit encore. On commande un nouveau clip, à moitié filmé, à moitié dessiné. Deux animateurs, Michael Patterson et Candace Reckinger, taillent leurs crayons. Beaucoup de crayons.' },
    { art: 'folio', place: 'bas', bg: '#f28c28', ink: NOIR, head: 'Image par image', text: 'Ils redessinent les acteurs à la main, une image après l’autre. Environ trois mille dessins, des semaines de travail, pour quelques minutes de clip. Une main au crayon sort de la page, et tout le monde regarde.' },
    { art: 'cover', place: 'haut', bg: '#120a0e', ink: PAPIER, head: 'Take On Me', text: 'En octobre 1985, la chanson arrive numéro un aux États-Unis. Le clip a dépassé depuis le milliard de vues. Écoute, et tente la note aiguë. Seul chez toi, de préférence.' },
  ],
  sources: 'Wikipédia, Mental Floss, History.com, Rolling Stone',
}, {
  id: 'bolero-ravel', style: 'Classique', title: 'Le chef-d’œuvre dont son auteur disait : pas de musique dedans', mood: 'classique-majestueux', track: 'Boléro', vignette: 12,
  pages: [
    { art: 'cover', place: 'bas', bg: '#2a1219', ink: PAPIER, head: 'Le chef-d’œuvre dont son auteur disait : pas de musique dedans', text: SUITE },
    { art: 'volume', place: 'haut', bg: JAUNE, ink: NOIR, head: 'Paris, 1928', text: 'La danseuse Ida Rubinstein commande un ballet à Maurice Ravel. Il tente une expérience : deux mélodies cousines, un rythme, et on répète. Sans développer. On monte juste le son, pendant un quart d’heure.' },
    { art: 'caisse', place: 'partage', bg: '#9cc2ff', ink: NOIR, head: '169 fois', text: 'À la caisse claire, le même petit rythme revient 169 fois. Le musicien démarre presque sans bruit et ne doit ni accélérer ni flancher. Au fond de l’orchestre, quelqu’un compte très fort dans sa tête.' },
    { art: 'partition', place: 'bas', bg: '#a83f24', ink: PAPIER, head: 'Au fou !', text: 'La légende veut qu’à la première, une dame crie que Ravel est fou. Il aurait répondu qu’elle, au moins, avait compris. Au compositeur Honegger, il confie avoir écrit un seul chef-d’œuvre, hélas sans musique.' },
    { art: 'cover', place: 'haut', bg: '#2a1219', ink: PAPIER, head: 'Boléro', text: 'Cette musique sans musique est devenue l’une des plus célèbres du répertoire. Commence avec le volume assez bas. Fais-moi confiance : ça va monter tout seul.' },
  ],
  sources: 'Wikipédia, Philharmonie de Berlin, Classic FM, The Conversation',
}, {
  id: 'chega-de-saudade', style: 'Bossa nova', title: 'La bossa nova s’est inventée dans une salle de bains', mood: 'bossa-nova', track: 'Chega de Saudade', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#0f3b3a', ink: PAPIER, head: 'La bossa nova s’est inventée dans une salle de bains', text: SUITE },
    { art: 'ruelle', place: 'haut', bg: '#9fd8ea', ink: NOIR, head: 'Diamantina', text: 'Milieu des années 50, au Brésil. João Gilberto s’installe chez sa sœur, à Diamantina, loin de Rio. Il a sa guitare et du temps. Et il y repère vite la meilleure pièce de la maison.' },
    { art: 'douche', place: 'bas', bg: '#9fd0c8', ink: NOIR, head: 'Porte fermée', text: 'C’est la salle de bains. Le carrelage renvoie chaque son. Il s’y enferme pour jouer et chanter tout bas, presque en murmurant. Il cherche un rythme. Pour prendre une douche, revenez plus tard.' },
    { art: 'brise', place: 'partage', bg: '#f28c28', ink: NOIR, head: 'Rio, 1958', text: 'Il enregistre enfin sa trouvaille. À São Paulo, raconte l’écrivain Ruy Castro, un responsable des ventes trouve ce filet de voix si bizarre qu’il casse le disque. Un chanteur enrhumé, dit-on.' },
    { art: 'cover', place: 'haut', bg: '#0f3b3a', ink: PAPIER, head: 'Chega de Saudade', text: 'Ce murmure lance la bossa nova, et la planète entière baisse d’un ton. Écoute la voix, toute proche, sans effort. On entendrait presque le carrelage.' },
  ],
  sources: 'NPR, Longreads, Smithsonian, La Tercera',
}, {
  id: 'voodoo-ray', style: 'Acid house', title: 'Le sampler est plein, alors le titre perd un bout', mood: 'session-tb03', track: 'Voodoo Ray', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ROUGE, ink: NOIR, head: 'Le sampler est plein, alors le titre perd un bout', text: SUITE },
    { art: 'rires', place: 'haut', bg: '#7c8cff', ink: NOIR, head: 'Manchester, 1988', text: 'Gerald Simpson, alias A Guy Called Gerald, bricole un morceau. Il lui faut une voix. Il va la chercher au rayon le moins attendu : un disque de sketchs des comiques Peter Cook et Dudley Moore.' },
    { art: 'boite', place: 'partage', bg: '#ff8fd0', ink: NOIR, head: 'Plus de place', text: 'Il veut deux mots du sketch : « voodoo rage », la rage vaudou. Mais son sampler a une mémoire minuscule. La machine enregistre, enregistre, puis coupe. La fin du mot reste dehors.' },
    { art: 'barres', place: 'bas', bg: NOIR, ink: PAPIER, head: 'Le bout en moins', text: 'Dans les enceintes, il reste « voodoo ray ». Ça ne veut plus dire grand-chose, mais c’est bien plus beau. Il garde tout : l’accident, la voix, et même le titre. Adieu la rage.' },
    { art: 'cover', place: 'haut', bg: ROUGE, ink: NOIR, head: 'Voodoo Ray', text: 'C’est devenu un classique de l’acid house anglaise. Quelques secondes de mémoire en plus, et il s’appelait autrement. Écoute la voix : le mot coupé, c’est là.' },
  ],
  sources: 'Wikipédia, Sound On Sound, Red Bull Music Academy, Electronic Sound',
}, {
  id: 'walk-this-way', style: 'Hip-hop', title: 'Ils détestent la chanson, et elle fait exploser leur carrière', mood: 'hip-hop-golden', track: 'Walk This Way', vignette: 4,
  pages: [
    { art: 'cover', place: 'bas', bg: GRIS, ink: NOIR, head: 'Ils détestent la chanson, et elle fait exploser leur carrière', text: SUITE },
    { art: 'film', place: 'partage', bg: JAUNE, ink: NOIR, head: 'Au cinéma', text: '1975. Les rockeurs d’Aerosmith cherchent des paroles. Pause ciné : ils vont voir « Frankenstein Junior », de Mel Brooks. Une réplique du bossu les amuse beaucoup. Ils tiennent leur titre.' },
    { art: 'boucle', place: 'haut', bg: '#ff8a3d', ink: NOIR, head: 'Quelques secondes', text: 'Dix ans plus tard, à New York, les DJ adorent le début du disque : juste la batterie. Run-DMC rappe dessus depuis longtemps, sans avoir écouté la suite. Il y a donc un chanteur ?' },
    { art: 'mur', place: 'bas', bg: CREME, ink: NOIR, head: 'Du charabia', text: 'Le producteur Rick Rubin veut qu’ils reprennent toute la chanson. Ils écoutent les paroles et trouvent ça ridicule : du charabia de péquenaud, dit Run. Ils ont peur d’y laisser leur carrière. Ils cèdent.' },
    { art: 'cover', place: 'haut', bg: GRIS, ink: NOIR, head: 'Walk This Way', text: 'En 1986, la reprise monte jusqu’à la quatrième place aux États-Unis, relance Aerosmith et porte le rap jusqu’au grand public. Écoute le début : c’était ça, leur bout préféré.' },
  ],
  sources: 'Snopes, Wikipédia, New Statesman, Louder',
}, {
  id: 'smoke-on-the-water', style: 'Rock', title: 'Un casino brûle, et un riff entre dans l’histoire', mood: 'hard-rock-70s', track: 'Smoke on the Water', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: '#2a2c2e', ink: PAPIER, head: 'Un casino brûle, et un riff entre dans l’histoire', text: SUITE },
    { art: 'fusee', place: 'haut', bg: NUIT, ink: PAPIER, head: '4 décembre 1971', text: 'Montreux, en Suisse. Deep Purple doit enregistrer son album dans le casino. Juste avant, Frank Zappa y donne un concert. Dans la salle, quelqu’un tire une fusée éclairante vers le plafond.' },
    { art: 'fumee', place: 'partage', bg: '#e8a27a', ink: NOIR, head: 'Le lac', text: 'Le public sort, le casino brûle entièrement. Deep Purple regarde la fumée s’étaler sur le lac Léman. Quelques jours après, le bassiste Roger Glover se réveille avec une phrase en tête. C’est le titre.' },
    { art: 'couloir', place: 'bas', bg: '#8fd0b0', ink: NOIR, head: 'Dans le couloir', text: 'Le groupe enregistre le fameux riff dans un théâtre voisin. Trop de bruit : la police l’arrête. Il finit l’album au bout d’un couloir, dans un grand hôtel vide. Le riff ? Un parmi d’autres, pensent-ils.' },
    { art: 'cover', place: 'haut', bg: '#2a2c2e', ink: PAPIER, head: 'Smoke on the Water', text: 'Il finit sur l’album « Machine Head », en 1972, et tous les débutants à la guitare massacrent ce riff depuis. Écoute l’original : les paroles racontent l’incendie.' },
  ],
  sources: 'NPR, Wikipédia, Louder, MusicRadar',
}, {
  id: 'pedro-navaja', style: 'Salsa', title: 'Trop long pour la radio, il devient un géant de la salsa', mood: 'salsa', track: 'Pedro Navaja', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ROUGE, ink: NOIR, head: 'Trop long pour la radio, il devient un géant de la salsa', text: SUITE },
    { art: 'lampadaire', place: 'haut', bg: '#4a1f18', ink: PAPIER, head: 'Un vieux bandit', text: 'Rubén Blades raconte qu’à 12 ans, il est fasciné par « Mack the Knife », l’histoire chantée d’un truand. Des années après, il invente le sien, et l’installe dans un quartier latino de New York.' },
    { art: 'sablier', place: 'bas', bg: '#9cc2ff', ink: NOIR, head: 'Sept minutes', text: '1978. Avec Willie Colón, il enregistre plus de sept minutes de récit, avec un vrai rebondissement. Blades raconte qu’autour de lui, on grimace : bien trop long. Le public, lui, veut connaître la fin.' },
    { art: 'coucou', place: 'partage', bg: '#f28c28', ink: NOIR, head: 'Surprise', text: 'À la fin, Pedro Navaja meurt. Enfin, on le croyait. En 1985, Blades sort une suite, « Sorpresas » : le bandit est vivant, on avait mal regardé. Aucune série n’aurait osé.' },
    { art: 'cover', place: 'haut', bg: ROUGE, ink: NOIR, head: 'Pedro Navaja', text: 'L’album « Siembra » devient l’un des plus vendus de l’histoire de la salsa. Même sans parler espagnol, tu vas suivre : il raconte ça comme un film.' },
  ],
  sources: 'Wikipédia, La Nación, El Tiempo, La Jornada',
}, {
  id: 'jaws-deux-notes', style: 'Musiques de film', title: 'Deux notes au piano, et Spielberg croit à une blague', mood: 'thriller', track: 'Jaws Main Title', vignette: 14,
  pages: [
    { art: 'cover', place: 'bas', bg: '#2a2c2e', ink: PAPIER, head: 'Deux notes au piano, et Spielberg croit à une blague', text: SUITE },
    { art: 'requin', place: 'haut', bg: '#bfe3ee', ink: NOIR, head: 'Le requin boude', text: 'Steven Spielberg tourne « Les Dents de la mer » avec un requin mécanique. L’eau salée le détraque sans arrêt. Le monstre du film passe son temps en panne. Il va falloir faire peur sans lui.' },
    { art: 'aileron', place: 'partage', bg: CREME, ink: NOIR, head: 'Deux doigts', text: 'John Williams s’assoit au piano pour présenter son thème. Deux notes graves. Les mêmes. Encore. Spielberg éclate de rire : il attendait une vraie mélodie, et il pense que c’est une plaisanterie.' },
    { art: 'ronds', place: 'bas', bg: '#1f4f7a', ink: PAPIER, head: 'Encore une fois', text: 'Ce n’est pas une plaisanterie. Spielberg redemande le passage, et soudain ça marche. Deux notes qui approchent, qui accélèrent : plus besoin de voir le requin. On l’entend arriver.' },
    { art: 'cover', place: 'haut', bg: '#2a2c2e', ink: PAPIER, head: 'Jaws Main Title', text: 'La musique vaut un Oscar à John Williams en 1976. Deux notes, une statuette : beau rendement. Écoute-la, mais peut-être pas juste avant la plage.' },
  ],
  sources: 'MusicRadar, Wikipédia, NBC, Syfy',
}, {
  id: 'tetris-type-a', style: 'Jeux vidéo', title: 'La musique de Tetris parle d’un marchand ambulant de 1861', mood: 'jeux-video', track: 'Tetris (Type A)', vignette: 3,
  pages: [
    { art: 'cover', place: 'bas', bg: ENCRE, ink: PAPIER, head: 'La musique de Tetris parle d’un marchand ambulant de 1861', text: SUITE },
    { art: 'colporteur', place: 'haut', bg: '#9fd8ea', ink: NOIR, head: 'Russie, 1861', text: 'Le poète Nikolaï Nekrassov publie l’histoire d’un marchand ambulant et d’une jeune fille. Le poème devient une chanson populaire, « Korobeïniki ». Aucune brique n’est tombée pour l’instant.' },
    { art: 'console', place: 'bas', bg: '#7c8cff', ink: NOIR, head: 'Japon, 1989', text: 'Nintendo prépare Tetris pour sa Game Boy. Hirokazu Tanaka arrange le vieil air russe pour la petite puce sonore de la console. Plus d’un siècle après, le marchand voyage de poche en poche.' },
    { art: 'blouse', place: 'partage', bg: NUIT, ink: PAPIER, head: 'Doctor Spin', text: '1992, au Royaume-Uni. Une version dance grimpe à la sixième place, signée d’un mystérieux Doctor Spin. Derrière ce nom se cache notamment Andrew Lloyd Webber, le roi de la comédie musicale. Oui, vraiment.' },
    { art: 'cover', place: 'haut', bg: ENCRE, ink: PAPIER, head: 'Tetris (Type A)', text: 'L’air du marchand est devenu celui de tous les joueurs pressés. Écoute-le sans jouer, pour une fois. Tu verras, tes mains cherchent quand même les boutons.' },
  ],
  sources: 'Wikipédia, Tetris.com, Official Charts, Legends Revealed',
}];

/** Une histoire avec ses traductions, telle que le site l'envoie à l'app (src/core/contenus.ts). */
export interface HistoireSource { h: Histoire; en: Texte; es: Texte }

/* La traduction remplace le texte sur place : dessins, couleurs et morceau restent ceux de l'histoire. */
let sources: HistoireSource[] = HISTOIRES.map((h) => ({ h: structuredClone(h), ...TRADUITES[h.id] }));
const traduit = ({ h, en, es }: HistoireSource, l: Lang): Histoire => {
  const x = l === 'fr' ? null : l === 'en' ? en : es;
  return !x ? h : { ...h, title: x.title, pages: h.pages.map((p, k) => ({ ...p, head: k ? x.pages[k - 1][0] : x.title, text: k ? x.pages[k - 1][1] : tx(SUITE) })) };
};
const pose = (l: Lang): void => { HISTOIRES.splice(0, HISTOIRES.length, ...sources.map((s) => traduit(s, l))); };
onLang(pose);

export const sourcesHistoires = (): HistoireSource[] => sources;
/** Remplace toutes les histoires par celles du site. */
export function remplaceHistoires(l: HistoireSource[]): void { sources = l; pose(lang); }
